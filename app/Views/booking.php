<?php
// Ch. 8: include() modular layout
$pageTitle  = 'Book ' . $car['make'] . ' ' . $car['model'] . ' — ' . APP_NAME;
$activePage = 'listing';
include __DIR__ . '/layouts/header.php';
?>

<!-- ============================================================
     BOOKING PAGE
     Ch. 5 : Table for booking summary
     Ch. 6-7: JS price calculator (real-time)
     Ch. 8 : $_POST superglobal processing
     Ch. 12: Client-side + server-side date validation
     Ch. 16: CSRF token in form
     ============================================================ -->

<section class="page-hero page-hero--booking">
    <div class="container">
        <h1>Book Your Car</h1>
        <p>Complete the form below to reserve your vehicle</p>
    </div>
</section>

<div class="container booking-layout">

    <!-- CAR SUMMARY -->
    <aside class="car-summary-card">
        <img src="<?= APP_URL ?>/images/<?= htmlspecialchars($car['image'], ENT_QUOTES, 'UTF-8') ?>"
             alt="<?= htmlspecialchars($car['make'] . ' ' . $car['model'], ENT_QUOTES, 'UTF-8') ?>"
             onerror="this.src='<?= APP_URL ?>/images/default-car.jpg'">
        <h2><?= htmlspecialchars($car['make'] . ' ' . $car['model'], ENT_QUOTES, 'UTF-8') ?></h2>
        <p class="badge badge--<?= $car['category'] ?>"><?= ucfirst($car['category']) ?></p>

        <!-- Ch. 5: Data table for booking summary specs -->
        <table class="summary-table" aria-label="Car specifications">
            <caption>Vehicle Details</caption>
            <tbody>
                <tr><th scope="row">Year</th><td><?= (int)$car['year'] ?></td></tr>
                <tr><th scope="row">Seats</th><td><?= (int)$car['seats'] ?></td></tr>
                <tr><th scope="row">Daily Rate</th><td id="dailyRate" data-rate="<?= (float)$car['daily_rate'] ?>">$<?= number_format($car['daily_rate'], 2) ?></td></tr>
                <tr><th scope="row">Rental Days</th><td id="rentalDays">—</td></tr>
                <tr class="summary-total"><th scope="row">Estimated Total</th><td id="totalCost">—</td></tr>
            </tbody>
        </table>
    </aside>

    <!-- BOOKING FORM -->
    <section class="booking-form-wrap">
        <?php if ($error): ?>
            <div class="flash flash--error" role="alert">
                <?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?>
            </div>
        <?php endif; ?>

        <form id="bookingForm" method="POST" action="?page=process-booking"
              novalidate aria-label="Booking form">

            <!-- Ch. 16: CSRF token hidden field -->
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">
            <input type="hidden" name="car_id"     value="<?= (int)$car['id'] ?>">

            <div class="form-group">
                <label for="pickup_date">Pickup Date <span class="required">*</span></label>
                <input type="date" id="pickup_date" name="pickup_date"
                       min="<?= date('Y-m-d') ?>"
                       required aria-required="true"
                       value="<?= htmlspecialchars($_POST['pickup_date'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                <span class="field-error" id="pickup_error" role="alert"></span>
            </div>

            <div class="form-group">
                <label for="return_date">Return Date <span class="required">*</span></label>
                <input type="date" id="return_date" name="return_date"
                       min="<?= date('Y-m-d', strtotime('+1 day')) ?>"
                       required aria-required="true"
                       value="<?= htmlspecialchars($_POST['return_date'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                <span class="field-error" id="return_error" role="alert"></span>
            </div>

            <!-- Accessibility: link live price region to JS updates -->
            <div class="price-preview" aria-live="polite" id="pricePreview" hidden>
                <strong>Estimated Total:</strong>
                <span id="previewTotal"></span>
            </div>

            <button type="submit" class="btn-primary btn-block btn-lg" id="submitBtn">
                Confirm Booking
            </button>

            <p class="booking-note">
                &#9432; You can cancel free of charge up to 24 hours before pickup.
            </p>
        </form>
    </section>

</div>

<!-- Ch. 6-7: Inline data for JS price calculator -->
<script>
    window.CAR_DAILY_RATE = <?= (float)$car['daily_rate'] ?>;
</script>

<?php include __DIR__ . '/layouts/footer.php'; ?>
