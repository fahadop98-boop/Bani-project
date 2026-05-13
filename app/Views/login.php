<?php
$pageTitle  = 'Login — ' . APP_NAME;
$activePage = 'login';
include __DIR__ . '/layouts/header.php';
?>

<!-- ============================================================
     LOGIN PAGE
     Ch. 13: Session-based authentication
     Ch. 16: CSRF token | password_verify() on server
     Ch. 6 : JS client-side validation
     ============================================================ -->

<section class="auth-section">
    <div class="auth-card">
        <div class="auth-card__header">
            <span class="auth-logo">&#128663;</span>
            <h1>Welcome Back</h1>
            <p>Sign in to manage your bookings</p>
        </div>

        <?php if ($error): ?>
            <div class="flash flash--error" role="alert">
                <?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?>
            </div>
        <?php endif; ?>

        <form id="loginForm" method="POST" action="?page=login-submit" novalidate>
            <!-- Ch. 16: CSRF protection -->
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">

            <div class="form-group">
                <label for="email">Email Address <span class="required">*</span></label>
                <input type="email" id="email" name="email" autocomplete="email"
                       required aria-required="true"
                       value="<?= htmlspecialchars($_POST['email'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                <span class="field-error" id="email_error" role="alert"></span>
            </div>

            <div class="form-group">
                <label for="password">Password <span class="required">*</span></label>
                <div class="input-with-toggle">
                    <input type="password" id="password" name="password"
                           autocomplete="current-password"
                           required aria-required="true">
                    <button type="button" class="toggle-password" aria-label="Show password"
                            onclick="togglePasswordVisibility('password', this)">&#128065;</button>
                </div>
                <span class="field-error" id="password_error" role="alert"></span>
            </div>

            <button type="submit" class="btn-primary btn-block btn-lg">Sign In</button>
        </form>

        <p class="auth-card__switch">
            Don't have an account? <a href="?page=register">Register here</a>
        </p>
    </div>
</section>

<?php include __DIR__ . '/layouts/footer.php'; ?>
