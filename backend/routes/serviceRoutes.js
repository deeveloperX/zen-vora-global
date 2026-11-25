const express = require('express');
const mongoose = require('mongoose');
const Service = require('../models/Service');
const { verifyAdmin } = require('../middleware/auth');
const { parseImageUpload } = require('../middleware/imageUpload');
const { uploadImage, cleanupImage } = require('../utils/cloudinary');
const { isCustomIconDataUri } = require('../utils/iconValidation');

const router = express.Router();
const editableFields = ['title', 'description', 'image', 'icon', 'order'];
const iconNames = ['search', 'shopping-cart', 'bar-chart', 'paper-airplane', 'headset'];
const validationErrorNames = ['StrictModeError', 'ValidationError', 'CastError'];

const isPlainObject = (value) => (
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value))
);

const normalizeServiceBody = (body) => {
  if (!isPlainObject(body)) {
    return body;
  }

  const normalizedBody = { ...body };
  if (typeof normalizedBody.order === 'string' && /^\d+$/.test(normalizedBody.order)) {
    normalizedBody.order = Number(normalizedBody.order);
  }

  return normalizedBody;
};

const validateServiceBody = (body, { partial = false } = {}) => {
  if (!isPlainObject(body)) {
    return 'Request body must be a JSON object';
  }

  const keys = Object.keys(body);
  if (keys.some((key) => !editableFields.includes(key))) {
    return `Only these fields can be changed: ${editableFields.join(', ')}`;
  }

  if (partial && keys.length === 0) {
    return 'At least one service field must be provided';
  }

  if (!partial && !['title', 'description', 'image'].every((key) => Object.hasOwn(body, key))) {
    return 'Title, description, and image are required';
  }

  for (const key of ['title', 'description', 'image']) {
    if (Object.hasOwn(body, key) && typeof body[key] !== 'string') {
      return `${key} must be a string`;
    }
  }

  if (
    Object.hasOwn(body, 'icon') &&
    (typeof body.icon !== 'string' || (!iconNames.includes(body.icon) && !isCustomIconDataUri(body.icon)))
  ) {
    return `Icon must be one of: ${iconNames.join(', ')}, or a PNG, JPEG, or WebP image up to 128 KB`;
  }

  if (Object.hasOwn(body, 'order') && (!Number.isInteger(body.order) || body.order < 0)) {
    return 'Order must be a non-negative integer';
  }

  return null;
};

router.get('/', async (req, res) => {
  try {
    const services = await Service.find().sort({ order: 1, createdAt: 1, _id: 1 });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch services', error: error.message });
  }
});

router.post('/', verifyAdmin, parseImageUpload, async (req, res) => {
  const body = normalizeServiceBody(req.body);
  if (req.file) {
    body.image = 'uploaded-image';
  }

  const validationError = validateServiceBody(body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  let uploadedImage;
  try {
    uploadedImage = await uploadImage(req.file, 'zenvora_global_ventures_web_media/services');
    if (uploadedImage) {
      body.image = uploadedImage.url;
      body.imagePublicId = uploadedImage.publicId;
    }

    const service = await Service.create(body);
    return res.status(201).json(service);
  } catch (error) {
    if (uploadedImage) {
      await cleanupImage(uploadedImage.publicId, 'failed service creation');
    }
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    if (validationErrorNames.includes(error.name)) {
      return res.status(400).json({ message: 'Invalid service', error: error.message });
    }

    return res.status(500).json({ message: 'Failed to create service', error: error.message });
  }
});

router.patch('/:id', verifyAdmin, parseImageUpload, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid service id' });
  }

  const body = normalizeServiceBody(req.body);
  if (req.file) {
    body.image = 'uploaded-image';
  }

  const validationError = validateServiceBody(body, { partial: true });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  let uploadedImage;
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const previousImagePublicId = service.imagePublicId;
    const imageChanged = Boolean(req.file) ||
      (Object.hasOwn(body, 'image') && body.image !== service.image);
    uploadedImage = await uploadImage(req.file, 'zenvora_global_ventures_web_media/services');
    service.set(body);
    if (uploadedImage) {
      service.image = uploadedImage.url;
      service.imagePublicId = uploadedImage.publicId;
    } else if (imageChanged) {
      service.imagePublicId = '';
    }

    await service.save();
    if (imageChanged && previousImagePublicId) {
      await cleanupImage(previousImagePublicId, 'replaced service image');
    }
    return res.json(service);
  } catch (error) {
    if (uploadedImage) {
      await cleanupImage(uploadedImage.publicId, 'failed service update');
    }
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    if (validationErrorNames.includes(error.name)) {
      return res.status(400).json({ message: 'Invalid service', error: error.message });
    }

    return res.status(500).json({ message: 'Failed to update service', error: error.message });
  }
});

router.delete('/:id', verifyAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid service id' });
  }

  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    await cleanupImage(service.imagePublicId, 'deleted service');
    return res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete service', error: error.message });
  }
});

module.exports = router;