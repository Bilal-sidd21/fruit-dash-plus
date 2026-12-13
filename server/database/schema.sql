-- server/database/schema.sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'vendor', 'rider', 'admin')),
  account_status VARCHAR(20) NOT NULL DEFAULT 'approved' CHECK (account_status IN ('pending', 'approved', 'rejected')),
  city VARCHAR(80) DEFAULT 'Multan, PK',
  address TEXT,
  shop_details JSONB,
  rider_details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fruits (
  id SERIAL PRIMARY KEY,
  vendor_shop_id INT DEFAULT 104,
  vendor_name VARCHAR(150) DEFAULT 'Multan Fresh Mandi Store',
  name VARCHAR(120) NOT NULL,
  subtitle VARCHAR(200),
  batch_code VARCHAR(40) NOT NULL,
  farm_origin VARCHAR(120),
  grade_badge VARCHAR(40),
  category VARCHAR(80),
  price_per_kg NUMERIC(10, 2) NOT NULL,
  stock_kg NUMERIC(10, 2) NOT NULL DEFAULT 0,
  harvested_hours_ago INT DEFAULT 4,
  brix_sweetness VARCHAR(30),
  ripeness_stage VARCHAR(60),
  usda_id VARCHAR(30),
  energy_kcal NUMERIC(6, 1),
  natural_fructose_g NUMERIC(6, 1),
  dietary_fiber_g NUMERIC(6, 1),
  vitamin_c_mg NUMERIC(6, 1),
  vitamin_c_dv_percent INT,
  glycemic_index INT,
  gi_status VARCHAR(40),
  hydration_ml_per_kg INT DEFAULT 820,
  clinical_verdict TEXT,
  image TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code VARCHAR(30) UNIQUE NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_slot VARCHAR(40) DEFAULT '35M FLASH',
  items JSONB NOT NULL,
  matrix JSONB NOT NULL,
  total_pkr NUMERIC(10, 2) NOT NULL,
  payment JSONB NOT NULL,
  status_step INT DEFAULT 0,
  otp VARCHAR(10) DEFAULT '4829',
  created_at TIMESTAMPTZ DEFAULT NOW()
);