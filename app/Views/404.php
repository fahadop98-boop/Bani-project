<?php
$pageTitle = '404 Not Found — ' . APP_NAME;
include __DIR__ . '/layouts/header.php';
?>
<section class="error-page container text-center">
    <h1 class="error-code">404</h1>
    <h2>Page Not Found</h2>
    <p>The page you're looking for doesn't exist or has been moved.</p>
    <a href="?page=home" class="btn-primary">Return Home</a>
</section>
<?php include __DIR__ . '/layouts/footer.php'; ?>
