<?php
// ============================================================
// Front Controller — Router
// Ch. 1-2 : Request-Response cycle entry point
// Ch. 13  : Session initialisation
// Ch. 14  : MVC — dispatches to correct Controller
// ============================================================

declare(strict_types=1);

// Ch. 12: Show errors in dev, hide in production
require_once __DIR__ . '/../config/database.php';

if (APP_ENV === 'development') {
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
} else {
    ini_set('display_errors', '0');
    error_reporting(0);
}

// Ch. 13: Start session with secure settings
session_start([
    'cookie_httponly' => true,
    'cookie_samesite' => 'Strict',
    'use_strict_mode' => true,
]);

// Autoload controllers and models (simple require map)
$basePath = __DIR__ . '/../app';
require_once $basePath . '/Models/Database.php';
require_once $basePath . '/Models/Car.php';
require_once $basePath . '/Models/User.php';
require_once $basePath . '/Models/Booking.php';
require_once $basePath . '/Controllers/AuthController.php';
require_once $basePath . '/Controllers/CarController.php';
require_once $basePath . '/Controllers/BookingController.php';

// ---- Routing -------------------------------------------------------
// Ch. 8: $_GET superglobal drives routing
$page   = $_GET['page'] ?? 'home';
$method = $_SERVER['REQUEST_METHOD'];

// Ch. 12: Validate page parameter to prevent path traversal
if (!preg_match('/^[a-z\-]+$/', $page)) {
    http_response_code(400);
    die('Invalid request.');
}

try {
    $authCtrl    = new AuthController();
    $carCtrl     = new CarController();
    $bookingCtrl = new BookingController();

    // Ch. 1-2: Route map implementing the request-response cycle
    match (true) {

        // ---- Public pages ------------------------------------------
        $page === 'home'     => $carCtrl->home(),
        $page === 'listing'  => $carCtrl->listing(),

        // ---- Auth pages --------------------------------------------
        $page === 'login'  && $method === 'GET'  => $authCtrl->showLogin(),
        $page === 'login'  && $method === 'POST' => $authCtrl->login(),   // alias for form action
        $page === 'login-submit'                  => $authCtrl->login(),

        $page === 'register' && $method === 'GET'  => $authCtrl->showRegister(),
        $page === 'register' && $method === 'POST' => $authCtrl->register(),
        $page === 'register-submit'                => $authCtrl->register(),

        $page === 'logout' => $authCtrl->logout(),

        // ---- Protected pages ----------------------------------------
        $page === 'booking'         => $bookingCtrl->showBookingForm(),
        $page === 'process-booking' => $bookingCtrl->processBooking(),
        $page === 'cancel-booking'  => $bookingCtrl->cancel(),
        $page === 'dashboard'       => $bookingCtrl->dashboard(),

        // ---- 404 fallback -------------------------------------------
        default => (function () {
            http_response_code(404);
            require __DIR__ . '/../app/Views/404.php';
        })(),
    };

} catch (RuntimeException $e) {
    // Ch. 12: Catch unhandled runtime errors
    http_response_code(500);
    $errorMsg = APP_ENV === 'development' ? $e->getMessage() : 'An unexpected error occurred.';
    require __DIR__ . '/../app/Views/error.php';
}
