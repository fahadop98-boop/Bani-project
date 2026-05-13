<!DOCTYPE html>
<!--
  Ch. 1-2 : HTML5 semantic structure
  Ch. 3-5 : External CSS, responsive meta viewport
  Ch. 13  : Cookie-driven theme class on <body>
-->
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- Ch. 1: Descriptive page title for SEO and accessibility -->
    <title><?= htmlspecialchars($pageTitle ?? APP_NAME, ENT_QUOTES, 'UTF-8') ?></title>

    <!-- Ch. 3: External CSS stylesheet (not inline) -->
    <link rel="stylesheet" href="<?= APP_URL ?>/css/style.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<!-- Ch. 13: Apply saved theme from cookie -->
<body class="theme-<?= htmlspecialchars($_COOKIE['theme'] ?? 'light', ENT_QUOTES, 'UTF-8') ?>">

<!-- Ch. 2: Semantic <header> element -->
<header class="site-header">
    <div class="container header-inner">
        <a href="?page=home" class="logo">
            <span class="logo-icon">&#128663;</span>
            <span class="logo-text">DriveEasy</span>
        </a>

        <!-- Ch. 1: Semantic <nav> -->
        <nav class="main-nav" aria-label="Main navigation">
            <ul>
                <li><a href="?page=home"    <?= ($activePage ?? '') === 'home'    ? 'class="active"' : '' ?>>Home</a></li>
                <li><a href="?page=listing" <?= ($activePage ?? '') === 'listing' ? 'class="active"' : '' ?>>Cars</a></li>
                <?php if (!empty($_SESSION['logged_in'])): ?>
                    <li><a href="?page=dashboard" <?= ($activePage ?? '') === 'dashboard' ? 'class="active"' : '' ?>>My Bookings</a></li>
                    <li>
                        <form method="post" action="?page=logout" style="display:inline">
                            <button type="submit" class="btn-nav-logout">Logout (<?= htmlspecialchars($_SESSION['user_name'], ENT_QUOTES, 'UTF-8') ?>)</button>
                        </form>
                    </li>
                <?php else: ?>
                    <li><a href="?page=login"    <?= ($activePage ?? '') === 'login'    ? 'class="active"' : '' ?>>Login</a></li>
                    <li><a href="?page=register" <?= ($activePage ?? '') === 'register' ? 'class="active"' : '' ?> class="btn-primary-sm">Register</a></li>
                <?php endif; ?>
            </ul>
        </nav>

        <!-- Theme toggle (Ch. 13: updates cookie via JS) -->
        <button id="themeToggle" class="theme-toggle" aria-label="Toggle dark mode" title="Toggle theme">
            &#9788;
        </button>
    </div>
</header>

<!-- Ch. 13: Flash messages from session -->
<?php if (!empty($_SESSION['flash'])): ?>
    <div class="flash flash--success" role="alert">
        <?= htmlspecialchars($_SESSION['flash'], ENT_QUOTES, 'UTF-8') ?>
        <button class="flash__close" onclick="this.parentElement.remove()">&times;</button>
    </div>
    <?php unset($_SESSION['flash']); ?>
<?php endif; ?>

<!-- Ch. 2: <main> wraps page-specific content -->
<main class="site-main">
