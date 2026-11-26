CREATE DATABASE IF NOT EXISTS `event`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `event`;

CREATE TABLE IF NOT EXISTS `login` (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_login_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `register` (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone CHAR(10) NOT NULL,
    age TINYINT UNSIGNED NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    pass_type ENUM('Student Entry', 'Normal Entry', 'VIP Pass') NOT NULL,
    city VARCHAR(100) NOT NULL,
    aadhaar CHAR(12) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_register_aadhaar (aadhaar),
    KEY idx_register_phone (phone),
    CONSTRAINT chk_register_age CHECK (age BETWEEN 5 AND 100)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `jersey` (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    phone CHAR(10) NOT NULL,
    aadhaar CHAR(12) NOT NULL,
    jersey_code VARCHAR(40) NOT NULL,
    size ENUM('S', 'M', 'L', 'XL', 'XXL') NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_jersey_phone (phone),
    UNIQUE KEY uq_jersey_aadhaar (aadhaar)
) ENGINE=InnoDB;
