const express = require('express');
const cors = require('cors');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/db');

const app = express();

// Connect to database
connectDB();

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// File upload rate limiting
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 file uploads per minute
  message: 'Too many file uploads, please try again later.'
});
app.use('/api/notes', uploadLimiter);
app.use('/api/posts', uploadLimiter);
app.use('/api/auth', uploadLimiter);

// CORS configuration for network access
app.use(cors({
  origin: true, // Allow all origins for class access
  credentials: true
}));

// Middleware
app.use(express.json({ limit: '50mb' })); // Increased limit for file uploads
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '1d', // Cache static files for 1 day
}));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Redirect root to index.html
app.get('/', (req, res) => {
  res.redirect('/index.html');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/doubts', require('./routes/doubts'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/class', require('./routes/class'));
app.use('/api/direct-messages', require('./routes/direct-messages'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || 'localhost'; // Listen on localhost

app.listen(PORT, HOST, () => {
  console.log(`🚀 ClassTime Server running on http://${HOST}:${PORT}`);
  console.log(`📱 Accessible at: http://YOUR_LOCAL_IP:${PORT}`);
  console.log(`💻 Local access: http://localhost:${PORT}`);
  console.log(`🌐 Network access: Find your IP with 'ipconfig' command`);
});