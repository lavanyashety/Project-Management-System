const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../utils/cloudinary');
const fs = require('fs');
const path = require('path');

const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'epms/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
  }
});

const taskCompletionStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/task-completions');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '');
    const base = path.basename(file.originalname || 'file', ext).replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const uploadAvatar = multer({ storage: avatarStorage });
const uploadTaskCompletion = multer({
  storage: taskCompletionStorage,
  limits: { fileSize: 10 * 1024 * 1024 } 
});

module.exports = uploadAvatar;
module.exports.uploadAvatar = uploadAvatar;
module.exports.uploadTaskCompletion = uploadTaskCompletion;
