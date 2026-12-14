-- SENTINEL — Simplified MySQL 8.0 Schema (6 Core Tables)
DROP DATABASE IF EXISTS sentinel_db;
CREATE DATABASE sentinel_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sentinel_db;

CREATE TABLE officers (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(30) NOT NULL UNIQUE,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone         VARCHAR(30),
  role          ENUM('KOMANDAN', 'SATPAM', 'OPERATOR_CCTV') DEFAULT 'SATPAM',
  squad_name    VARCHAR(60) DEFAULT 'Shift Pagi (07:00–15:00)',
  post_name     VARCHAR(100) DEFAULT 'Pos Gerbang Utama',
  status        ENUM('AKTIF', 'CUTI') DEFAULT 'AKTIF',
  created_at    DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB;

CREATE TABLE custody_items (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  ticket_code     VARCHAR(20) NOT NULL UNIQUE,
  owner_name      VARCHAR(120) NOT NULL,
  identity_number VARCHAR(50) NOT NULL,
  phone           VARCHAR(30) NOT NULL,
  category        VARCHAR(80) NOT NULL,
  item_name       VARCHAR(160) NOT NULL,
  rack_code       VARCHAR(60) DEFAULT 'Rak Pos T-024',
  condition_note  TEXT,
  photo_label     VARCHAR(100) DEFAULT 'Foto_Barang.jpg',
  status          ENUM('DITITIPKAN', 'SIAP_DIAMBIL', 'SUDAH_DIAMBIL') DEFAULT 'DITITIPKAN',
  post_name       VARCHAR(100) DEFAULT 'Pos Gerbang Utama',
  officer_name    VARCHAR(100) DEFAULT 'Rizky Pratama',
  signature_url   TEXT,
  picked_up_at    DATETIME(3) NULL,
  created_at      DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB;

CREATE TABLE item_reports (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  report_code     VARCHAR(20) NOT NULL UNIQUE,
  type            ENUM('HILANG', 'TEMUAN') NOT NULL,
  reporter_name   VARCHAR(120) NOT NULL,
  phone           VARCHAR(30),
  category        VARCHAR(80) NOT NULL,
  item_name       VARCHAR(160) NOT NULL,
  location_note   VARCHAR(160) NOT NULL,
  description     TEXT,
  photo_label     VARCHAR(100) DEFAULT 'Foto_Temuan.jpg',
  status          ENUM('MENUNGGU', 'DITEMUKAN', 'DIPROSES', 'SELESAI') DEFAULT 'MENUNGGU',
  recipient_name  VARCHAR(120) NULL,
  recipient_id_no VARCHAR(50) NULL,
  signature_url   TEXT NULL,
  handed_over_at  DATETIME(3) NULL,
  created_at      DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB;

CREATE TABLE cctv_cameras (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  cam_code        VARCHAR(20) NOT NULL UNIQUE,
  name            VARCHAR(120) NOT NULL,
  location        VARCHAR(160) NOT NULL,
  bitrate         VARCHAR(30) DEFAULT '4096 kbps',
  telemetry_label VARCHAR(120) DEFAULT 'KONDISI AMAN: TIDAK ADA ANOMALI',
  status          ENUM('ONLINE', 'OFFLINE') DEFAULT 'ONLINE'
) ENGINE=InnoDB;

CREATE TABLE mutation_logs (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  shift_name     VARCHAR(50) NOT NULL,
  badge_label    VARCHAR(40) DEFAULT 'Tercatat',
  activity_title VARCHAR(160) NOT NULL,
  notes          TEXT,
  officer_name   VARCHAR(100) DEFAULT 'Budi Santoso',
  logged_at      DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB;

CREATE TABLE app_settings (
  setting_key VARCHAR(80) PRIMARY KEY,
  value_json  JSON NOT NULL,
  updated_at  DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB;
