CREATE DATABASE IF NOT EXISTS codexdr CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE codexdr;

CREATE TABLE IF NOT EXISTS auth_users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(190) NOT NULL,
  raw_user_meta_data JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS profiles (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  balance DECIMAL(18,4) NOT NULL DEFAULT 0,
  demo_balance DECIMAL(18,4) NOT NULL DEFAULT 10000.0000,
  status ENUM('active','suspended') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_auth_user FOREIGN KEY (id) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_roles (
  id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  role ENUM('admin','user') NOT NULL DEFAULT 'user',
  UNIQUE KEY uq_user_role (user_id, role),
  CONSTRAINT fk_roles_user FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  type ENUM('deposit','withdrawal') NOT NULL,
  amount DECIMAL(18,4) NOT NULL,
  method ENUM('INR','USDT','TRX') NOT NULL,
  reference_id VARCHAR(128) NOT NULL DEFAULT '',
  wallet_address VARCHAR(128) NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  reject_reason VARCHAR(255) NULL,
  credits_amount DECIMAL(18,4) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_txn_user (user_id, type, status),
  CONSTRAINT fk_txn_user FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

DELIMITER //
CREATE FUNCTION has_role(_user_id CHAR(36), _role VARCHAR(10))
RETURNS TINYINT
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v INT;
  SELECT COUNT(*) INTO v FROM user_roles WHERE user_id = _user_id AND role = _role;
  RETURN v > 0;
END//
DELIMITER ;

DELIMITER //
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth_users
FOR EACH ROW
BEGIN
  INSERT INTO profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(JSON_UNQUOTE(JSON_EXTRACT(NEW.raw_user_meta_data,'$.name')), SUBSTRING_INDEX(NEW.email,'@',1)),
    NEW.email
  );
  INSERT INTO user_roles (id, user_id, role) VALUES (UUID(), NEW.id, 'user');
END//
DELIMITER ;

