const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const Post = require('../models/Post');
const Resume = require('../models/Resume');

const hoursFromNow = (h) => new Date(Date.now() + h * 60 * 60 * 1000);
const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

const STANDARD_QUESTIONS = [
  {
    id: 'q_years',
    label: 'How many years of production full-stack / frontend experience do you have?',
    type: 'text',
    required: true,
    autofillKey: 'yearsExperience'
  },
  {
    id: 'q_auth',
    label: 'Are you legally authorized to work in this location without visa sponsorship?',
    type: 'select',
    required: true,
    options: [
      'Authorized to work without sponsorship',
      'Require future sponsorship',
      'Open to remote contract'
    ],
    autofillKey: 'workAuthorization'
  },
  {
    id: 'q_notice',
    label: 'What is your current notice period or earliest availability?',
    type: 'select',
    required: true,
    options: ['Immediate', '15 days', '30 days', '60 days'],
    autofillKey: 'noticePeriod'
  },
  {
    id: 'q_comp',
    label: 'What is your expected annual compensation range?',
    type: 'text',
    required: true,
    autofillKey: 'expectedSalary'
  },
  {
    id: 'q_stack',
    label: 'Briefly summarize your core technical stack and recent impact.',
    type: 'text',
    required: true,
    autofillKey: 'primaryStackSummary'
  }
];

