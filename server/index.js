// server/index.js
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  },
});

// Make Socket.io accessible inside route handlers via req.app.get('io')
app.set('io', io);

app.use(cors());
app.use(express.json());

// Mount your existing API route modules here if they exist in ./routes/
// Example:
// app.use('/api/auth', require('./routes/auth'));
// app.use('/api/orders', require('./routes/orders'));
// app.use('/api/admin', require('./routes/admin'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Fruit Dash+ API' });
});

io.on('connection', (socket) => {
  console.log('Socket client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Socket client disconnected:', socket.id);
  });
});

// Serve built React frontend in production
const clientDistPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientDistPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Fruit Dash+ server running on http://localhost:${PORT}`);
});

