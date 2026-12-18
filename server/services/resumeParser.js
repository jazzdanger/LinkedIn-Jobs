const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Redux', 'HTML5', 'CSS3',
  'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'PostgreSQL',
  'MySQL', 'Redis', 'GraphQL', 'REST APIs', 'Python', 'Django', 'FastAPI',
  'Java', 'Spring Boot', 'Go', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure',
  'CI/CD', 'Git', 'Jest', 'Playwright', 'Cypress', 'System Design',
  'Microservices', 'WebSockets', 'Figma', 'UI/UX Design', 'Machine Learning',
  'LLM Integration', 'SQL', 'Linux', 'Agile', 'Scrum', 'Vite', 'Webpack'
];

const SKILL_ALIASES = {
  javascript: ['javascript', 'js', 'es6', 'ecmascript'],
  typescript: ['typescript', 'ts'],
  react: ['react', 'reactjs', 'react.js'],
  'next.js': ['next.js', 'nextjs', 'next'],
  redux: ['redux', 'redux toolkit', 'rtk'],
  html5: ['html5', 'html'],
  css3: ['css3', 'css'],
  'tailwind css': ['tailwind', 'tailwindcss', 'tailwind css'],
  'node.js': ['node.js', 'nodejs', 'node'],
  'express.js': ['express.js', 'expressjs', 'express'],
  mongodb: ['mongodb', 'mongo', 'nosql'],
  mongoose: ['mongoose'],
  postgresql: ['postgresql', 'postgres', 'psql'],
  mysql: ['mysql'],
  redis: ['redis'],
  graphql: ['graphql'],
  'rest apis': ['rest', 'rest api', 'rest apis', 'restful'],
  python: ['python'],
  django: ['django'],
  fastapi: ['fastapi'],
  java: ['java'],
  'spring boot': ['spring boot', 'springboot'],
  go: ['golang', 'go language'],
  docker: ['docker', 'containers'],
  kubernetes: ['kubernetes', 'k8s'],
  aws: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'],
  gcp: ['gcp', 'google cloud'],
  azure: ['azure'],
  'ci/cd': ['ci/cd', 'github actions', 'jenkins', 'gitlab ci'],
  git: ['git', 'github', 'gitlab'],
  jest: ['jest', 'vitest', 'unit testing'],
  playwright: ['playwright'],
  cypress: ['cypress'],
  'system design': ['system design', 'distributed systems', 'scalability'],
  microservices: ['microservices', 'micro-services'],
  websockets: ['websockets', 'socket.io', 'sse', 'real-time'],
  figma: ['figma'],
  'ui/ux design': ['ui/ux', 'ux design', 'user experience', 'design systems'],
  'machine learning': ['machine learning', 'ml', 'nlp', 'scikit-learn'],
  'llm integration': ['llm', 'openai', 'gemini', 'rag', 'langchain', 'ai integration'],
  sql: ['sql'],
  linux: ['linux'],
  agile: ['agile'],
  scrum: ['scrum'],
  vite: ['vite'],
  webpack: ['webpack']
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractSkillsFromText(text = '') {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  const found = [];

  for (const canonical of KNOWN_SKILLS) {
    const key = canonical.toLowerCase();
    const aliases = SKILL_ALIASES[key] || [key];
    const matched = aliases.some((alias) => {
      const pattern = new RegExp(`(^|[^a-z0-9+])${escapeRegex(alias)}([^a-z0-9+]|$)`, 'i');
      return pattern.test(lower);
    });
    if (matched) {
      found.push(canonical);
    }
  }
  return found;
}

function estimateYearsFromResumeText(text = '') {
  if (!text) return 0;
  const expMatch = text.match(/(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:experience|exp)/i);
  if (expMatch) {
    return Math.min(25, parseFloat(expMatch[1]));
  }
  const yearMatches = [...text.matchAll(/\b(20\d{2}|19\d{2})\b/g)].map((m) => parseInt(m[1], 10));
  if (yearMatches.length >= 2) {
    const minYear = Math.min(...yearMatches);
    const maxYear = Math.max(...yearMatches);
    const diff = maxYear - minYear;
    if (diff > 0 && diff <= 25) return diff;
  }
  return 0;
}

function extractHighlightsFromText(text = '') {
  if (!text) return [];
  const lines = text
    .split(/\r?\n|•|▪|◦/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 25 && l.length <= 240);

  const actionVerbs = /\b(built|led|designed|architected|improved|reduced|increased|scaled|launched|optimized|automated|developed|migrated|delivered|implemented)\b/i;
  const metrics = /(\d+%|\d+x|\$\d+|\d+\s*(?:ms|s|users|requests|rps|k|m))/i;

  const scored = lines
    .map((line) => {
      let score = 0;
      if (actionVerbs.test(line)) score += 2;
      if (metrics.test(line)) score += 3;
      return { line, score };
    })
    .filter((item) => item.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((item) => item.line);

  if (scored.length > 0) return scored;
  return lines.slice(0, 4);
}

async function extractTextFromFile(file) {
  if (!file || !file.buffer) return '';
  const name = (file.originalname || '').toLowerCase();

  try {
    if (name.endsWith('.pdf') || file.mimetype === 'application/pdf') {
      const parsed = await pdfParse(file.buffer);
      return parsed.text || '';
    }
    if (
      name.endsWith('.docx') ||
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return result.value || '';
    }
    return file.buffer.toString('utf8');
  } catch (err) {
    console.warn('Resume parse fallback to UTF-8:', err.message);
    return file.buffer.toString('utf8').replace(/[^\x20-\x7E\r\n]/g, ' ');
  }
}

function analyzeResumeText(rawText) {
  const clean = (rawText || '').trim();
  return {
    rawText: clean,
    parsedSkills: extractSkillsFromText(clean),
    parsedHighlights: extractHighlightsFromText(clean),
    yearsEstimate: estimateYearsFromResumeText(clean)
  };
}

module.exports = {
  extractTextFromFile,
  analyzeResumeText,
  extractSkillsFromText,
  SKILL_ALIASES
};