async function seedDatabase({ force = false, wipeUsers = false } = {}) {
  const existingJobs = await Job.countDocuments();

  if (!force && existingJobs > 0) {
    return { seeded: false };
  }

  if (force) {
    const tasks = [Job.deleteMany({}), Post.deleteMany({})];
    if (wipeUsers) {
      tasks.push(
        User.deleteMany({}),
        Application.deleteMany({}),
        Notification.deleteMany({}),
        Resume.deleteMany({})
      );
    }
    await Promise.all(tasks);
  }

  const jobsPayload = [
    {
      title: 'Full Stack Engineer (MERN)',
      company: 'Razorpay',
      companyLogoBg: '#072654',
      companyLogoText: 'RP',
      companySize: '1,001-5,000 employees',
      industry: 'FinTech & Payments',
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 2000000,
      salaryMax: 3000000,
      salaryLabel: '₹20L – ₹30L / yr',
      description:
        'Join Razorpay Merchant Experiences to re-architect high-volume checkout & payout workflows using React, Node.js, Express.js, MongoDB, and Tailwind CSS.',
      responsibilities: [
        'Design responsive, accessible React + Tailwind CSS dashboards for merchant operations',
        'Build resilient Node.js / Express REST APIs backed by MongoDB & Redis caching',
        'Collaborate with product designers to simplify multi-step financial onboarding flows'
      ],
      requirements: [
        '2–5 years building production JavaScript/TypeScript, React, Node.js, and MongoDB applications',
        'Strong experience optimizing REST APIs, caching, and web performance metrics',
        'Track record of shipping clean UI systems with HTML5 and Tailwind CSS'
      ],
      requiredSkills: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
      preferredSkills: ['TypeScript', 'Redis', 'System Design'],
      postedAt: daysAgo(1),
      deadline: hoursFromNow(160),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 19,
      recruiterResponseRate: 92,
      avgResponseDays: 1,
      hiringManager: { name: 'Rohan Kulkarni', title: 'Staff Engineering Manager', activeText: 'Active 18m ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Senior Frontend Product Engineer',
      company: 'Postman',
      companyLogoBg: '#FF6C37',
      companyLogoText: 'PM',
      companySize: '1,001-5,000 employees',
      industry: 'Developer Tools',
      location: 'Bengaluru / Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 3,
      maxYears: 6,
      salaryMin: 2400000,
      salaryMax: 3600000,
      salaryLabel: '₹24L – ₹36L / yr',
      description:
        'Craft Postman’s next-generation collaborative API workspaces with crisp UX, sub-50ms state updates, and modular React architecture.',
      responsibilities: [
        'Reimagine complex multi-pane developer workflows into intuitive sub-views',
        'Own frontend performance, accessibility, and design system consistency',
        'Partner with backend Node.js services for real-time collaborative workspaces'
      ],
      requirements: [
        '3+ years of deep React, JavaScript/TypeScript, HTML5, CSS3, and Tailwind/design system work',
        'Experience with state management, Vite/Webpack bundling, and REST APIs'
      ],
      requiredSkills: ['React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'REST APIs'],
      preferredSkills: ['Tailwind CSS', 'Vite', 'Node.js', 'Jest'],
      postedAt: daysAgo(2),
      deadline: hoursFromNow(5), // Starred & Ending Soon!
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 24,
      recruiterResponseRate: 89,
      avgResponseDays: 2,
      hiringManager: { name: 'Meera Iyer', title: 'Talent Partner, Engineering', activeText: 'Active 25m ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Product Engineer — Full Stack (React + Node)',
      company: 'LinearFlow AI',
      companyLogoBg: '#4F46E5',
      companyLogoText: 'LF',
      companySize: '51-200 employees',
      industry: 'Productivity SaaS',
      location: 'Remote (India)',
      workMode: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 1800000,
      salaryMax: 2800000,
      salaryLabel: '₹18L – ₹28L / yr',
      description:
        'Help build an ultra-fast AI career & project intelligence platform using React, Tailwind CSS, Express.js, and MongoDB.',
      responsibilities: [
        'Ship end-to-end user-facing features across React UI and Express/MongoDB APIs',
        'Build real-time notification pipelines and smart autofill workflows',
        'Iterate rapidly with founders based on customer usability research'
      ],
      requirements: [
        'Strong command of MERN stack (MongoDB, Express.js, React, Node.js)',
        'Product-minded UX sensibility with Tailwind CSS and modern JavaScript'
      ],
      requiredSkills: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'JavaScript'],
      preferredSkills: ['LLM Integration', 'WebSockets', 'Vite'],
      postedAt: daysAgo(1),
      deadline: hoursFromNow(18), // Starred & Ending Soon!
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 14,
      recruiterResponseRate: 95,
      avgResponseDays: 1,
      hiringManager: { name: 'Siddharth Rao', title: 'Co-Founder & CTO', activeText: 'Active now' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'MERN Stack Software Engineer',
      company: 'Zepto',
      companyLogoBg: '#4C1D95',
      companyLogoText: 'ZP',
      companySize: '1,001-5,000 employees',
      industry: 'Quick Commerce',
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 4,
      salaryMin: 1900000,
      salaryMax: 2700000,
      salaryLabel: '₹19L – ₹27L / yr',
      description:
        'Own internal seller portals and live inventory dashboards powered by React, Node.js, Express, and MongoDB.',
      responsibilities: [
        'Deliver high-reliability web apps for fulfillment center managers',
        'Optimize MongoDB queries and Redis caches for real-time order views'
      ],
      requirements: [
        '2–4 years with React, Node.js, Express.js, MongoDB, and REST APIs',
        'Proven focus on latency reduction and clean UI ergonomics'
      ],
      requiredSkills: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Redis', 'REST APIs'],
      preferredSkills: ['TypeScript', 'Docker', 'CI/CD'],
      postedAt: daysAgo(3),
      deadline: hoursFromNow(40), // Starred & Ending Soon (with Incomplete Draft!)
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 31,
      recruiterResponseRate: 85,
      avgResponseDays: 2,
      hiringManager: { name: 'Ananya Sen', title: 'Engineering Lead', activeText: 'Active 1h ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Software Engineer II — Cloud Workspaces',
      company: 'Atlassian',
      companyLogoBg: '#0052CC',
      companyLogoText: 'AT',
      companySize: '5,001-10,000 employees',
      industry: 'Enterprise Collaboration',
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 3,
      maxYears: 6,
      salaryMin: 2600000,
      salaryMax: 3800000,
      salaryLabel: '₹26L – ₹38L / yr',
      description:
        'Build scalable collaborative product workflows across Jira & Confluence cloud experiences with React, TypeScript, and modern Node services.',
      responsibilities: [
        'Architect modular frontend micro-experiences and shared component primitives',
        'Drive automated testing, observability, and CI/CD reliability'
      ],
      requirements: [
        '3+ years experience in React, TypeScript, JavaScript, Node.js, and REST APIs',
        'Experience with scalable system design and CI/CD pipelines'
      ],
      requiredSkills: ['React', 'TypeScript', 'JavaScript', 'Node.js', 'REST APIs', 'CI/CD'],
      preferredSkills: ['GraphQL', 'Docker', 'System Design'],
      postedAt: daysAgo(4),
      deadline: hoursFromNow(210),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 47,
      recruiterResponseRate: 82,
      avgResponseDays: 3,
      hiringManager: { name: 'Vikram Joshi', title: 'Principal Engineer', activeText: 'Active 3h ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Frontend UI Architect (Tailwind & React)',
      company: 'CRED',
      companyLogoBg: '#111827',
      companyLogoText: 'CR',
      companySize: '1,001-5,000 employees',
      industry: 'FinTech & Consumer',
      location: 'Bengaluru, India',
      workMode: 'Onsite',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 2200000,
      salaryMax: 3200000,
      salaryLabel: '₹22L – ₹32L / yr',
      description:
        'Shape ultra-polished web experiences and interactive financial tools with React, Tailwind CSS, HTML5, and smooth micro-interactions.',
      responsibilities: [
        'Translate intricate visual designs into pixel-crisp React + Tailwind UI',
        'Achieve 95+ Lighthouse performance and smooth 60fps transitions'
      ],
      requirements: [
        'Deep mastery of HTML5, CSS3, Tailwind CSS, JavaScript, and React',
        'Experience integrating REST APIs and frontend build tooling (Vite)'
      ],
      requiredSkills: ['React', 'Tailwind CSS', 'JavaScript', 'HTML5', 'CSS3', 'Vite'],
      preferredSkills: ['TypeScript', 'UI/UX Design', 'Figma'],
      postedAt: daysAgo(2),
      deadline: hoursFromNow(110),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 38,
      recruiterResponseRate: 80,
      avgResponseDays: 3,
      hiringManager: { name: 'Kavya Menon', title: 'Frontend Hiring Lead', activeText: 'Active 45m ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Full Stack Developer (Next.js & MongoDB)',
      company: 'Vercel Studio Partners',
      companyLogoBg: '#0F172A',
      companyLogoText: 'VS',
      companySize: '51-200 employees',
      industry: 'Cloud & Web Infrastructure',
      location: 'Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 1800000,
      salaryMax: 2600000,
      salaryLabel: '₹18L – ₹26L / yr',
      description:
        'Build high-conversion SaaS dashboards and edge-cached APIs using React, Next.js, Node.js, MongoDB, and Tailwind CSS.',
      responsibilities: [
        'Build server-rendered and client-interactive React/Next.js modules',
        'Design MongoDB schemas and clean API endpoints'
      ],
      requirements: [
        'Strong experience with React, Node.js, MongoDB, Tailwind CSS, and TypeScript',
        'Familiarity with Next.js App Router or modern SSR architectures'
      ],
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS', 'TypeScript', 'Next.js'],
      preferredSkills: ['Redis', 'CI/CD', 'Git'],
      postedAt: daysAgo(3),
      deadline: hoursFromNow(95),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 22,
      recruiterResponseRate: 88,
      avgResponseDays: 2,
      hiringManager: { name: 'Devika Nair', title: 'Engineering Manager', activeText: 'Active 2h ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Backend Engineer — Node.js & Distributed APIs',
      company: 'Swiggy',
      companyLogoBg: '#FC8019',
      companyLogoText: 'SW',
      companySize: '5,001-10,000 employees',
      industry: 'Consumer Tech',
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 3,
      maxYears: 6,
      salaryMin: 2100000,
      salaryMax: 3100000,
      salaryLabel: '₹21L – ₹31L / yr',
      description:
        'Scale real-time order tracking and partner orchestration microservices on Node.js, Express.js, Redis, MongoDB, and Docker.',
      responsibilities: [
        'Build fault-tolerant Node.js & Express APIs handling peak traffic spikes',
        'Implement caching layers in Redis and telemetry across services'
      ],
      requirements: [
        '3+ years building Node.js, Express.js, MongoDB, and Redis services',
        'Hands-on knowledge of Docker, System Design, and REST APIs'
      ],
      requiredSkills: ['Node.js', 'Express.js', 'MongoDB', 'Redis', 'REST APIs', 'Docker'],
      preferredSkills: ['Kubernetes', 'Microservices', 'AWS'],
      postedAt: daysAgo(5),
      deadline: hoursFromNow(140),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 63,
      recruiterResponseRate: 76,
      avgResponseDays: 3,
      hiringManager: { name: 'Arjun Verma', title: 'Backend Tech Lead', activeText: 'Active 5h ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'AI Applications Engineer (MERN + LLM Workflows)',
      company: 'Sarvam Labs',
      companyLogoBg: '#0D9488',
      companyLogoText: 'SL',
      companySize: '51-200 employees',
      industry: 'Applied AI',
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 2200000,
      salaryMax: 3400000,
      salaryLabel: '₹22L – ₹34L / yr',
      description:
        'Build intelligent candidate and enterprise copilot web applications uniting React, Node.js, MongoDB, and LLM evaluation pipelines.',
      responsibilities: [
        'Design clean interactive AI interfaces with explainable confidence scores',
        'Integrate structured LLM & semantic matching workflows into Express APIs'
      ],
      requirements: [
        'Strong JavaScript/TypeScript, React, Node.js, Express.js, and MongoDB skills',
        'Interest or experience in LLM Integration, Python, or scoring pipelines'
      ],
      requiredSkills: ['React', 'Node.js', 'Express.js', 'MongoDB', 'TypeScript', 'LLM Integration'],
      preferredSkills: ['Python', 'Tailwind CSS', 'System Design'],
      postedAt: daysAgo(1),
      deadline: hoursFromNow(130),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 29,
      recruiterResponseRate: 87,
      avgResponseDays: 2,
      hiringManager: { name: 'Neha Sharma', title: 'Head of Applied AI', activeText: 'Active 30m ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Senior Full Stack Engineer (Cloud & Kubernetes)',
      company: 'BrowserStack',
      companyLogoBg: '#2563EB',
      companyLogoText: 'BS',
      companySize: '1,001-5,000 employees',
      industry: 'Developer Infrastructure',
      location: 'Mumbai / Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Senior',
      minYears: 4,
      maxYears: 8,
      salaryMin: 2800000,
      salaryMax: 4200000,
      salaryLabel: '₹28L – ₹42L / yr',
      description:
        'Lead reliability dashboards and cloud runner orchestration across React, Node.js, Docker, Kubernetes, and AWS.',
      responsibilities: [
        'Architect cross-region test execution telemetry dashboards',
        'Scale containerized worker orchestration across AWS and Kubernetes'
      ],
      requirements: [
        '4+ years with React, Node.js, AWS, Docker, and Kubernetes',
        'Strong background in distributed System Design and CI/CD'
      ],
      requiredSkills: ['React', 'Node.js', 'Docker', 'Kubernetes', 'AWS', 'System Design'],
      preferredSkills: ['TypeScript', 'Redis', 'Go'],
      postedAt: daysAgo(6),
      deadline: hoursFromNow(180),
      easyApply: false,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 94,
      recruiterResponseRate: 71,
      avgResponseDays: 4,
      hiringManager: { name: 'Tarun Desai', title: 'Director of Engineering', activeText: 'Active 4h ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Growth Full Stack Engineer',
      company: 'Groww',
      companyLogoBg: '#00D09C',
      companyLogoText: 'GW',
      companySize: '1,001-5,000 employees',
      industry: 'WealthTech',
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 1800000,
      salaryMax: 2600000,
      salaryLabel: '₹18L – ₹26L / yr',
      description:
        'Build high-trust investor onboarding, portfolio analytics, and web acquisition funnels using React, JavaScript, Node.js, and Tailwind CSS.',
      responsibilities: [
        'A/B test friction-free onboarding flows and real-time portfolio widgets',
        'Collaborate with growth PMs to improve funnel completion rates'
      ],
      requirements: [
        '2+ years building React, JavaScript, HTML5, CSS3, and Node.js web apps',
        'Strong focus on conversion UX and web performance'
      ],
      requiredSkills: ['React', 'JavaScript', 'Node.js', 'HTML5', 'CSS3', 'Tailwind CSS'],
      preferredSkills: ['Next.js', 'TypeScript', 'MongoDB'],
      postedAt: daysAgo(2),
      deadline: hoursFromNow(65),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 27,
      recruiterResponseRate: 84,
      avgResponseDays: 2,
      hiringManager: { name: 'Pooja Bhat', title: 'Growth Engineering Lead', activeText: 'Active 1h ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Platform Software Engineer (Java + Spring Boot)',
      company: 'PhonePe',
      companyLogoBg: '#5F259F',
      companyLogoText: 'PP',
      companySize: '5,001-10,000 employees',
      industry: 'FinTech',
      location: 'Bengaluru, India',
      workMode: 'Onsite',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 3,
      maxYears: 6,
      salaryMin: 2400000,
      salaryMax: 3400000,
      salaryLabel: '₹24L – ₹34L / yr',
      description:
        'Build core ledger and settlement microservices in Java, Spring Boot, MySQL, Kafka, and Kubernetes.',
      responsibilities: [
        'Design high-consistency financial settlement services',
        'Maintain multi-zone JVM microservices with strict SLAs'
      ],
      requirements: [
        '3+ years production experience with Java, Spring Boot, MySQL, and Microservices',
        'Experience with Kubernetes and distributed transactions'
      ],
      requiredSkills: ['Java', 'Spring Boot', 'MySQL', 'Microservices', 'Kubernetes', 'SQL'],
      preferredSkills: ['Redis', 'Docker', 'System Design'],
      postedAt: daysAgo(4),
      deadline: hoursFromNow(240),
      easyApply: false,
      verifiedHiring: true,
      activelyReviewing: false,
      applicantCount: 145,
      recruiterResponseRate: 58,
      avgResponseDays: 6,
      hiringManager: { name: 'Karan Malhotra', title: 'Staff Engineer', activeText: 'Active 1d ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Software Engineer — Design Systems & React',
      company: 'Figma India Partner Hub',
      companyLogoBg: '#A259FF',
      companyLogoText: 'FG',
      companySize: '201-500 employees',
      industry: 'Design Tools',
      location: 'Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 2000000,
      salaryMax: 2900000,
      salaryLabel: '₹20L – ₹29L / yr',
      description:
        'Craft accessible, keyboard-first UI component kits in React, TypeScript, Tailwind CSS, and Vite.',
      responsibilities: [
        'Own accessible component APIs, tokens, and visual regression testing',
        'Partner with UX designers to eliminate workflow clutter across enterprise apps'
      ],
      requirements: [
        'Expertise in React, TypeScript, Tailwind CSS, HTML5, CSS3, and Vite',
        'Passion for clean information architecture and UX craft'
      ],
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'HTML5', 'CSS3', 'Vite'],
      preferredSkills: ['Figma', 'UI/UX Design', 'Playwright'],
      postedAt: daysAgo(2),
      deadline: hoursFromNow(125),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 16,
      recruiterResponseRate: 91,
      avgResponseDays: 1,
      hiringManager: { name: 'Riya Kapoor', title: 'Design Engineering Lead', activeText: 'Active 12m ago' },
      applicationQuestions: STANDARD_QUESTIONS
    },
    {
      title: 'Python & FastAPI Backend Engineer',
      company: 'ScaleGrid Data',
      companyLogoBg: '#0EA5E9',
      companyLogoText: 'SG',
      companySize: '201-500 employees',
      industry: 'Data Infrastructure',
      location: 'Hyderabad / Remote',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      experienceLevel: 'Mid-Level',
      minYears: 2,
      maxYears: 5,
      salaryMin: 1700000,
      salaryMax: 2500000,
      salaryLabel: '₹17L – ₹25L / yr',
      description:
        'Build data ingestion APIs and analytics pipelines using Python, FastAPI, PostgreSQL, Docker, and AWS.',
      responsibilities: [
        'Implement async FastAPI endpoints and PostgreSQL data warehouses',
        'Containerize services with Docker and automate deployments'
      ],
      requirements: [
        '2+ years with Python, FastAPI or Django, PostgreSQL, SQL, and Docker'
      ],
      requiredSkills: ['Python', 'FastAPI', 'PostgreSQL', 'SQL', 'Docker', 'AWS'],
      preferredSkills: ['Redis', 'CI/CD', 'Machine Learning'],
      postedAt: daysAgo(5),
      deadline: hoursFromNow(190),
      easyApply: true,
      verifiedHiring: true,
      activelyReviewing: true,
      applicantCount: 52,
      recruiterResponseRate: 74,
      avgResponseDays: 3,
      hiringManager: { name: 'Nikhil Rao', title: 'Platform Lead', activeText: 'Active 6h ago' },
      applicationQuestions: STANDARD_QUESTIONS
    }
  ];

  const createdJobs = await Job.insertMany(jobsPayload);

  const jobByCompany = (name) => createdJobs.find((j) => j.company === name);
  const razorpayJob = jobByCompany('Razorpay');
  const linearFlowJob = jobByCompany('LinearFlow AI');
  const sarvamJob = jobByCompany('Sarvam Labs');
  const figmaJob = jobByCompany('Figma India Partner Hub');

  await Post.insertMany([
    {
      authorName: 'Siddharth Rao',
      authorTitle: 'Co-Founder & CTO',
      authorCompany: 'LinearFlow AI',
      authorInitials: 'SR',
      authorBg: '#4F46E5',
      content:
        'We are hiring a Product Engineer (React + Node + MongoDB) who cares deeply about removing UI clutter. Bonus: our hiring pipeline updates candidate status transparently after every screen. Closing applications in under 24 hours!',
      tags: ['#MERN', '#Hiring', '#ProductEngineering'],
      likes: 84,
      comments: [
        {
          author: 'Meera Iyer',
          text: 'Transparent application tracking should be the standard everywhere!',
          createdAt: hoursFromNow(-3)
        }
      ],
      relatedJobId: linearFlowJob._id
    },
    {
      authorName: 'Sneha Krishnan',
      authorTitle: 'Senior Software Engineer',
      authorCompany: 'Razorpay',
      authorInitials: 'SK',
      authorBg: '#072654',
      content:
        'Our Merchant Experiences team is actively reviewing MERN engineers who have optimized real-world React dashboards and Redis/MongoDB bottlenecks. Happy to refer strong matches in my network!',
      tags: ['#Razorpay', '#ReactJS', '#NodeJS', '#Referrals'],
      likes: 142,
      comments: [],
      relatedJobId: razorpayJob._id
    },
    {
      authorName: 'Riya Kapoor',
      authorTitle: 'Design Engineering Lead',
      authorCompany: 'Figma India Partner Hub',
      authorInitials: 'RK',
      authorBg: '#A259FF',
      content:
        'Why do job boards cram 12 widgets onto one noisy page? Separating discovery, active application tracking, saved roles, and AI fit evaluation cuts job-search cognitive load in half.',
      tags: ['#UXDesign', '#DesignSystems', '#CareerTech'],
      likes: 219,
      comments: [],
      relatedJobId: figmaJob._id
    },
    {
      authorName: 'Neha Sharma',
      authorTitle: 'Head of Applied AI',
      authorCompany: 'Sarvam Labs',
      authorInitials: 'NS',
      authorBg: '#0D9488',
      content:
        'We stopped screening solely by keyword count and now evaluate actual project impact + stack depth + team fit. Looking for full-stack builders excited about AI-assisted workflows.',
      tags: ['#AppliedAI', '#FullStack', '#Hiring'],
      likes: 67,
      comments: [],
      relatedJobId: sarvamJob._id
    }
  ]);

  return { seeded: true, jobsCount: createdJobs.length };
}

async function ensureSeeded() {
  return seedDatabase({ force: false });
}

module.exports = {
  seedDatabase,
  ensureSeeded
};
