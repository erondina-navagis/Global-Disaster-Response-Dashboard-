import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import apiRoutes from './routes/api';

// Load environment variables immediately
dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3001;

/**
 * Middleware Configuration
 */

// Allow CORS for local frontend development (Vite default is 5173 or 5174)
// In production, you would restrict this specifically to your deployed domain.
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174'],
  optionsSuccessStatus: 200
}));

// Apply rate limiting to all requests
// Limits each IP to 100 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100,
  standardHeaders: true, 
  legacyHeaders: false, 
  message: { error: 'Too many requests, please try again later.' }
});

app.use(limiter);
app.use(express.json());

/**
 * Route Configuration
 */
app.use('/api', apiRoutes);

// General health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start Server
app.listen(port, () => {
  console.log(`[server]: Backend Proxy is running at http://localhost:${port}`);
  if (!process.env.GOOGLE_MAPS_API_KEY) {
    console.warn("[warning]: GOOGLE_MAPS_API_KEY is not set in the .env file.");
  }
});
