const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: '' },
    employmentType: { type: String, default: 'Full-time' },
    startDate: { type: String, required: true }, // YYYY-MM
    endDate: { type: String, default: 'Present' }, // YYYY-MM or 'Present'
    current: { type: Boolean, default: false },
    description: { type: String, default: '' },
    skillsUsed: [{ type: String, trim: true }]
  },
  { _id: true }
);

const educationSchema = new mongoose.Schema(
  {
    school: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    field: { type: String, default: '' },
    startYear: { type: String, default: '' },
    endYear: { type: String, default: '' }
  },
  { _id: true }
);

const connectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    title: { type: String, required: true },
    company: { type: String, required: true },
    mutualCount: { type: Number, default: 4 },
    avatarInitials: { type: String, default: 'IN' },
    canRefer: { type: Boolean, default: false }
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleId: { type: String, index: true, sparse: true },
    avatarUrl: { type: String, default: '' },
    headline: { type: String, default: 'Software Engineer' },
    location: { type: String, default: 'Bengaluru, India' },
    avatarInitials: { type: String, default: 'AR' },
    about: { type: String, default: '' },
    openToWork: { type: Boolean, default: true },
    experiences: [experienceSchema],
    education: [educationSchema],
    skills: [{ type: String, trim: true }],
    certifications: [{ type: String, trim: true }],
    resume: {
      activeResumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', default: null },
      fileName: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      fileSize: { type: Number, default: 0 },
      uploadedAt: { type: Date, default: null },
      rawText: { type: String, default: '' },
      parsedSkills: [{ type: String }],
      parsedHighlights: [{ type: String }],
      yearsEstimate: { type: Number, default: 0 }
    },
    jobPreferences: {
      targetTitles: [{ type: String }],
      workModes: { type: [String], default: ['Remote', 'Hybrid'] },
      preferredLocations: { type: [String], default: ['Bengaluru', 'Remote'] },
      minSalary: { type: Number, default: 1200000 },
      currency: { type: String, default: 'INR' },
      experienceLevel: { type: String, default: 'Mid-Level' },
      noticePeriod: { type: String, default: '30 days' },
      workAuthorization: { type: String, default: 'Authorized to work without sponsorship' },
      phone: { type: String, default: '' },
      portfolioUrl: { type: String, default: '' },
      alertsEnabled: { type: Boolean, default: true },
      alertFrequency: { type: String, default: 'Daily Digest' },
      minAiMatchAlert: { type: Number, default: 78 }
    },
    starredJobIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
    connections: [connectionSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
