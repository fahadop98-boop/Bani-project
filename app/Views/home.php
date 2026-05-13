<?php
// Ch. 8: include() for modular templates
$pageTitle  = 'Home — ' . APP_NAME;
$activePage = 'home';
include __DIR__ . '/layouts/header.php';
?>

<!-- ============================================================
     HOME PAGE
     Ch. 2 : Semantic HTML5 sections
     Ch. 3-5: Hero layout via Flexbox + CSS Grid
     Ch. 6-7: Promotional video (HTML5 <video>)
     ============================================================ -->

<!-- HERO SECTION -->
<section class="hero" aria-labelledby="hero-heading">
    <div class="container hero-content">
        <h1 id="hero-heading">Find Your Perfect Ride</h1>
        <p class="hero-sub">Affordable rentals. Premium fleet. Zero hassle booking.</p>

        <!-- Ch. 5: Inline quick-search form -->
        <form class="hero-search" action="?page=listing" method="GET">
            <input type="hidden" name="page" value="listing">
            <input type="text"   name="search"   placeholder="Search make or model..."
                   class="hero-search__input" aria-label="Search cars">
            <select name="category" class="hero-search__select" aria-label="Category">
                <option value="">All Categories</option>
                <option value="economy">Economy</option>
                <option value="standard">Standard</option>
                <option value="luxury">Luxury</option>
                <option value="suv">SUV</option>
            </select>
            <button type="submit" class="btn-primary">Search Cars</button>
        </form>
    </div>
</section>

<!-- WHY CHOOSE US -->
<section class="features container" aria-labelledby="features-heading">
    <h2 id="features-heading" class="section-title">Why DriveEasy?</h2>
    <!-- Ch. 4-5: CSS Grid card layout -->
    <div class="features-grid">
        <div class="feature-card">
            <span class="feature-icon">&#9989;</span>
            <h3>Verified Fleet</h3>
            <p>Every car is inspected, cleaned, and insured before your trip.</p>
        </div>
        <div class="feature-card">
            <span class="feature-icon">&#128176;</span>
            <h3>Best Rates</h3>
            <p>Transparent pricing with no hidden fees — what you see is what you pay.</p>
        </div>
        <div class="feature-card">
            <span class="feature-icon">&#128222;</span>
            <h3>24/7 Support</h3>
            <p>Our team is always on call to help you on the road.</p>
        </div>
        <div class="feature-card">
            <span class="feature-icon">&#128197;</span>
            <h3>Flexible Booking</h3>
            <p>Change or cancel bookings up to 24 hours before pickup, free of charge.</p>
        </div>
    </div>
</section>

<!-- FEATURED CARS -->
<section class="featured-cars container" aria-labelledby="featured-heading">
    <h2 id="featured-heading" class="section-title">Featured Cars</h2>
    <div class="cars-grid">
        <?php foreach ($featuredCars as $car): ?>
        <article class="car-card">
            <!-- Ch. 7: Web media — car image -->
            <div class="car-card__img-wrap">
                <img src="<?= APP_URL ?>/images/<?= htmlspecialchars($car['image'], ENT_QUOTES, 'UTF-8') ?>"
                     alt="<?= htmlspecialchars($car['make'] . ' ' . $car['model'], ENT_QUOTES, 'UTF-8') ?>"
                     onerror="this.src='<?= APP_URL ?>/images/default-car.jpg'"
                     loading="lazy">
                <span class="car-card__badge car-card__badge--<?= htmlspecialchars($car['category'], ENT_QUOTES, 'UTF-8') ?>">
                    <?= ucfirst(htmlspecialchars($car['category'], ENT_QUOTES, 'UTF-8')) ?>
                </span>
            </div>
            <div class="car-card__body">
                <h3><?= htmlspecialchars($car['make'] . ' ' . $car['model'], ENT_QUOTES, 'UTF-8') ?></h3>
                <p class="car-card__year"><?= (int) $car['year'] ?></p>
                <p class="car-card__desc"><?= htmlspecialchars($car['description'], ENT_QUOTES, 'UTF-8') ?></p>
                <div class="car-card__footer">
                    <span class="car-card__rate">$<?= number_format($car['daily_rate'], 2) ?><small>/day</small></span>
                    <a href="?page=booking&car_id=<?= (int) $car['id'] ?>" class="btn-primary btn-sm">Book Now</a>
                </div>
            </div>
        </article>
        <?php endforeach; ?>
    </div>
    <div class="text-center mt-2">
        <a href="?page=listing" class="btn-outline">View All Cars &rarr;</a>
    </div>
</section>

<!-- PROMOTIONAL VIDEO — Ch. 7: HTML5 <video> element -->
<section class="promo-video container" aria-labelledby="video-heading">
    <h2 id="video-heading" class="section-title">Experience DriveEasy</h2>
    <div class="video-wrapper">
        <video controls poster="<?= APP_URL ?>/images/video-poster.jpg"
               aria-label="DriveEasy promotional video">
            <source src="<?= APP_URL ?>/images/promo.mp4" type="video/mp4">
            <!-- Graceful fallback for unsupported browsers -->
            <p>Your browser does not support HTML5 video.
               <a href="<?= APP_URL ?>/images/promo.mp4">Download the video</a>.
            </p>
        </video>
    </div>
</section>

<?php include __DIR__ . '/layouts/footer.php'; ?>
