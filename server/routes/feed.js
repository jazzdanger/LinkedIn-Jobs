const express = require('express');
const Post = require('../models/Post');
const { optionalUser, resolveUser } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalUser, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('relatedJobId', 'title company location workMode salaryLabel deadline')
      .sort({ createdAt: -1 });
    const uid = req.user ? String(req.user._id) : null;
    const enriched = posts.map((p) => {
      const obj = p.toObject();
      obj.likedByMe = uid ? (p.likedByUserIds || []).map(String).includes(uid) : false;
      return obj;
    });
    res.json({ posts: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', resolveUser, async (req, res) => {
  try {
    const { content, tags = [] } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Post content is required' });
    }
    const post = await Post.create({
      authorName: req.user.name,
      authorTitle: req.user.headline,
      authorCompany: req.user.experiences?.[0]?.company || '',
      authorInitials: req.user.avatarInitials || 'LI',
      content: content.trim(),
      tags: Array.isArray(tags) ? tags : [],
      likes: 0
    });
    res.status(201).json({ post: { ...post.toObject(), likedByMe: false } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/like', resolveUser, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const uid = String(req.user._id);
    const idx = (post.likedByUserIds || []).map(String).indexOf(uid);
    let liked = false;
    if (idx >= 0) {
      post.likedByUserIds.splice(idx, 1);
      post.likes = Math.max(0, post.likes - 1);
    } else {
      post.likedByUserIds.push(req.user._id);
      post.likes += 1;
      liked = true;
    }
    await post.save();
    res.json({ likes: post.likes, likedByMe: liked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/comment', resolveUser, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text required' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({
      author: req.user.name,
      text: text.trim(),
      createdAt: new Date()
    });
    await post.save();
    res.json({ comments: post.comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
