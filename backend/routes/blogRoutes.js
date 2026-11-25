const express = require('express');
const mongoose = require('mongoose');
const BlogPost = require('../models/BlogPost');
const { verifyAdmin } = require('../middleware/auth');
const { parseImageUpload } = require('../middleware/imageUpload');
const { uploadImage, cleanupImage } = require('../utils/cloudinary');

const router = express.Router();

const normalizePublished = (body) => {
  if (typeof body.published !== 'string') {
    return null;
  }

  if (body.published === 'true') {
    body.published = true;
  } else if (body.published === 'false') {
    body.published = false;
  } else {
    return 'Published must be true or false';
  }

  return null;
};

// 1. ADMIN: Get ALL blog posts (published and drafts)
router.get('/admin/all', verifyAdmin, async (req, res) => {
  try{
    const posts = await BlogPost.find({}).sort({createdAt: -1});
    return res.json(posts);
  } catch(error){
    return res.status(500).json({message: 'Failed to fetch admin blogs', error: error.message});
  }
});

// 2. PUBLIC: Get all public Blog Posts
router.get('/', async(req, res) =>{
  try {
    const posts = await BlogPost.find({published: true}).sort({ createdAt: -1});
    return res.json(posts);
  } catch(error){
    res.status(500).json({message: 'Failed to fetch Blog Post', error: error.message});
  }
});

// 3. PUBLIC: Get single blog post by slug
router.get('/:slug', async(req, res) => {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug, published: true});
    if(!post) {
      return res.status(404).json({ message: 'Blog post not found'});
    }
   return res.json(post);
  } catch(error){
    res.status(500).json({ message: 'Failed to fetch blog post', error: error.message});
  }
});

// 4. ADMIN: Create a blog post
router.post('/', verifyAdmin, parseImageUpload, async(req, res) => {
  const body = { ...req.body };
  delete body.coverImagePublicId;
  const publishedError = normalizePublished(body);
  if (publishedError) {
    return res.status(400).json({ message: publishedError });
  }

  let uploadedImage;
  try {
    uploadedImage = await uploadImage(req.file, 'zenvora_global_ventures_web_media/blogs');
    if (uploadedImage) {
      body.coverImage = uploadedImage.url;
      body.coverImagePublicId = uploadedImage.publicId;
    }

    const newPost = new BlogPost(body);
    await newPost.save();
    return res.status(201).json(newPost);
  } catch(error){
    if (uploadedImage) {
      await cleanupImage(uploadedImage.publicId, 'failed blog creation');
    }
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    return res.status(400).json({ message: 'Failed to create blog post', error: error.message});
  }
});

// 5. ADMIN: Update a blog post
router.patch('/:id', verifyAdmin, parseImageUpload, async(req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid blog post id' });
  }

  const body = { ...req.body };
  delete body.coverImagePublicId;
  const publishedError = normalizePublished(body);
  if (publishedError) {
    return res.status(400).json({ message: publishedError });
  }

  let uploadedImage;
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    } 

    const previousImagePublicId = post.coverImagePublicId;
    const imageChanged = Boolean(req.file) ||
      (Object.hasOwn(body, 'coverImage') && body.coverImage !== post.coverImage);
    uploadedImage = await uploadImage(req.file, 'zenvora_global_ventures_web_media/blogs');
    post.set(body);
    if (uploadedImage) {
      post.coverImage = uploadedImage.url;
      post.coverImagePublicId = uploadedImage.publicId;
    } else if (imageChanged) {
      post.coverImagePublicId = '';
    }

    await post.save();
    if (imageChanged && previousImagePublicId) {
      await cleanupImage(previousImagePublicId, 'replaced blog image');
    }
    return res.json(post);
  } catch(error){
    if (uploadedImage) {
      await cleanupImage(uploadedImage.publicId, 'failed blog update');
    }
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    return res.status(400).json({ message: 'Failed to Update Blog Post', error: error.message});
  }
});

// 6. ADMIN: Delete the blog post
router.delete('/:id', verifyAdmin, async(req, res) => {
  try{
  const deletedPost = await BlogPost.findByIdAndDelete(req.params.id);

  if(!deletedPost) {
   return res.status(404).json({ message: 'Blog post not found'});
  }
  await cleanupImage(deletedPost.coverImagePublicId, 'deleted blog post');
  return res.json({ message: 'Blog post deleted successfully'});
} catch(error){
  res.status(500).json({ message: 'Failed to delete the Blog Post', error: error.message});
}
});

module.exports = router;