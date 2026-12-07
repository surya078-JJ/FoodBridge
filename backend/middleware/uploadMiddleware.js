const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { AppError } = require('../utils/responseHandler');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `donation_${Date.now()}_${safeBase}${ext}`);
  },
});

const memoryStorage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    return cb(null, true);
  }
  return cb(new AppError('Only JPEG, JPG, PNG, and WEBP image files are allowed.', 400), false);
};

const upload = multer({
  storage: isCloudinaryConfigured() ? memoryStorage : diskStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});

/**
 * Upload an image buffer to Cloudinary when configured, or return local upload path.
 */
const resolveUploadedImageUrl = async (req) => {
  if (!req.file) {
    return req.body.image || '';
  }

  if (isCloudinaryConfigured() && req.file.buffer) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'foodbridge/donations', resource_type: 'image' },
        (error, uploadResult) => {
          if (error) return reject(error);
          return resolve(uploadResult);
        }
      );
      stream.end(req.file.buffer);
    });
    return result.secure_url;
  }

  return `/uploads/${req.file.filename}`;
};

module.exports = {
  uploadSingleImage: upload.single('image'),
  resolveUploadedImageUrl,
};
