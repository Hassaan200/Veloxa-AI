import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './src/config/db.js';
import router from './src/routes/chat.js';
import widgetRoutes from './src/routes/widget.js';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './src/routes/auth.js';
import dashboardRoutes from './src/routes/dashboard.js';
import adminRoutes from './src/routes/admin.js';
import { handleWebhook } from './src/controllers/webhookController.js';
import messengerRoutes from './src/routes/messenger.js';
import pingRouter from './src/routes/ping.js';
import whatsappRoutes from './src/routes/whatsapp.js';

dotenv.config();

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 1. Webhook PEHLE — raw body chahiye
app.post(
  '/api/webhook/lemonsqueezy',
  express.raw({ type: '*/*' }),
  (req, res, next) => {
    try {
      const rawBody = req.body.toString('utf8');
      req.rawBody = rawBody;
      req.body = JSON.parse(rawBody);
      next();
    } catch (err) {
      console.error('Body parse error:', err);
      res.status(400).json({ error: 'Invalid body' });
    }
  },
  handleWebhook
);
app.use('/api/whatsapp', whatsappRoutes);
// 2. express.json()
app.use(express.json());

// 3. CORS
app.use('/widget.js', cors({ origin: '*' }), widgetRoutes);
app.use('/api/chat', cors({ origin: '*' }), router);

app.use(cors({
  origin: [
    'http://localhost:5005',
    'http://10.0.0.35:5005',
    'https://nexabot-ai-assistant-seven.vercel.app',
    'https://veloxa-ai.vercel.app'
  ],
  credentials: true,
}));

// 4. Routes
app.get('/', (req, res) => {
  res.json({ message: 'Veloxa server is running!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/messenger', messengerRoutes);
app.use('/', pingRouter);
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Veloxa server is running on ${PORT}`);
});