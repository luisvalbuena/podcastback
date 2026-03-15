import multer from 'multer';
import path from 'path';

// Configuración de almacenamiento en memoria
const storage = multer.memoryStorage();

// Filtro para asegurar que solo se suban archivos de video
const fileFilter = (req, file, cb) => {
  const filetypes = /mp4|webm|ogg|mov|video/;
  const mimetype = filetypes.test(file.mimetype);
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error("Error: El archivo debe ser un video válido (mp4, webm, mov)"));
};

// Límite de tamaño (ejemplo: 100MB)
const limits = {
  fileSize: 100 * 1024 * 1024, // 100 Megabytes
};

const upload = multer({
  storage,
  fileFilter,
  limits
});

export default upload;