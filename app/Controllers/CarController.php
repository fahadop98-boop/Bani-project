<?php
// ============================================================
// Car Controller
// Ch. 8: Superglobals ($_GET) | Ch. 14: MVC Controller
// ============================================================

require_once __DIR__ . '/../Models/Car.php';

class CarController
{
    private Car $carModel;

    public function __construct()
    {
        $this->carModel = new Car();
    }

    /** Home page — featured cars. */
    public function home(): void
    {
        $featuredCars = $this->carModel->getAll(['available' => 1]);
        $featuredCars = array_slice($featuredCars, 0, 3);
        require __DIR__ . '/../Views/home.php';
    }

    /** Listing page — searchable, filterable car grid. */
    public function listing(): void
    {
        // Ch. 8: Read $_GET superglobal for filter params
        $filters = [
            'category'  => $_GET['category']  ?? '',
            'max_rate'  => $_GET['max_rate']   ?? '',
            'search'    => $_GET['search']     ?? '',
            'available' => 1,
        ];

        try {
            $cars = $this->carModel->getAll(array_filter($filters, fn($v) => $v !== ''));
        } catch (Exception $e) {
            $cars  = [];
            $error = $e->getMessage();
        }

        // Ch. 8: Keep arrays of categories for the filter form
        $categories = ['economy', 'standard', 'luxury', 'suv'];
        require __DIR__ . '/../Views/listing.php';
    }

    /** Single car detail (used by booking flow). */
    public function getCar(int $id): array|false
    {
        return $this->carModel->findById($id);
    }
}
