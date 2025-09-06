// server.js
const express = require('express');
const app = express();

app.use(express.json());

// =====================
// Reto 1: Autenticación
// =====================
const VALID_API_KEY = process.env.API_KEY || 'dev-123';

function requireApiKey(req, res, next) {
  const apiKey = req.header('x-api-key');
  if (!apiKey) return res.status(401).json({ error: 'Falta header x-api-key' });
  if (apiKey !== VALID_API_KEY) return res.status(401).json({ error: 'API key inválida' });
  next();
}
app.use(requireApiKey);

// =========================
// Reto 2: Restricción IP/puerto
// =========================
// Nota: desde el navegador/cliente el "puerto de origen" real NO llega al servidor;
// para este reto lo simulamos con el header opcional: x-client-port.
function restrictIp(allowedIp = '127.0.0.1', allowedClientPort = null) {
  return (req, res, next) => {
    // Express puede dar ::1 (IPv6 loopback) o ::ffff:127.0.0.1
    const ip = req.ip || req.connection?.remoteAddress || '';
    const isLoopback =
      ip.includes('127.0.0.1') || ip === '::1' || ip.includes('::ffff:127.0.0.1');

    // ¿Pasa por IP?
    let allowed = false;
    if (allowedIp === '127.0.0.1') {
      allowed = isLoopback;
    } else {
      // Si te piden otra IP exacta
      allowed = ip.includes(allowedIp);
    }

    // ¿Pasa por puerto simulado (si se configuró)?
    if (allowedClientPort) {
      const clientPortHeader = req.header('x-client-port');
      if (String(clientPortHeader) === String(allowedClientPort)) {
        allowed = true;
      }
    }

    if (!allowed) {
      return res.status(403).json({ error: 'Forbidden: IP/puerto no permitido' });
    }
    next();
  };
}

// Permitir solo localhost (y opcionalmente un puerto simulado)
// Cambia el 5173 por el que quieras exigir; o pon null para no exigir puerto.
app.use(restrictIp('127.0.0.1', null));

// =====================
// Ruta de prueba
// =====================
app.get('/ping', (req, res) => {
  res.json({ ok: true, msg: 'Acceso permitido por IP (y API key) ✅' });
});

// =====================
// Servidor
// =====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Usa el header: x-api-key: ${VALID_API_KEY}`);
});
