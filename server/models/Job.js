const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['text', 'select', 'boolean', 'number'], default: 'text' },
    required: { type: Boolean, default: true },
    options: [{ type: String }],
    autofillKey: {
      type: String,
      enum: [
        'yearsExperience',
        'workAuthorization',
        'noticePeriod',
        'expectedSalary',
        'portfolioUrl',
        'phone',
        'primaryStackSummary',
        'none'
      ],
      default: 'none'
    }
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    companyLogoBg: { type: String, default: '#0A66C2' },
    companyLogoText: { type: String, default: 'CO' },
    companySize: { type: String, default: '201-500 employees' },
    industry: { type: String, default: 'Software & Cloud' },
    location: { type: String, required: true },
    workMode: { type: String, enum: ['Remote', 'Hybrid', 'Onsite'], default: 'Hybrid' },
    employmentType: { type: String, enum: ['Full-time', 'Contract', 'Internship'], default: 'Full-time' },
    experienceLevel: { type: String, enum: ['Entry', 'Mid-Level', 'Senior', 'Lead'], default: 'Mid-Level' },
    minYears: { type: Number, default: 2 },
    maxYears: { type: Number, default: 5 },
    salaryMin: { type: Number, default: 1400000 },
    salaryMax: { type: Number, default: 2400000 },
    salaryCurrency: { type: String, default: 'INR' },
    salaryLabel: { type: String, default: '₹14L – ₹24L / yr' },
    description: { type: String, required: true },
    responsibilities: [{ type: String }],
    requirements: [{ type: String }],
    requiredSkills: [{ type: String }],
    preferredSkills: [{ type: String }],
    postedAt: { type: Date, default: Date.now },
    deadline: { type: Date, required: true },
    easyApply: { type: Boolean, default: true },
    verifiedHiring: { type: Boolean, default: true },
    activelyReviewing: { type: Boolean, default: true },
    applicantCount: { type: Number, default: 28 },
    recruiterResponseRate: { type: Number, default: 84 },
    avgResponseDays: { type: Number, default: 2 },
    hiringManager: {
      name: { type: String, default: 'Priya Nair' },
      title: { type: String, default: 'Engineering Talent Lead' },
      activeText: { type: String, default: 'Active 1h ago' }
    },
    applicationQuestions: [questionSchema]
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', company: 'text', description: 'text', requiredSkills: 'text' });

module.exports = mongoose.model('Job', jobSchema);
