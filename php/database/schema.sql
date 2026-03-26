-- MySQL schema for Midnight Trader (PHP)
-- Import this file in phpMyAdmin

CREATE DATABASE IF NOT EXISTS codexdr
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE codexdr;

-- Users
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  is_admin TINYINT(1) NOT NULL DEFAULT 0,
  balance DECIMAL(18,4) NOT NULL DEFAULT 10000.0000,
  demo_balance DECIMAL(18,4) NOT NULL DEFAULT 10000.0000,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- Trades
CREATE TABLE IF NOT EXISTS trades (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  asset VARCHAR(32) NOT NULL,
  direction ENUM('higher','lower') NOT NULL,
  amount DECIMAL(18,4) NOT NULL,
  entry_price DECIMAL(18,8) NOT NULL,
  payout TINYINT UNSIGNED NOT NULL,
  start_time BIGINT UNSIGNED NOT NULL,
  end_time BIGINT UNSIGNED NOT NULL,
  status ENUM('active','won','lost') NOT NULL DEFAULT 'active',
  profit DECIMAL(18,4) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_user_status (user_id, status),
  CONSTRAINT fk_trades_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Transactions (deposits/withdrawals)
CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  type ENUM('deposit','withdrawal') NOT NULL,
  amount DECIMAL(18,4) NOT NULL,
  method ENUM('INR','USDT','TRX') NOT NULL,
  reference_id VARCHAR(128) NOT NULL,
  wallet_address VARCHAR(128) NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  reject_reason VARCHAR(255) NULL,
  credits_amount DECIMAL(18,4) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_txn_user (user_id, type, status),
  CONSTRAINT fk_txn_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed a default user for local testing
INSERT INTO users (id, name, email, is_admin, balance, demo_balance)
VALUES (1, 'Local User', NULL, 0, 10000.0000, 10000.0000)
ON DUPLICATE KEY UPDATE name = VALUES(name);
