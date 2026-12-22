CREATE DATABASE IF NOT EXISTS business_listings CHARACTER SET utf8mb4;
USE business_listings;

CREATE TABLE IF NOT EXISTS listing_master (
    id INT AUTO_INCREMENT PRIMARY KEY,
    business_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    address VARCHAR(500),
    phone VARCHAR(50),
    source VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_city (city),
    INDEX idx_category (category),
    INDEX idx_source (source)
);
