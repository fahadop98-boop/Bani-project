<?php
// ============================================================
// Auth Controller
// Ch. 13: Sessions & Cookies | Ch. 14: MVC Controller
// Ch. 16: CSRF tokens, XSS sanitisation
// ============================================================

require_once __DIR__ . '/../Models/User.php';

class AuthController
{
    private User $userModel;

    public function __construct()
    {
        $this->userModel = new User();
    }

    /** Show login page (GET). */
    public function showLogin(): void
    {
        if ($this->isLoggedIn()) {
            $this->redirect('?page=dashboard');
        }
        $csrfToken = $this->generateCsrfToken();
        $error     = $_SESSION['auth_error'] ?? null;
        unset($_SESSION['auth_error']);
        require __DIR__ . '/../Views/login.php';
    }

    /** Handle login submission (POST). */
    public function login(): void
    {
        // Ch. 16: CSRF validation
        $this->verifyCsrfToken($_POST['csrf_token'] ?? '');

        $email    = trim($_POST['email']    ?? '');
        $password = trim($_POST['password'] ?? '');

        try {
            $user = $this->userModel->authenticate($email, $password);
            if (!$user) {
                throw new RuntimeException('Invalid email or password.');
            }

            // Ch. 13: Regenerate session ID to prevent fixation
            session_regenerate_id(true);

            $_SESSION['user_id']   = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_role'] = $user['role'];
            $_SESSION['logged_in'] = true;

            // Ch. 13: Save preference cookie (theme)
            $prefs = json_decode($user['preferences'] ?? '{}', true) ?: [];
            $theme = $prefs['theme'] ?? 'light';
            setcookie('theme', $theme, time() + (86400 * 30), '/', '', false, true);

            $this->redirect('?page=dashboard');

        } catch (Exception $e) {
            $_SESSION['auth_error'] = $e->getMessage();
            $this->redirect('?page=login');
        }
    }

    /** Show registration form (GET). */
    public function showRegister(): void
    {
        if ($this->isLoggedIn()) {
            $this->redirect('?page=dashboard');
        }
        $csrfToken = $this->generateCsrfToken();
        $error     = $_SESSION['auth_error'] ?? null;
        unset($_SESSION['auth_error']);
        require __DIR__ . '/../Views/register.php';
    }

    /** Handle registration submission (POST). */
    public function register(): void
    {
        $this->verifyCsrfToken($_POST['csrf_token'] ?? '');

        $name     = trim($_POST['name']     ?? '');
        $email    = trim($_POST['email']    ?? '');
        $password = trim($_POST['password'] ?? '');
        $confirm  = trim($_POST['confirm']  ?? '');

        try {
            if (empty($name) || empty($email) || empty($password)) {
                throw new InvalidArgumentException('All fields are required.');
            }
            if ($password !== $confirm) {
                throw new InvalidArgumentException('Passwords do not match.');
            }

            $userId = $this->userModel->register($name, $email, $password);

            session_regenerate_id(true);
            $user = $this->userModel->findById($userId);

            $_SESSION['user_id']   = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_role'] = $user['role'];
            $_SESSION['logged_in'] = true;

            setcookie('theme', 'light', time() + (86400 * 30), '/', '', false, true);

            $_SESSION['flash'] = 'Welcome, ' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . '! Your account has been created.';
            $this->redirect('?page=listing');

        } catch (Exception $e) {
            $_SESSION['auth_error'] = $e->getMessage();
            $this->redirect('?page=register');
        }
    }

    /** Destroy session and clear cookies. */
    public function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
        }
        session_destroy();
        $this->redirect('?page=home');
    }

    // ---- Helpers -------------------------------------------------------

    public static function isLoggedIn(): bool
    {
        return !empty($_SESSION['logged_in']);
    }

    public static function requireLogin(): void
    {
        if (!self::isLoggedIn()) {
            $_SESSION['auth_error'] = 'Please log in to continue.';
            header('Location: ?page=login');
            exit;
        }
    }

    /** Ch. 16: Generate and store a CSRF token. */
    private function generateCsrfToken(): string
    {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf_token'];
    }

    /** Ch. 16: Verify submitted CSRF token. */
    private function verifyCsrfToken(string $token): void
    {
        if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $token)) {
            http_response_code(403);
            die('CSRF token validation failed.');
        }
        // Rotate token after use
        unset($_SESSION['csrf_token']);
    }

    private function redirect(string $url): void
    {
        header('Location: ' . $url);
        exit;
    }
}
