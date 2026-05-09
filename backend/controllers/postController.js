const Post = require('../models/Post');

// Helper to format post
const formatPost = (post) => ({
  _id: post._id,
  content: post.content,
  author: post.userId?.name || 'Unknown',
  authorId: post.userId?._id,
  likes: post.likes || [],
  comments: (post.comments || []).map(comment => ({
    _id: comment._id,
    content: comment.content,
    author: comment.userId?.name || 'Unknown',
    authorId: comment.userId?._id,
    createdAt: comment.createdAt
  })),
  createdAt: post.createdAt,
  updatedAt: post.updatedAt,
});

// @desc    Get all posts
// @route   GET /api/posts
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('userId', 'name')
      .populate('comments.userId', 'name')
      .sort({ createdAt: -1 });

    const formattedPosts = posts.map(formatPost);

    res.json(formattedPosts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create post
// @route   POST /api/posts
const createPost = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Post content cannot be empty' });
    }

    const post = await Post.create({ content: content.trim(), userId: req.user._id });
    await post.populate('userId', 'name');

    res.status(201).json(formatPost(post));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('userId', 'name')
      .populate('comments.userId', 'name');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    const { content } = req.body;
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Post content cannot be empty' });
    }

    post.content = content.trim();
    await post.save();

    res.json(formatPost(post));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like or Unlike a post
// @route   PUT /api/posts/:id/like
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('userId', 'name')
      .populate('comments.userId', 'name');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user._id;
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId.toString());
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.json(formatPost(post));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to a post
// @route   POST /api/posts/:id/comment
const addComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Comment content cannot be empty' });
    }

    const post = await Post.findById(req.params.id)
      .populate('userId', 'name');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const newComment = {
      userId: req.user._id,
      content: content.trim()
    };

    post.comments.push(newComment);
    await post.save();
    
    await post.populate('comments.userId', 'name');

    res.status(201).json(formatPost(post));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPosts, createPost, updatePost, deletePost, likePost, addComment };
