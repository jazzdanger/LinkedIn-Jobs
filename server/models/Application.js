const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    label: { type: String, required: true },
    note: { type: String, default: '' },
    actor: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    status: {
      type: String,
      enum: [
        'incomplete',
        'applied',
        'screening',
        'recruiter_review',
        'shortlisted',
        'interview',
        'offer',
        'rejected'
      ],
      default: 'incomplete'
    },
    completionPercent: { type: Number, default: 50, min: 0, max: 100 },
    currentStep: { type: Number, default: 1 },
    totalSteps: { type: Number, default: 3 },
    draftAnswers: { type: mongoose.Schema.Types.Mixed, default: {} },
    missingFields: [{ type: String }],
    resumeUsed: { type: String, default: 'Resume_2026.pdf' },
    coverNote: { type: String, default: '' },
    submittedVia: {
      type: String,
      enum: ['standard', 'one_click_complete', 'quick_apply', 'draft'],
      default: 'draft'
    },
    appliedAt: { type: Date, default: null },
    lastActivityAt: { type: Date, default: Date.now },
    liveActivityText: { type: String, default: 'Draft saved automatically' },
    aiSnapshot: {
      shortlistScore: { type: Number, default: 0 },
      placementScore: { type: Number, default: 0 }
    },
    statusHistory: [statusHistorySchema]
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
