const multer = require('multer');

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 30,
    parts: 32,
    fieldSize: 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error('Only JPEG, PNG, and WebP images are allowed');
      error.statusCode = 415;
      return callback(error);
    }

    return callback(null, true);
  },
}).single('image');

const parseImageUpload = (req, res, next) => {
  uploadImage(req, res, (error) => {
    if (error) {
      const status = error.code === 'LIMIT_FILE_SIZE'
        ? 413
        : error.statusCode || 400;
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be 5 MB or smaller'
        : error.message;
      return res.status(status).json({ message });
    }

    return next();
  });
};

module.exports = { parseImageUpload };
