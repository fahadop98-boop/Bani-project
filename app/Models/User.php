<?php
// ============================================================
// User Model
// Ch. 11: PDO | Ch. 16: password_hash / password_verify
// Ch. 12: Regex validation
// ============================================================

require_once __DIR__ . '/Database.php';

class User
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
    }

    /** Register a new user. Returns new user ID or throws on failure. */
    public function register(string $name, string $email, string $password): int
    {
        // Ch. 12: Regex validation for email
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) ||
            !preg_match('/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/', $email)) {
            throw new InvalidArgumentException('Invalid email address format.');
        }

        if (strlen($password) < 8) {
            throw new InvalidArgumentException('Password must be at least 8 characters.');
        }

        if ($this->findByEmail($email)) {
            throw new RuntimeException('An account with that email already exists.');
        }

        // Ch. 16: Hash password with bcrypt
        $hashed = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

        $stmt = $this->db->prepare(
            'INSERT INTO users (name, email, password) VALUES (:name, :email, :password)'
        );
        $stmt->execute([
            ':name'     => htmlspecialchars($name, ENT_QUOTES, 'UTF-8'),
            ':email'    => $email,
            ':password' => $hashed,
        ]);

        return (int) $this->db->lastInsertId();
    }

    /** Authenticate user. Returns user array or false. */
    public function authenticate(string $email, string $password): array|false
    {
        $user = $this->findByEmail($email);
        if (!$user) {
            return false;
        }

        // Ch. 16: Verify hashed password (timing-safe)
        if (!password_verify($password, $user['password'])) {
            return false;
        }

        // Rehash if the cost factor has changed
        if (password_needs_rehash($user['password'], PASSWORD_BCRYPT, ['cost' => 12])) {
            $this->updatePassword($user['id'], $password);
        }

        return $user;
    }

    public function findByEmail(string $email): array|false
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE email = :email');
        $stmt->execute([':email' => $email]);
        return $stmt->fetch();
    }

    public function findById(int $id): array|false
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->fetch();
    }

    public function updatePreferences(int $userId, array $preferences): void
    {
        $stmt = $this->db->prepare(
            'UPDATE users SET preferences = :prefs WHERE id = :id'
        );
        $stmt->execute([
            ':prefs' => json_encode($preferences),
            ':id'    => $userId,
        ]);
    }

    private function updatePassword(int $userId, string $plainPassword): void
    {
        $hashed = password_hash($plainPassword, PASSWORD_BCRYPT, ['cost' => 12]);
        $stmt   = $this->db->prepare('UPDATE users SET password = :password WHERE id = :id');
        $stmt->execute([':password' => $hashed, ':id' => $userId]);
    }
}
