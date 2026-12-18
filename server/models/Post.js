const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    authorName: { type: String, required: true },
    authorTitle: { type: String, required: true },
    authorCompany: { type: String, default: '' },
    authorInitials: { type: String, default: 'LI' },
    authorBg: { type: String, default: '#0A66C2' },
    content: { type: String, required: true },
    tags: [{ type: String }],
    likes: { type: Number, default: 0 },
    likedByUserIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [
      {
        author: String,
        text: String,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    relatedJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);
