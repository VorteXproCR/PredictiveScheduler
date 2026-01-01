const express = require('express');
const router = express.Router();
const mockDb = require('../config/mockDb');

// Get all posts with optional filtering
router.get('/', async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;

    const posts = await mockDb.getPosts(filter);
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedPosts = posts.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedPosts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: posts.length,
        pages: Math.ceil(posts.length / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get scheduled posts for calendar
router.get('/scheduled', async (req, res) => {
  try {
    const posts = await mockDb.getScheduledPosts();
    res.json({ success: true, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single post with metrics
router.get('/:id', async (req, res) => {
  try {
    const post = await mockDb.getPost(req.params.id);
    
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const metrics = await mockDb.getMetrics(post._id);

    res.json({ success: true, data: { post, metrics } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new post
router.post('/', async (req, res) => {
  try {
    const postData = {
      ...req.body,
      metadata: {
        ...req.body.metadata,
        wordCount: req.body.content?.split(/\s+/).length || 0,
        readTime: Math.ceil((req.body.content?.split(/\s+/).length || 0) / 200)
      }
    };

    const post = await mockDb.createPost(postData);
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update post
router.put('/:id', async (req, res) => {
  try {
    const post = await mockDb.updatePost(req.params.id, req.body);
    
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    res.json({ success: true, data: post });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update post schedule (for drag-and-drop)
router.patch('/:id/schedule', async (req, res) => {
  try {
    const { scheduledDate } = req.body;
    
    const post = await mockDb.updatePost(req.params.id, { 
      scheduledDate: new Date(scheduledDate),
      status: 'scheduled'
    });

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    res.json({ success: true, data: post });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Publish post
router.post('/:id/publish', async (req, res) => {
  try {
    const post = await mockDb.getPost(req.params.id);
    
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const updatedPost = await mockDb.updatePost(req.params.id, {
      status: 'published',
      publishedDate: new Date()
    });

    res.json({ success: true, data: updatedPost });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete post
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await mockDb.deletePost(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

