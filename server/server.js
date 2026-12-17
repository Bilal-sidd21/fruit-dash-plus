// server/server.js
const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const pool = require('./config/db');

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  'http://localhost:5173',
  'https://fruit-dash-plus-production.up.railway.app',
  process.env.CLIENT_URL,
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH'],
  },
});

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

const jwtSecret = process.env.JWT_SECRET || 'fruit_dash_fallback_secret_2026';

// Helper: Map PostgreSQL snake_case row to Frontend camelCase
const mapFruitRow = (r) => ({
  id: r.id,
  vendorShopId: r.vendor_shop_id,
  vendorName: r.vendor_name,
  name: r.name,
  subtitle: r.subtitle,
  batchCode: r.batch_code,
  farmOrigin: r.farm_origin,
  gradeBadge: r.grade_badge,
  category: r.category,
  pricePerKg: Number(r.price_per_kg),
  stockKg: Number(r.stock_kg),
  harvestedHoursAgo: r.harvested_hours_ago,
  brixSweetness: r.brix_sweetness,
  ripenessStage: r.ripeness_stage,
  usdaId: r.usda_id,
  energyKcal: Number(r.energy_kcal),
  naturalFructoseG: Number(r.natural_fructose_g),
  dietaryFiberG: Number(r.dietary_fiber_g),
  vitaminCMg: Number(r.vitamin_c_mg),
  vitaminCDvPercent: r.vitamin_c_dv_percent,
  glycemicIndex: r.glycemic_index,
  giStatus: r.gi_status,
  hydrationMlPerKg: r.hydration_ml_per_kg,
  clinicalVerdict: r.clinical_verdict,
  image: r.image,
  isActive: r.is_active,
});

// 1. Health Check (Supabase Connection Test)
app.get('/api/health', async (req, res) => {
  try {
    const dbTime = await pool.query('SELECT NOW()');
    res.json({
      status: 'OK',
      database: 'Supabase PostgreSQL',
      dbTime: dbTime.rows[0].now,
    });
  } catch (err) {
    res.status(500).json({ status: 'ERROR', error: err.message });
  }
});

// 2. Auth: Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    const user = result.rows[0];
    if (!user || user.password_hash !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, jwtSecret, { expiresIn: '7d' });
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        accountStatus: user.account_status,
        city: user.city,
        address: user.address,
        shopDetails: user.shop_details,
        riderDetails: user.rider_details,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Auth: Role-Based Register
app.post('/api/auth/register', async (req, res) => {
  const { fullName, email, password, phone, role, city, address, shopDetails, riderDetails } = req.body;
  const accountStatus = role === 'vendor' || role === 'rider' ? 'pending' : 'approved';
  try {
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, phone, role, account_status, city, address, shop_details, rider_details)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        fullName,
        email,
        password,
        phone,
        role,
        accountStatus,
        city || 'Multan, PK',
        address || '',
        shopDetails || null,
        riderDetails || null,
      ]
    );
    const u = result.rows[0];
    res.status(201).json({
      success: true,
      user: {
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        accountStatus: u.account_status,
        city: u.city,
        address: u.address,
        shopDetails: u.shop_details,
        riderDetails: u.rider_details,
      },
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 4. Admin: List & Approve/Reject Vendors & Riders
app.get('/api/admin/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
    res.json(
      result.rows.map((u) => ({
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        accountStatus: u.account_status,
        city: u.city,
        shopDetails: u.shop_details,
        riderDetails: u.rider_details,
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/admin/users/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE users SET account_status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    io.emit('user_status_updated', result.rows[0]);
    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Fruits Catalog & Vendor Stock Control
app.get('/api/fruits', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM fruits ORDER BY id ASC');
    res.json(result.rows.map(mapFruitRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/fruits', async (req, res) => {
  const f = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO fruits (vendor_shop_id, vendor_name, name, subtitle, batch_code, farm_origin, grade_badge, category, price_per_kg, stock_kg, brix_sweetness, ripeness_stage, usda_id, energy_kcal, natural_fructose_g, dietary_fiber_g, vitamin_c_mg, vitamin_c_dv_percent, glycemic_index, gi_status, clinical_verdict, image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22) RETURNING *`,
      [
        f.vendorShopId || null,
        f.vendorName || null,
        f.name,
        f.subtitle,
        f.batchCode,
        f.farmOrigin,
        f.gradeBadge,
        f.category,
        f.pricePerKg,
        f.stockKg,
        f.brixSweetness,
        f.ripenessStage || 'Optimal Sweetness',
        f.usdaId,
        f.energyKcal || 55,
        f.naturalFructoseG || 11,
        f.dietaryFiberG || 2,
        f.vitaminCMg || 40,
        f.vitaminCDvPercent || 65,
        f.glycemicIndex || 45,
        f.giStatus || 'Low GI',
        f.clinicalVerdict || 'Lab verified Multan batch.',
        f.image,
      ]
    );
    const created = mapFruitRow(result.rows[0]);
    io.emit('fruits_updated', created);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/fruits/:id/stock', async (req, res) => {
  const { stockKg } = req.body;
  try {
    const result = await pool.query(
      'UPDATE fruits SET stock_kg = $1 WHERE id = $2 RETURNING *',
      [stockKg, req.params.id]
    );
    const updated = mapFruitRow(result.rows[0]);
    io.emit('fruits_updated', updated);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Orders & Live 6°C Cold-Chain Tracking + Delivery OTP
app.get('/api/orders', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  const o = req.body;
  const generatedOtp = String(crypto.randomInt(1000, 9999));
  try {
    const result = await pool.query(
      `INSERT INTO orders (order_code, customer_name, delivery_address, delivery_slot, items, matrix, total_pkr, payment, status_step, otp)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        o.orderCode,
        o.customerName,
        o.deliveryAddress,
        o.deliverySlot,
        JSON.stringify(o.items),
        JSON.stringify(o.matrix),
        o.totalPkr,
        JSON.stringify(o.payment),
        o.statusStep || 2,
        generatedOtp,
      ]
    );
    io.emit('new_order_placed', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:orderCode/step', async (req, res) => {
  const { statusStep } = req.body;
  try {
    const result = await pool.query(
      'UPDATE orders SET status_step = $1 WHERE order_code = $2 RETURNING *',
      [statusStep, req.params.orderCode]
    );
    io.emit('order_step_updated', result.rows[0]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders/:orderCode/verify-otp', async (req, res) => {
  const { otp } = req.body;
  const rawCode = decodeURIComponent(req.params.orderCode || '').trim();
  const cleanCode = rawCode.replace(/^#/, '');

  try {
    const existing = await pool.query(
      'SELECT * FROM orders WHERE order_code = $1 OR order_code = $2',
      [rawCode, cleanCode]
    );
    const order = existing.rows[0];
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (String(order.otp || '').trim() !== String(otp || '').trim()) {
      return res.status(400).json({ success: false, message: 'Invalid delivery OTP.' });
    }
    const updated = await pool.query(
      'UPDATE orders SET status_step = 3 WHERE id = $1 RETURNING *',
      [order.id]
    );
    io.emit('order_step_updated', updated.rows[0]);
    res.json({ success: true, order: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. Serve React Frontend (client/dist) on Production
const clientDistPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Fruit Dash+ Backend & Socket.io running on port ${PORT}`);
});