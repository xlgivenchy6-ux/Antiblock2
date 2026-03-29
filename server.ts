import express from 'express';
import { createServer as createViteServer } from 'vite';
import { Server } from 'socket.io';
import http from 'http';
import path from 'path';
import { createProxyMiddleware } from 'http-proxy-middleware';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
    },
  });
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Web Proxy API (Bypass)
  // Usage: /api/proxy?url=https://example.com
  app.use('/api/proxy', (req, res, next) => {
    const targetUrl = req.query.url as string;
    if (!targetUrl) {
      return res.status(400).send('Missing url parameter');
    }

    try {
      new URL(targetUrl); // Validate URL
    } catch (e) {
      return res.status(400).send('Invalid URL');
    }

    const proxy = createProxyMiddleware({
      target: targetUrl,
      changeOrigin: true,
      ws: true,
      pathRewrite: {
        '^/api/proxy': '', // remove /api/proxy from the forwarded request
      },
      on: {
        proxyRes: (proxyRes, req, res) => {
          // Strip headers that prevent iframe embedding
          delete proxyRes.headers['x-frame-options'];
          delete proxyRes.headers['content-security-policy'];
          // Also strip CORS headers and add our own to allow embedding
          proxyRes.headers['access-control-allow-origin'] = '*';
        },
        error: (err, req, res) => {
          console.error('Proxy error:', err);
          if ('writeHead' in res && !res.headersSent) {
            res.writeHead(500, {
              'Content-Type': 'text/plain',
            });
            res.end('Proxy error: ' + err.message);
          }
        }
      }
    });

    // @ts-ignore - http-proxy-middleware types can be tricky with express next
    proxy(req, res, next);
  });

  // Socket.io for Encrypted Chatroom
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('chat_message', (msg) => {
      // Broadcast to all clients
      io.emit('chat_message', {
        id: Date.now().toString(),
        text: msg.text,
        sender: msg.sender,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('typing', (data) => {
      socket.broadcast.emit('typing', data);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
