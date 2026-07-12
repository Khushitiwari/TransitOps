import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const vehicleUploadRoot = path.join(__dirname, '../../uploads/vehicles');
const avatarUploadRoot = path.join(__dirname, '../../uploads/avatars');

fs.mkdirSync(vehicleUploadRoot, { recursive: true });
fs.mkdirSync(avatarUploadRoot, { recursive: true });

const createStorage = (root) => multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, root),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage: createStorage(vehicleUploadRoot),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const avatarUpload = multer({
  storage: createStorage(avatarUploadRoot),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG and PNG images are allowed'));
  },
});

export { upload, avatarUpload, vehicleUploadRoot, avatarUploadRoot };
