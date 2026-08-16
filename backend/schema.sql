-- HealthSync Database Schema
CREATE DATABASE IF NOT EXISTS healthsync;
USE healthsync;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') DEFAULT 'user',
  height_cm DECIMAL(5,2) DEFAULT NULL,
  profile_picture VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS health_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  log_date DATE NOT NULL,
  water_glasses INT DEFAULT 0,
  sleep_hours DECIMAL(4,1) DEFAULT 0,
  weight_kg DECIMAL(5,2) DEFAULT NULL,
  steps INT DEFAULT 0,
  exercise_type VARCHAR(100) DEFAULT NULL,
  exercise_minutes INT DEFAULT 0,
  mood VARCHAR(20) DEFAULT NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_date (user_id, log_date)
);

CREATE TABLE IF NOT EXISTS goals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  goal_type VARCHAR(50) NOT NULL,
  target_value DECIMAL(10,2) NOT NULL,
  current_value DECIMAL(10,2) DEFAULT 0,
  deadline DATE,
  status ENUM('active','completed','cancelled') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed one admin account (password: Admin@123, hashed with bcrypt at app runtime is preferred;
-- this row is illustrative only -- create real admins via the register endpoint + manual role update)
