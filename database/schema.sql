-- ============================================================
-- Car Rental Service - Database Schema
-- Covers: Ch. 11 (MySQL/PDO), Ch. 16 (Security)
-- ============================================================

CREATE DATABASE IF NOT EXISTS car_rental CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE car_rental;

-- -----------------------------------------------
-- USERS table
-- -----------------------------------------------
CREATE TABLE users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(150)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,           -- bcrypt via password_hash()
    role        ENUM('admin','customer') NOT NULL DEFAULT 'customer',
    preferences JSON,                              -- cookie-synced preferences
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- -----------------------------------------------
-- CARS table
-- -----------------------------------------------
CREATE TABLE cars (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    make        VARCHAR(100)  NOT NULL,
    model       VARCHAR(100)  NOT NULL,
    year        YEAR          NOT NULL,
    category    ENUM('economy','standard','luxury','suv') NOT NULL,
    daily_rate  DECIMAL(10,2) NOT NULL,
    available   TINYINT(1)    NOT NULL DEFAULT 1,
    image       VARCHAR(255)  DEFAULT 'default-car.jpg',
    description TEXT,
    seats       TINYINT       NOT NULL DEFAULT 5,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------
-- BOOKINGS table
-- -----------------------------------------------
CREATE TABLE bookings (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT           NOT NULL,
    car_id      INT           NOT NULL,
    pickup_date DATE          NOT NULL,
    return_date DATE          NOT NULL,
    total_cost  DECIMAL(10,2) NOT NULL,
    status      ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_car  FOREIGN KEY (car_id)  REFERENCES cars(id)  ON DELETE CASCADE
);

-- -----------------------------------------------
-- Seed: Cars
-- -----------------------------------------------
INSERT INTO cars (make, model, year, category, daily_rate, image, description, seats) VALUES
('Toyota',   'Corolla',  2022, 'economy',  45.00, 'toyota-corolla.jpg',  'Fuel-efficient and reliable compact sedan, perfect for city driving.',       5),
('Honda',    'Civic',    2023, 'standard', 55.00, 'honda-civic.jpg',     'Sporty, comfortable mid-range sedan with excellent fuel economy.',            5),
('BMW',      '5 Series', 2023, 'luxury',  120.00, 'bmw-5series.jpg',    'Premium luxury sedan packed with advanced driver-assistance features.',       5),
('Ford',     'Explorer', 2022, 'suv',      85.00, 'ford-explorer.jpg',   'Spacious three-row SUV ideal for family road trips.',                         7),
('Mercedes', 'C-Class',  2023, 'luxury',  150.00, 'mercedes-cclass.jpg', 'Iconic luxury vehicle with hand-crafted interior and smooth performance.',    5),
('Hyundai',  'Tucson',   2022, 'suv',      70.00, 'hyundai-tucson.jpg',  'Versatile compact SUV loaded with modern safety and tech features.',          5),
('Chevrolet','Spark',    2022, 'economy',  38.00, 'chevy-spark.jpg',     'Ultra-compact and easy to park — the ideal urban commuter.',                  4),
('Audi',     'A4',       2023, 'luxury',  130.00, 'audi-a4.jpg',         'Refined luxury with quattro AWD and a driver-focused cockpit.',               5);

-- -----------------------------------------------
-- Seed: Admin user  (password: Admin@1234)
-- -----------------------------------------------
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@carrental.com',
 '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
