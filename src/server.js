import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import upload from './middlewares/multer.js'; // Importa el archivo que creamos antes
import { uploadVideo } from './cloudinary.js';

dotenv.config();

const app = express();
app.use(cors());
// No olvides permitir JSON para el login
app.use(express.json());

// Endpoint para el login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.USER1_NAME && password === process.env.USER1_PASS) {
    return res.json({ id: 'u1', user: username, role: 'user1', name: 'Redactor 1' });
  } 
  if (username === process.env.USER2_NAME && password === process.env.USER2_PASS) {
    return res.json({ id: 'u2', user: username, role: 'user2', name: 'Redactor 2' });
  }
  res.status(401).json({ error: 'Credenciales inválidas' });
});

// --- ACTUALIZADO: ENDPOINT CON MULTER ---
// 'video' debe coincidir con el nombre usado en formData.append('video', blob)
app.post('/api/upload-session', upload.single('video'), async (req, res) => {
  try {
    console.log("📦 Procesando grabación del estudio...");
    
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió el archivo de video' });
    }

    // Pasamos el buffer que Multer ha extraído limpiamente
    const result = await uploadVideo(req.file.buffer);
    
    console.log("✅ Emisión guardada en Cloudinary:", result.secure_url);
    res.json({ success: true, url: result.secure_url });
  } catch (error) {
    console.error("❌ Error en la suite de exportación:", error);
    res.status(500).json({ error: 'Error interno en Cloudinary' });
  }
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" }
});

// --- LÓGICA DE SEÑALIZACIÓN ---
io.on('connection', (socket) => {
  socket.on('join-room', ({ roomId, role }) => {
    if (!role) return;
    socket.join(roomId);
    console.log(`🎙️ ${role} unido a: ${roomId}`);
    socket.to(roomId).emit('user-joined', { role });
  });

  socket.on('signal', (data) => {
    socket.to(data.toRoom).emit('signal-received', {
      signal: data.signal,
      fromRole: data.fromRole
    });
  });

  socket.on('disconnect', () => {
    console.log("🔌 Redactor desconectado");
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor en puerto ${PORT}`);
});