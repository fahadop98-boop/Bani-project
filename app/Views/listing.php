<?php
// Ch. 8: include() modular layout
$pageTitle  = 'Browse Cars — ' . APP_NAME;
$activePage = 'listing';
include __DIR__ . '/layouts/header.php';
?>

<!-- ============================================================
     CAR LISTING PAGE
     Ch. 5 : CSS Grid car cards
     Ch. 8 : $_GET for filter/search (superglobals)
     Ch. 8 : PHP Arrays for categories/cars
     Ch. 16: htmlspecialchars() for XSS prevention
     ============================================================ -->

<section class="page-hero page-hero--listing">
    <div class="container">
        <h1>Browse Our Fleet</h1>
        <p>Choose from <?= count($cars) ?> available vehicle<?= count($cars) !== 1 ? 's' : '' ?></p>
    </div>
</section>

<div class="container listing-layout">

    <!-- FILTER SIDEBAR -->
    <aside class="filter-sidebar" aria-label="Search and filter">
        <h2 class="filter-title">Filter Cars</h2>
        <form method="GET" action="" id="filterForm" class="filter-form">
            <input type="hidden" name="page" value="listing">

            <div class="form-group">
                <label for="search">Keyword Search</label>
                <input type="text" id="search" name="search"
                       value="<?= htmlspecialchars($_GET['search'] ?? '', ENT_QUOTES, 'UTF-8') ?>"
                       placeholder="Make, model…">
            </div>

            <div class="form-group">
                <label for="category">Category</label>
                <select id="category" name="category">
                    <option value="">All</option>
                    <!-- Ch. 8: Iterate over PHP array of categories -->
                    <?php foreach ($categories as $cat): ?>
                        <option value="<?= $cat ?>"
                            <?= ($_GET['category'] ?? '') === $cat ? 'selected' : '' ?>>
                            <?= ucfirst($cat) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </div>

            <div class="form-group">
                <label for="max_rate">Max Daily Rate: $<span id="rateLabel"><?= (int)($_GET['max_rate'] ?? 200) ?></span></label>
                <input type="range" id="max_rate" name="max_rate" min="20" max="200" step="5"
                       value="<?= (int)($_GET['max_rate'] ?? 200) ?>"
                       oninput="document.getElementById('rateLabel').textContent=this.value">
            </div>

            <button type="submit" class="btn-primary btn-block">Apply Filters</button>
            <a href="?page=listing" class="btn-outline btn-block">Clear</a>
        </form>
    </aside>

    <!-- CARS GRID -->
    <section class="cars-section" aria-live="polite">
        <?php if (!empty($error)): ?>
            <div class="flash flash--error" role="alert">
                <?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?>
            </div>
        <?php endif; ?>

        <?php if (empty($cars)): ?>
            <div class="empty-state">
                <span class="empty-state__icon">&#128663;</span>
                <h3>No cars match your search</h3>
                <p><a href="?page=listing">Clear filters</a> to see all available vehicles.</p>
            </div>
        <?php else: ?>
            <div class="cars-grid" id="carsGrid">
                <?php foreach ($cars as $car): ?>
                <article class="car-card" data-category="<?= htmlspecialchars($car['category'], ENT_QUOTES, 'UTF-8') ?>">
                    <div class="car-card__img-wrap">
                        <img src="<?= APP_URL ?>/images/<?= htmlspecialchars($car['image'], ENT_QUOTES, 'UTF-8') ?>"
                             alt="<?= htmlspecialchars($car['make'] . ' ' . $car['model'], ENT_QUOTES, 'UTF-8') ?>"
                             onerror="this.src='<?= APP_URL ?>/images/default-car.jpg'"
                             loading="lazy">
                        <span class="car-card__badge car-card__badge--<?= $car['category'] ?>">
                            <?= ucfirst($car['category']) ?>
                        </span>
                    </div>
                    <div class="car-card__body">
                        <h3><?= htmlspecialchars($car['make'] . ' ' . $car['model'], ENT_QUOTES, 'UTF-8') ?></h3>
                        <ul class="car-card__specs">
                            <li><strong>Year:</strong> <?= (int)$car['year'] ?></li>
                            <li><strong>Seats:</strong> <?= (int)$car['seats'] ?></li>
                            <li><strong>Rate:</strong> $<?= number_format($car['daily_rate'], 2) ?>/day</li>
                        </ul>
                        <p class="car-card__desc"><?= htmlspecialchars($car['description'], ENT_QUOTES, 'UTF-8') ?></p>
                        <div class="car-card__footer">
                            <span class="car-card__rate">
                                $<?= number_format($car['daily_rate'], 2) ?><small>/day</small>
                            </span>
                            <?php if ($car['available']): ?>
                                <a href="?page=booking&car_id=<?= (int)$car['id'] ?>" class="btn-primary btn-sm">
                                    Book Now
                                </a>
                            <?php else: ?>
                                <span class="badge badge--unavailable">Unavailable</span>
                            <?php endif; ?>
                        </div>
                    </div>
                </article>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </section>

</div><!-- /.listing-layout -->

<?php include __DIR__ . '/layouts/footer.php'; ?>
