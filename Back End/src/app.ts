import express, { Application } from 'express';
import cors from 'cors';
import routes from './routes';
import { requestLogger } from './middleware/request-logger.middleware';
import { errorHandler } from './middleware/error.middleware';
import { env } from './config/env.config';
import sessionService from "./services/session.service";

const app: Application = express();

// CORS configuration
app.use(
  cors({
    origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(','),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger middleware
app.use(requestLogger);

// API routes
app.use('/', routes);

// Global Error Handler
app.use(errorHandler);

app.get("/health", (_req, res) => {
  res.send("OK");
});

app.get("/debug/sessions", (_req, res) => {
  res.json(sessionService.getAllSessions());
});

export default app;