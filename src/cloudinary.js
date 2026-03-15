import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadVideo = (buffer, folder = 'albatros_sessions') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'video',
        folder: folder,
        // Eliminamos 'format: webm' si el blob ya es webm para evitar conflictos de transcodificación inicial
        public_id: `session_${Date.now()}`,
      },
      (error, result) => {
        if (error) {
          console.error("CLOUDINARY_ERROR:", error);
          return reject(error); // ¡CRÍTICO! Desbloquea el backend en caso de error
        }
        resolve(result); // ¡CRÍTICO! Devuelve el objeto con secure_url
      }
    );

    // Escribimos el buffer y cerramos el stream de subida
    uploadStream.end(buffer);
  });
};

export default cloudinary;