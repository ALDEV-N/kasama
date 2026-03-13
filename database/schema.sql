-- KASAMA MySQL schema (reference)
-- Primary schema source of truth is: backend/prisma/schema.prisma

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS delivery_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  sender_name VARCHAR(120) NOT NULL,
  sender_contact VARCHAR(30) NOT NULL,
  receiver_name VARCHAR(120) NOT NULL,
  receiver_contact VARCHAR(30) NOT NULL,
  pickup_address VARCHAR(255) NOT NULL,
  dropoff_address VARCHAR(255) NOT NULL,
  package_type VARCHAR(80) NOT NULL,
  package_description VARCHAR(500) NOT NULL,
  declared_value DECIMAL(12,2) NOT NULL,
  delivery_date DATETIME NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  special_instructions VARCHAR(500) NULL,
  status ENUM('PENDING','UNDER_REVIEW','APPROVED','REJECTED','IN_PROCESS','COMPLETED') NOT NULL DEFAULT 'PENDING',
  risk_score INT NOT NULL DEFAULT 0,
  is_suspicious BOOLEAN NOT NULL DEFAULT FALSE,
  suspicious_reasons JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_requests_user_created (user_id, created_at),
  INDEX idx_requests_suspicious_created (is_suspicious, created_at),
  INDEX idx_requests_status_created (status, created_at),
  CONSTRAINT fk_requests_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS suspicious_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  reason VARCHAR(255) NOT NULL,
  score INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_suspicious_request_created (request_id, created_at),
  CONSTRAINT fk_suspicious_request FOREIGN KEY (request_id) REFERENCES delivery_requests(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action VARCHAR(80) NOT NULL,
  metadata JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_user_created (user_id, created_at),
  CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

