# LinkedIn Jobs Reimagined (MERN Stack)

A full-stack MERN recreation of LinkedIn focused on redesigning the **Jobs** experience to eliminate single-page clutter, make application tracking live and effortless, and power recommendations with an explainable **AI Shortlist & Placement Engine**.

## Key UX & Feature Improvements

1. **Decluttered Multi-Subpage Jobs Architecture (`/jobs/*`)**
   - **Discover Jobs (`/jobs`)**: Clean master-detail split view with targeted filters (`Work Mode`, `Level`, `1-Click Apply`, `Ending Soon`, `AI Match Sort`) and zero ad clutter.
   - **AI Recommended (`/jobs/ai-matches`)**: Dedicated shortlist & placement engine comparing job requirements, applicant competition, and hiring velocity against your **Resume** and **LinkedIn Experiences**.
   - **Applications Hub (`/jobs/applications`)**: Prominent command center split into:
     - **Starred & Ending Soon**: Urgent countdown cards with **1-Click Apply / Complete**.
     - **Incomplete Applications**: Saved partial drafts showing exact progress & missing fields with **1-Click Complete & Submit** (autofilled from profile + resume).
     - **Current Applied Jobs (Live Status)**: 6-stage pipeline (`Applied` → `ATS Screened` → `Recruiter View` → `Shortlisted` → `Interview` → `Offer`), expandable audit timeline, and real-time Server-Sent Events (SSE) updates.
   - **Saved & Starred (`/jobs/saved`)**: Bookmarked roles sorted by urgency.
   - **Resume & Experience (`/jobs/resume`)**: Upload `.pdf` / `.docx` / `.txt` resumes or edit resume text, skills, and LinkedIn Experiences live to recalculate AI match scores.
   - **Job Alerts & Prefs (`/jobs/alerts`)**: Dedicated preferences and 1-Click autofill profile settings.

2. **LinkedIn Social Context**
   - **Feed (`/feed`)** & **Network (`/network`)**: Hiring updates linked directly to jobs, plus 1st-degree connection referral signals that boost AI shortlist & placement scores.

## Tech Stack
- **Frontend**: HTML5, Tailwind CSS, JavaScript, React 18, React Router v6, Vite, Lucide Icons
- **Backend**: Node.js, Express.js, JWT Auth (`jsonwebtoken`, `bcryptjs`), `multer`, `pdf-parse`, `mammoth`, Server-Sent Events (SSE)
- **Database**: MongoDB with Mongoose ODM

## Getting Started

```bash
# 1. Install dependencies (already installed if built locally)
npm run install:all

# 2. Seed sample job listings and feed posts
npm run seed

# 3. Run both Express API (:5000) and React Vite client (:5173)
npm run dev
```

Create your account directly in the UI, sign in with email/password, or enable **Google Sign-In**:

### Enabling Google Sign-In
1. In Google Cloud Console (**APIs & Services → Credentials → Create OAuth Client ID → Web application**), add `http://localhost:5173` under **Authorized JavaScript origins**.
2. Paste your Client ID into `server/.env`:
   ```env
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```
3. (Optional) Also add it to `client/.env`:
   ```env
   VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```
   *(The React client also reads `GOOGLE_CLIENT_ID` automatically from `/api/auth/config` if only `server/.env` is set.)*
4. Restart the dev server (`npm run dev`).

## Deploying to Netlify
This repository is configured for single-site **Netlify** deployment (`client/dist` static frontend + `netlify/functions/api.js` Express serverless function via [netlify.toml](file:///e:/MERN/Full%20Stack/FSD_ETE/netlify.toml)):

1. **Create a Cloud MongoDB Database (MongoDB Atlas)** (free M0 cluster), allow network access (`0.0.0.0/0` for Netlify Functions), and copy your connection string (`mongodb+srv://...`).
2. **Push this project to GitHub** (`.gitignore` excludes `.env`, `node_modules`, and `dist`).
3. **Import the repo in Netlify** ([app.netlify.com](https://app.netlify.com)):
   - Netlify reads `netlify.toml` automatically (`npm install --prefix client && npm run build --prefix client`, publish directory `client/dist`, functions directory `netlify/functions`).
   - Under **Site configuration → Environment variables**, add:
     - `MONGODB_URI` = your MongoDB Atlas connection string
     - `JWT_SECRET` = a strong random secret string
     - `GOOGLE_CLIENT_ID` = your Google OAuth Web Client ID *(optional)*
4. **Deploy**, then add your live `https://<your-site>.netlify.app` URL under **Authorized JavaScript origins** in Google Cloud Console if using Google Sign-In.
