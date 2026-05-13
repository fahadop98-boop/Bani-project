<?php
$pageTitle  = 'My Bookings — ' . APP_NAME;
$activePage = 'dashboard';
include __DIR__ . '/layouts/header.php';
?>

<!-- ============================================================
     USER DASHBOARD
     Ch. 5 : HTML table for booking summary
     Ch. 13: Session data for logged-in user
     Ch. 16: CSRF token for cancel action
     ============================================================ -->

<section class="page-hero page-hero--dashboard">
    <div class="container">
        <h1>My Bookings</h1>
        <p>Welcome back, <?= htmlspecialchars($_SESSION['user_name'], ENT_QUOTES, 'UTF-8') ?>!</p>
    </div>
</section>

<div class="container dashboard-layout">

    <?php if ($flash): ?>
        <div class="flash flash--success" role="alert">
            <?= htmlspecialchars($flash, ENT_QUOTES, 'UTF-8') ?>
        </div>
    <?php endif; ?>
    <?php if ($flashErr): ?>
        <div class="flash flash--error" role="alert">
            <?= htmlspecialchars($flashErr, ENT_QUOTES, 'UTF-8') ?>
        </div>
    <?php endif; ?>

    <div class="dashboard-actions">
        <a href="?page=listing" class="btn-primary">&#43; New Booking</a>
    </div>

    <?php if (empty($bookings)): ?>
        <div class="empty-state">
            <span class="empty-state__icon">&#128197;</span>
            <h3>No bookings yet</h3>
            <p><a href="?page=listing">Browse our fleet</a> and make your first booking today!</p>
        </div>
    <?php else: ?>

        <!-- Ch. 5: Summary table for bookings -->
        <div class="table-responsive">
            <table class="bookings-table" aria-label="My bookings">
                <caption>Your Booking History</caption>
                <thead>
                    <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Vehicle</th>
                        <th scope="col">Pickup</th>
                        <th scope="col">Return</th>
                        <th scope="col">Total</th>
                        <th scope="col">Status</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($bookings as $b): ?>
                    <tr>
                        <td data-label="ID">#<?= (int)$b['id'] ?></td>
                        <td data-label="Vehicle">
                            <div class="booking-car-cell">
                                <img src="<?= APP_URL ?>/images/<?= htmlspecialchars($b['image'], ENT_QUOTES, 'UTF-8') ?>"
                                     alt="" width="60"
                                     onerror="this.src='<?= APP_URL ?>/images/default-car.jpg'">
                                <span><?= htmlspecialchars($b['make'] . ' ' . $b['model'] . ' ' . $b['year'], ENT_QUOTES, 'UTF-8') ?></span>
                            </div>
                        </td>
                        <td data-label="Pickup"><?= htmlspecialchars($b['pickup_date'], ENT_QUOTES, 'UTF-8') ?></td>
                        <td data-label="Return"><?= htmlspecialchars($b['return_date'], ENT_QUOTES, 'UTF-8') ?></td>
                        <td data-label="Total"><strong>$<?= number_format($b['total_cost'], 2) ?></strong></td>
                        <td data-label="Status">
                            <span class="badge badge--<?= htmlspecialchars($b['status'], ENT_QUOTES, 'UTF-8') ?>">
                                <?= ucfirst(htmlspecialchars($b['status'], ENT_QUOTES, 'UTF-8')) ?>
                            </span>
                        </td>
                        <td data-label="Actions">
                            <?php if ($b['status'] === 'pending' || $b['status'] === 'confirmed'): ?>
                                <!-- Ch. 16: CSRF token in cancel form -->
                                <form method="POST" action="?page=cancel-booking"
                                      onsubmit="return confirm('Cancel booking #<?= (int)$b['id'] ?>?')">
                                    <input type="hidden" name="csrf_token"
                                           value="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                                    <input type="hidden" name="booking_id" value="<?= (int)$b['id'] ?>">
                                    <button type="submit" class="btn-danger btn-sm">Cancel</button>
                                </form>
                            <?php else: ?>
                                <span class="text-muted">—</span>
                            <?php endif; ?>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>

    <?php endif; ?>
</div>

<?php include __DIR__ . '/layouts/footer.php'; ?>
