const cloudinary = require('cloudinary').v2;

const getCloudinaryConfig = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    const error = new Error('Cloudinary is not configured on the server');
    error.statusCode = 503;
    throw error;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
};

const validateImageSignature = (file) => {
  const buffer = file.buffer;
  const validSignature = (
    (file.mimetype === 'image/jpeg' &&
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff) ||
    (file.mimetype === 'image/png' &&
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (file.mimetype === 'image/webp' &&
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP')
  );

  if (!validSignature) {
    const error = new Error('The selected file is not a valid JPEG, PNG, or WebP image');
    error.statusCode = 415;
    throw error;
  }
};

const uploadImage = async (file, folder) => {
  if (!file) {
    return null;
  }

  validateImageSignature(file);
  getCloudinaryConfig();

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image' }, (error, result) => {
        if (error) {
          console.error('Cloudinary image upload failed:', error.message);
          const uploadError = new Error('Image upload failed');
          uploadError.statusCode = 502;
          return reject(uploadError);
        }

        if (!result?.secure_url || !result.public_id) {
          const uploadError = new Error('Cloudinary returned an incomplete image result');
          uploadError.statusCode = 502;
          return reject(uploadError);
        }

        return resolve({ url: result.secure_url, publicId: result.public_id });
      })
      .end(file.buffer);
  });
};

const deleteImage = async (publicId) => {
  if (!publicId) {
    return;
  }

  getCloudinaryConfig();
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
    invalidate: true,
  });

  if (!['ok', 'not found'].includes(result.result)) {
    throw new Error(`Cloudinary did not delete image ${publicId}`);
  }
};

const cleanupImage = async (publicId, context) => {
  if (!publicId) {
    return;
  }

  try {
    await deleteImage(publicId);
  } catch (error) {
    console.error(`Cloudinary cleanup failed (${context}):`, error.message);
  }
};

module.exports = { uploadImage, cleanupImage };
