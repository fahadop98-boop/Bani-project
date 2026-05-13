<?php
// ============================================================
// Car Model
// Ch. 11: PDO CRUD | Ch. 14: MVC Model layer
// Ch. 16: Prepared statements (SQL Injection prevention)
// ============================================================

require_once __DIR__ . '/Database.php';

class Car
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
    }

    /** Return all available cars, optionally filtered. */
    public function getAll(array $filters = []): array
    {
        $sql    = 'SELECT * FROM cars WHERE 1=1';
        $params = [];

        if (!empty($filters['category'])) {
            $sql     .= ' AND category = :category';
            $params[':category'] = $filters['category'];
        }

        if (!empty($filters['max_rate'])) {
            $sql     .= ' AND daily_rate <= :max_rate';
            $params[':max_rate'] = (float) $filters['max_rate'];
        }

        if (isset($filters['available'])) {
            $sql     .= ' AND available = :available';
            $params[':available'] = (int) $filters['available'];
        }

        if (!empty($filters['search'])) {
            $sql     .= ' AND (make LIKE :search OR model LIKE :search OR description LIKE :search)';
            $params[':search'] = '%' . $filters['search'] . '%';
        }

        $sql .= ' ORDER BY daily_rate ASC';

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /** Find a single car by ID. */
    public function findById(int $id): array|false
    {
        $stmt = $this->db->prepare('SELECT * FROM cars WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->fetch();
    }

    /** Mark a car as unavailable / available. */
    public function setAvailability(int $id, bool $available): void
    {
        $stmt = $this->db->prepare(
            'UPDATE cars SET available = :available WHERE id = :id'
        );
        $stmt->execute([':available' => (int) $available, ':id' => $id]);
    }

    /** Create a new car record (admin). */
    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO cars (make, model, year, category, daily_rate, image, description, seats)
             VALUES (:make, :model, :year, :category, :daily_rate, :image, :description, :seats)'
        );
        $stmt->execute([
            ':make'        => $data['make'],
            ':model'       => $data['model'],
            ':year'        => (int) $data['year'],
            ':category'    => $data['category'],
            ':daily_rate'  => (float) $data['daily_rate'],
            ':image'       => $data['image'] ?? 'default-car.jpg',
            ':description' => $data['description'] ?? '',
            ':seats'       => (int) ($data['seats'] ?? 5),
        ]);
        return (int) $this->db->lastInsertId();
    }
}
