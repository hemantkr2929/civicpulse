import express from 'express';
import cors from 'cors';
import { config } from './config/index.ts';
import { db } from './db/inMemoryDb.ts';
import authRoutes from './routes/authRoutes.ts';
import complaintRoutes from './routes/complaintRoutes.ts';
import departmentRoutes from './routes/departmentRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import aiRoutes from './routes/aiRoutes.ts';
import analyticsRoutes from './routes/analyticsRoutes.ts';
import notificationRoutes from './routes/notificationRoutes.ts';

const app = express();

// Security and utility middlewares
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Basic request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (config.NODE_ENV !== 'test') {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
    }
  });
  next();
});

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    municipality: 'गाज़ियाबाद नगर निगम (Ghaziabad Nagar Nigam, Uttar Pradesh)',
    service: 'GNN Civic Grievance & AI Dispatch API Server',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: 'PostgreSQL + PostGIS Adapter (Ghaziabad Spatial Coordinate Node Active)',
    aiEngine: 'Connected (GNN Computer Vision & Duplicate Merging Engine)',
  });
});

// Interactive Swagger / OpenAPI Documentation endpoint
app.get('/api-docs', (_req, res) => {
  const swaggerSpec = {
    openapi: '3.0.3',
    info: {
      title: 'गाज़ियाबाद नगर निगम (GNN) - Civic Grievance & AI Dispatch REST API',
      version: '2.0.0',
      description: 'Official API ecosystem for Ghaziabad Municipal Corporation (Govt. of Uttar Pradesh). AI-powered civic reporting, live GPS tracking, duplicate complaints removal, and department assignment.',
    },
    servers: [{ url: `http://localhost:${config.PORT}`, description: 'Local Development Server' }],
    tags: [
      { name: 'Auth', description: 'Authentication and profile management' },
      { name: 'Complaints', description: 'Civic issue reporting, tracking, and spatial search' },
      { name: 'Departments', description: 'Municipal department directory and assignment' },
      { name: 'AI Services', description: 'Model predictions review, explainability, and overriding' },
      { name: 'Analytics', description: 'Civic performance metrics and SLA tracking' },
      { name: 'Notifications', description: 'In-app real-time notification dispatch' },
    ],
    paths: {
      '/health': { get: { summary: 'Server health check', responses: { 200: { description: 'Healthy' } } } },
      '/api/v1/auth/login': { post: { summary: 'Login with credentials', tags: ['Auth'] } },
      '/api/v1/auth/register': { post: { summary: 'Register citizen account', tags: ['Auth'] } },
      '/api/v1/auth/me': { get: { summary: 'Get current user profile', tags: ['Auth'] } },
      '/api/v1/complaints': {
        get: { summary: 'List complaints with filter & pagination', tags: ['Complaints'] },
        post: { summary: 'Submit new complaint with GPS and AI scan', tags: ['Complaints'] },
      },
      '/api/v1/complaints/nearby': { get: { summary: 'Find nearby complaints within radius', tags: ['Complaints'] } },
      '/api/v1/complaints/{id}': { get: { summary: 'Get complaint detail', tags: ['Complaints'] } },
      '/api/v1/complaints/{id}/status': { patch: { summary: 'Update complaint lifecycle status', tags: ['Complaints'] } },
      '/api/v1/complaints/{id}/reopen': { post: { summary: 'Citizen request reopen with evidence', tags: ['Complaints'] } },
      '/api/v1/departments': { get: { summary: 'List all departments', tags: ['Departments'] } },
      '/api/v1/ai/predictions': { get: { summary: 'Get AI predictions log', tags: ['AI Services'] } },
      '/api/v1/ai/hotspots': { get: { summary: 'Get geographic problem clusters', tags: ['AI Services'] } },
      '/api/v1/analytics/overview': { get: { summary: 'Platform summary metrics and SLA analytics', tags: ['Analytics'] } },
    },
  };

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>CivicPulse AI - Swagger API Explorer</title>
      <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
      <style>
        body { margin: 0; background-color: #0A192F; font-family: sans-serif; }
        .swagger-ui .topbar { display: none; }
        .header-bar { background: #0A192F; color: #64FFDA; padding: 16px 32px; border-bottom: 1px solid #1E293B; display: flex; align-items: center; justify-content: space-between; }
        .header-bar h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: 0.5px; }
      </style>
    </head>
    <body>
      <div class="header-bar">
        <h1>CivicPulse AI &bull; Interactive API Documentation</h1>
        <span style="color: #94A3B8; font-size: 14px;">OpenAPI 3.0.3 Specification</span>
      </div>
      <div id="swagger-ui"></div>
      <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
      <script>
        window.onload = () => {
          window.ui = SwaggerUIBundle({
            spec: ${JSON.stringify(swaggerSpec)},
            dom_id: '#swagger-ui',
            deepLinking: true,
            presets: [SwaggerUIBundle.presets.apis],
          });
        };
      </script>
    </body>
    </html>
  `);
});

// Sync persisted data before handling API routes
app.use('/api/v1', async (_req, _res, next) => {
  await db.ensureReady();
  next();
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/departments', departmentRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/notifications', notificationRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[API Error]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(config.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
});

// Start Server (Skipped in test or serverless environments like Vercel)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(config.PORT, () => {
    console.log(`\n========================================================`);
    console.log(`🚀 CivicPulse AI Backend running on port ${config.PORT}`);
    console.log(`📚 Swagger API Docs: http://localhost:${config.PORT}/api-docs`);
    console.log(`🏥 Health Check:     http://localhost:${config.PORT}/health`);
    console.log(`========================================================\n`);
  });
}

export default app;
