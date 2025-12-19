import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import dotenv from "dotenv";
import { networkInterfaces } from "os";

// Load environment variables from .env file
dotenv.config();

// Helper function to get local IP address for network access
function getLocalIPAddress(): string {
  const interfaces = networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    const nets = interfaces[name];
    if (!nets) continue;
    for (const net of nets) {
      // Skip internal (loopback) and non-IPv4 addresses
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false, limit: '50mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    // Log error details for debugging
    console.error(`Error on ${req.method} ${req.path}:`, err);

    // Handle different types of errors
    let status = 500;
    let message = "Internal Server Error";

    if (err.name === 'ValidationError') {
      status = 400;
      message = err.message;
    } else if (err.name === 'UnauthorizedError') {
      status = 401;
      message = "Unauthorized";
    } else if (err.status || err.statusCode) {
      status = err.status || err.statusCode;
      message = err.message;
    } else if (err.name === 'PayloadTooLargeError') {
      status = 413;
      message = "Request payload too large";
    }

    // Don't expose internal error details in production
    if (process.env.NODE_ENV === 'production' && status === 500) {
      message = "Internal Server Error";
    }

    res.status(status).json({ 
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  const host = '0.0.0.0'; // Bind to all interfaces to allow access from other devices
  
  server.listen(port, host, () => {
    const localUrl = `http://localhost:${port}`;
    const networkUrl = `http://${getLocalIPAddress()}:${port}`;
    log(`✅ Server running on ${localUrl}`);
    log(`🌐 Network access: ${networkUrl}`);
    log(`📱 Consumer: ${localUrl}/consumer/login`);
    log(`🏢 Partner: ${localUrl}/partner/login`);
    log(`📲 Access from other devices: ${networkUrl}`);
  });
  
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      log(`Port ${port} is already in use. Trying to use a different port...`);
    } else {
      log(`Server error: ${err.message}`);
    }
  });
})();
