-- server/database/seed.sql
INSERT INTO users (full_name, email, password_hash, phone, role, account_status, city, address, shop_details, rider_details)
VALUES
  ('System Admin', 'admin@fruitdash.pk', 'Password@123', '0300-1112233', 'admin', 'approved', 'Multan, PK', NULL, NULL, NULL),
  ('Bilal Siddiqui', 'customer@fruitdash.pk', 'Password@123', '0301-2470475', 'customer', 'approved', 'Multan, PK', 'House 42-B, Street 7, Gulgasht Colony, Multan', NULL, NULL),
  ('Haji Akram Mandi', 'vendor@fruitdash.pk', 'Password@123', '0301-2223344', 'vendor', 'approved', 'Multan, PK', NULL,
   '{"shopName":"Multan Fresh Mandi Store","vendorCode":"#V-104","hubLocation":"Multan Express Hub","cnicOrLicense":"36302-1234567-1","payoutMethod":"JazzCash","payoutAccount":"0301-2223344","isOpen":true}', NULL),
  ('Tariq Mehmood', 'rider@fruitdash.pk', 'Password@123', '0302-9988776', 'rider', 'approved', 'Multan, PK', NULL, NULL,
   '{"cnicNumber":"36302-9876543-5","bikePlate":"MNT-4821","licenseNumber":"DL-MLT-90812","thermalTempC":6,"rating":4.9,"totalDrops":410,"isOnline":true}')
ON CONFLICT (email) DO NOTHING;

INSERT INTO fruits (name, subtitle, batch_code, farm_origin, grade_badge, category, price_per_kg, stock_kg, harvested_hours_ago, brix_sweetness, ripeness_stage, usda_id, energy_kcal, natural_fructose_g, dietary_fiber_g, vitamin_c_mg, vitamin_c_dv_percent, glycemic_index, gi_status, clinical_verdict, image)
VALUES
  ('Sindhri Mango', 'Multan Orchards, Single-Estate Grade A', '#MNG-402', 'Shujabad & Khanewal Groves', 'Grade A', 'Seasonal Mangoes', 280, 140, 6, 'Brix 21°', 'Optimal Sweetness', '#169910', 52, 13.7, 1.6, 36.4, 60, 51, 'Stable',
   'Diabetic Friendly Guidance: Moderation recommended (1 slice post-meal). Rich in bioactive mangiferin antioxidant.',
   'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80'),
  ('Blood Red Oranges', 'Citrus Anthocyanin • Ruby Rich', '#ORG-119', 'Sargodha Orchards', 'Citrus Dash', 'Citrus & Berries', 190, 8.5, 4, 'Brix 14°', 'Peak Juiciness', '#169097', 47, 9.4, 2.4, 53.2, 88, 42, 'Low GI',
   'Immunity & Vascular Shield: High anthocyanin and Vitamin C density with a low glycemic load.',
   'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=800&q=80'),
  ('Multan Farm Guavas', 'Crispy Pink Pulp • Local Orchard', '#GUV-205', 'Multan Organic Belt', 'Organic', 'Low Sugar (Diabetic Friendly)', 150, 65, 3, 'Brix 11°', 'Crisp & Fresh', '#173044', 68, 8.9, 5.4, 228.3, 250, 12, 'Ultra Low GI',
   'Clinical Diabetic Superfruit: Ultra-low Glycemic Index (12) paired with high soluble pectin fiber.',
   'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?auto=format&fit=crop&w=800&q=80');