<?php
$pageTitle = 'Server Error — ' . APP_NAME;
include __DIR__ . '/layouts/header.php';
?>
<section class="error-page container text-center">
    <h1 class="error-code">500</h1>
    <h2>Something Went Wrong</h2>
    <p><?= htmlspecialchars($errorMsg ?? 'An unexpected error occurred.', ENT_QUOTES, 'UTF-8') ?></p>
    <a href="?page=home" class="btn-primary">Return Home</a>
</section>
<?php include __DIR__ . '/layouts/footer.php'; ?>
