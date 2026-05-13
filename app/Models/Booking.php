<?php
// ============================================================
// Booking Model
// Ch. 11: PDO CRUD | Ch. 12: date validation with Regex
// Ch. 16: Prepared statements
// ============================================================

require_once __DIR__ . '/Database.php';

class Booking
{
    private PDO $db;

    // Ch. 12: Date regex — YYYY-MM-DD
    private const DATE_REGEX = '/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/';

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
    }

    /** Create a booking and mark the car as unavailable. */
    public function create(int $userId, int $carId, string $pickup, string $returnDate, float $total): int
    {
        $this->validateDates($pickup, $returnDate);

        try {
            $this->db->beginTransaction();

            $stmt = $this->db->prepare(
                'INSERT INTO bookings (user_id, car_id, pickup_date, return_date, total_cost)
                 VALUES (:user_id, :car_id, :pickup, :return, :total)'
            );
            $stmt->execute([
                ':user_id' => $userId,
                ':car_id'  => $carId,
                ':pickup'  => $pickup,
                ':return'  => $returnDate,
                ':total'   => $total,
            ]);
            $bookingId = (int) $this->db->lastInsertId();

            // Mark car unavailable
            $this->db->prepare('UPDATE cars SET available = 0 WHERE id = :id')
                     ->execute([':id' => $carId]);

            $this->db->commit();
            return $bookingId;

        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /** Bookings belonging to a specific user. */
    public function getByUser(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT b.*, c.make, c.model, c.year, c.image
             FROM bookings b
             JOIN cars c ON b.car_id = c.id
             WHERE b.user_id = :user_id
             ORDER BY b.created_at DESC'
        );
        $stmt->execute([':user_id' => $userId]);
        return $stmt->fetchAll();
    }

    /** All bookings (admin view). */
    public function getAll(): array
    {
        $stmt = $this->db->query(
            'SELECT b.*, u.name AS user_name, u.email, c.make, c.model
             FROM bookings b
             JOIN users u ON b.user_id = u.id
             JOIN cars   c ON b.car_id  = c.id
             ORDER BY b.created_at DESC'
        );
        return $stmt->fetchAll();
    }

    /** Cancel a booking and free the car. */
    public function cancel(int $bookingId, int $userId): void
    {
        try {
            $this->db->beginTransaction();

            // Fetch car_id first
            $stmt = $this->db->prepare(
                'SELECT car_id FROM bookings WHERE id = :id AND user_id = :uid'
            );
            $stmt->execute([':id' => $bookingId, ':uid' => $userId]);
            $booking = $stmt->fetch();

            if (!$booking) {
                throw new RuntimeException('Booking not found or access denied.');
            }

            $this->db->prepare(
                "UPDATE bookings SET status = 'cancelled' WHERE id = :id"
            )->execute([':id' => $bookingId]);

            $this->db->prepare('UPDATE cars SET available = 1 WHERE id = :id')
                     ->execute([':id' => $booking['car_id']]);

            $this->db->commit();
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /** Calculate total rental cost. */
    public static function calculateCost(float $dailyRate, string $pickup, string $returnDate): float
    {
        $days = (int) (new DateTime($pickup))->diff(new DateTime($returnDate))->days;
        if ($days < 1) {
            throw new InvalidArgumentException('Return date must be after pickup date.');
        }
        return round($dailyRate * $days, 2);
    }

    private function validateDates(string $pickup, string $returnDate): void
    {
        if (!preg_match(self::DATE_REGEX, $pickup) || !preg_match(self::DATE_REGEX, $returnDate)) {
            throw new InvalidArgumentException('Invalid date format. Expected YYYY-MM-DD.');
        }
        if (strtotime($pickup) < strtotime('today')) {
            throw new InvalidArgumentException('Pickup date cannot be in the past.');
        }
        if (strtotime($returnDate) <= strtotime($pickup)) {
            throw new InvalidArgumentException('Return date must be after pickup date.');
        }
    }
}
