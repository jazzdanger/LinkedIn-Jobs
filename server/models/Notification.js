const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['status_update', 'deadline_alert', 'ai_match', 'draft_reminder'],
      default: 'status_update'
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: '/jobs/applications' },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
