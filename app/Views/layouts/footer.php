<!-- closes <main> opened in header -->
</main>

<!-- Ch. 2: Semantic <footer> -->
<footer class="site-footer">
    <div class="container footer-grid">
        <div class="footer-brand">
            <span class="logo-icon">&#128663;</span>
            <strong>DriveEasy</strong>
            <p>Your trusted car rental partner.</p>
        </div>
        <div class="footer-links">
            <h4>Quick Links</h4>
            <ul>
                <li><a href="?page=home">Home</a></li>
                <li><a href="?page=listing">Browse Cars</a></li>
                <li><a href="?page=login">Login</a></li>
                <li><a href="?page=register">Register</a></li>
            </ul>
        </div>
        <div class="footer-contact">
            <h4>Contact</h4>
            <p>&#9993; info@driveeasy.com</p>
            <p>&#128222; +1 (800) 555-DRIVE</p>
            <p>&#127968; 123 Rental Ave, Motor City</p>
        </div>
    </div>
    <div class="footer-bottom">
        <p>&copy; <?= date('Y') ?> DriveEasy Car Rentals. All rights reserved.</p>
        <!-- Ch. 1-2: HTTP status note for educational reference -->
        <p class="footer-http-note">Server responses use standard HTTP status codes: 200 OK &bull; 301 Redirect &bull; 404 Not Found &bull; 500 Server Error</p>
    </div>
</footer>

<!-- Ch. 6-7: External JavaScript (deferred for performance) -->
<script src="<?= APP_URL ?>/js/app.js" defer></script>
</body>
</html>
