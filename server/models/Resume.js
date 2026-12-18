const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileName: { type: String, required: true, trim: true },
    mimeType: { type: String, default: 'text/plain' },
    fileSize: { type: Number, default: 0 },
    fileData: { type: Buffer, select: false },
    rawText: { type: String, default: '' },
    parsedSkills: [{ type: String }],
    parsedHighlights: [{ type: String }],
    yearsEstimate: { type: Number, default: 0 },
    source: { type: String, enum: ['upload', 'editor'], default: 'upload' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
