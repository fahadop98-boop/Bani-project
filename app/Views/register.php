<?php
$pageTitle  = 'Register — ' . APP_NAME;
$activePage = 'register';
include __DIR__ . '/layouts/header.php';
?>

<!-- ============================================================
     REGISTER PAGE
     Ch. 12: Regex validation (email, password strength)
     Ch. 16: CSRF token | password_hash() on server
     Ch. 6 : JS real-time validation feedback
     ============================================================ -->

<section class="auth-section">
    <div class="auth-card">
        <div class="auth-card__header">
            <span class="auth-logo">&#128663;</span>
            <h1>Create Account</h1>
            <p>Join DriveEasy for instant booking access</p>
        </div>

        <?php if ($error): ?>
            <div class="flash flash--error" role="alert">
                <?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?>
            </div>
        <?php endif; ?>

        <form id="registerForm" method="POST" action="?page=register-submit" novalidate>
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">

            <div class="form-group">
                <label for="name">Full Name <span class="required">*</span></label>
                <input type="text" id="name" name="name" autocomplete="name"
                       required aria-required="true" minlength="2"
                       value="<?= htmlspecialchars($_POST['name'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                <span class="field-error" id="name_error" role="alert"></span>
            </div>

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
                           autocomplete="new-password"
                           required aria-required="true" minlength="8">
                    <button type="button" class="toggle-password" aria-label="Show password"
                            onclick="togglePasswordVisibility('password', this)">&#128065;</button>
                </div>
                <!-- Password strength meter (Ch. 6-7 JS) -->
                <div class="strength-meter" aria-label="Password strength">
                    <div class="strength-meter__bar" id="strengthBar"></div>
                </div>
                <span class="field-hint">Min 8 characters, include a number and special character.</span>
                <span class="field-error" id="password_error" role="alert"></span>
            </div>

            <div class="form-group">
                <label for="confirm">Confirm Password <span class="required">*</span></label>
                <div class="input-with-toggle">
                    <input type="password" id="confirm" name="confirm"
                           autocomplete="new-password" required aria-required="true">
                    <button type="button" class="toggle-password" aria-label="Show password"
                            onclick="togglePasswordVisibility('confirm', this)">&#128065;</button>
                </div>
                <span class="field-error" id="confirm_error" role="alert"></span>
            </div>

            <button type="submit" class="btn-primary btn-block btn-lg">Create Account</button>
        </form>

        <p class="auth-card__switch">
            Already have an account? <a href="?page=login">Sign in</a>
        </p>
    </div>
</section>

<?php include __DIR__ . '/layouts/footer.php'; ?>
