<?php
// ============================================================
// Booking Controller
// Ch. 8: $_POST / $_GET Superglobals | Ch. 13: Sessions
// Ch. 14: MVC Controller | Ch. 16: CSRF
// ============================================================

require_once __DIR__ . '/../Models/Booking.php';
require_once __DIR__ . '/../Models/Car.php';
require_once __DIR__ . '/AuthController.php';

class BookingController
{
    private Booking $bookingModel;
    private Car     $carModel;

    public function __construct()
    {
        $this->bookingModel = new Booking();
        $this->carModel     = new Car();
    }

    /** Show the booking form for a given car (GET). */
    public function showBookingForm(): void
    {
        AuthController::requireLogin();

        $carId = (int) ($_GET['car_id'] ?? 0);
        $car   = $this->carModel->findById($carId);

        if (!$car || !$car['available']) {
            $_SESSION['flash_error'] = 'That car is not available for booking.';
            header('Location: ?page=listing');
            exit;
        }

        $csrfToken = $this->generateCsrfToken();
        $error     = $_SESSION['booking_error'] ?? null;
        unset($_SESSION['booking_error']);

        require __DIR__ . '/../Views/booking.php';
    }

    /** Process booking submission (POST). */
    public function processBooking(): void
    {
        AuthController::requireLogin();
        $this->verifyCsrfToken($_POST['csrf_token'] ?? '');

        $carId      = (int) ($_POST['car_id']      ?? 0);
        $pickup     = trim($_POST['pickup_date']    ?? '');
        $returnDate = trim($_POST['return_date']    ?? '');

        try {
            $car = $this->carModel->findById($carId);
            if (!$car || !$car['available']) {
                throw new RuntimeException('Selected car is no longer available.');
            }

            $total     = Booking::calculateCost((float) $car['daily_rate'], $pickup, $returnDate);
            $bookingId = $this->bookingModel->create(
                (int) $_SESSION['user_id'],
                $carId,
                $pickup,
                $returnDate,
                $total
            );

            $_SESSION['flash']          = "Booking confirmed! Your booking ID is #$bookingId. Total: \$$total";
            $_SESSION['last_booking_id']= $bookingId;

            header('Location: ?page=dashboard');
            exit;

        } catch (Exception $e) {
            $_SESSION['booking_error'] = $e->getMessage();
            header('Location: ?page=booking&car_id=' . $carId);
            exit;
        }
    }

    /** User dashboard — show bookings for the logged-in user. */
    public function dashboard(): void
    {
        AuthController::requireLogin();

        $userId  = (int) $_SESSION['user_id'];
        $bookings = $this->bookingModel->getByUser($userId);
        $flash    = $_SESSION['flash']       ?? null;
        $flashErr = $_SESSION['flash_error'] ?? null;
        unset($_SESSION['flash'], $_SESSION['flash_error']);

        require __DIR__ . '/../Views/dashboard.php';
    }

    /** Cancel a booking (POST). */
    public function cancel(): void
    {
        AuthController::requireLogin();
        $this->verifyCsrfToken($_POST['csrf_token'] ?? '');

        $bookingId = (int) ($_POST['booking_id'] ?? 0);
        $userId    = (int) $_SESSION['user_id'];

        try {
            $this->bookingModel->cancel($bookingId, $userId);
            $_SESSION['flash'] = 'Booking #' . $bookingId . ' has been cancelled.';
        } catch (Exception $e) {
            $_SESSION['flash_error'] = $e->getMessage();
        }

        header('Location: ?page=dashboard');
        exit;
    }

    // ---- Helpers -------------------------------------------------------

    private function generateCsrfToken(): string
    {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf_token'];
    }

    private function verifyCsrfToken(string $token): void
    {
        if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $token)) {
            http_response_code(403);
            die('CSRF token validation failed.');
        }
        unset($_SESSION['csrf_token']);
    }
}
