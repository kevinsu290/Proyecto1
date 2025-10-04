import multer from 'multer';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const dir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, dir),
  filename: (_, file, cb) => {
    const safe = file.originalname.replace(/\s+/g, '_');
    cb(null, `${Date.now()}_${safe}`);
  }
});

export const subirRespaldo = multer({ storage });
