<div align="center">

# 🥋 CodeDojo

**A full-stack coding practice platform just like leetcode: solve problems, run your code against real test cases, watch video solutions and get hints from an AI assistant.**

### [🚀 Live demo → codedojo-liart.vercel.app](https://codedojo-liart.vercel.app)

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

<img src="docs/screenshots/editor-run.jpg" alt="CodeDojo problem page with the code editor and an Accepted run" width="900" />

</div>

> **Note:** the backend runs on Render's free plan. If nobody has used the site for a while, the first request can take up to a minute while the server wakes up.

---

## ✨ Features

### For learners
- **Problem bank** with difficulty and topic tags, plus filters for status, difficulty and tag that search the *whole* bank, with pagination.
- **In-browser code editor** (Monaco, the editor behind VS Code) with **C++, Java and JavaScript**.
- **Run** your code against the example cases, or **Submit** it against hidden test cases. Code is executed by **Judge0**, and verdicts are reported clearly: Accepted, Wrong Answer, Time Limit Exceeded, Compilation Error and Runtime Error, with runtime and memory.
- **Progress tracking**: solved count by difficulty, a progress ring, and a list of recently solved problems.
- **Submission history** for every problem, with the code of each attempt.
- **Video editorials**: a YouTube or uploaded video solution embedded in each problem.
- **AI assistant** (Google Gemini) that knows the current problem and gives hints, approaches, debugging help and complexity analysis without just handing over the answer.

### For admins
- Create, update and delete problems, including visible/hidden test cases, starter code and reference solutions in every language.
- Attach a video solution to any problem, either by **pasting a YouTube link** (validated, with a live preview) or by **uploading a recording** to Cloudinary.
- Dashboard with problem counts by difficulty.

### Under the hood
- **JWT auth in httpOnly cookies**, with logout tokens blocklisted in **Redis**.
- **Rate limiting** on code execution (Redis): a short cooldown between runs and a per-minute cap.
- **Role-based access**: admin-only routes are protected on both the API and the frontend.
- Graceful degradation: the app keeps working if Redis is briefly unavailable, and the AI assistant falls back across several Gemini models if one is overloaded.
- A **keep-alive ping** every 10 minutes stops the free Render instance from sleeping.

---

## 📸 Screenshots

| Problem list & progress | Run results |
|:---:|:---:|
| <img src="docs/screenshots/problems.jpg" alt="Problem list with filters and progress card" /> | <img src="docs/screenshots/editor-run.jpg" alt="Editor with an Accepted run result" /> |
| **Video editorial** | **AI assistant** |
| <img src="docs/screenshots/editorial-video.jpg" alt="Embedded YouTube video solution" /> | <img src="docs/screenshots/ai-assistant.jpg" alt="AI assistant explaining time complexity" /> |
| **Submission history** | **Login** |
| <img src="docs/screenshots/submissions.jpg" alt="Submission history table" /> | <img src="docs/screenshots/login.jpg" alt="Login page" /> |
| **Admin panel** | **Add a video solution** |
| <img src="docs/screenshots/admin-panel.jpg" alt="Admin dashboard" /> | <img src="docs/screenshots/admin-video.jpg" alt="Adding a YouTube video solution" /> |

---

## 🛠 Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS 4 + daisyUI 5, Redux Toolkit, React Router, React Hook Form + Zod, Monaco Editor, Lucide icons |
| **Backend** | Node.js, Express 5, Mongoose, JWT, bcrypt, validator |
| **Data** | MongoDB Atlas, Redis (token blocklist and rate limiting) |
| **Services** | Judge0 (code execution, via RapidAPI), Google Gemini (AI assistant), Cloudinary (video uploads), YouTube embeds |
| **Hosting** | Vercel (frontend), Render (backend) |

---

## 🏗 Architecture

```
Browser ──► Vercel (React app)
              │  /api/*  (rewrite, same origin, so cookies stay first-party)
              ▼
          Render (Express API) ──► MongoDB Atlas   problems, users, submissions, videos
                │            ├──► Redis           token blocklist, rate limits
                │            ├──► Judge0          compiles and runs submitted code
                │            ├──► Gemini          AI assistant replies
                │            └──► Cloudinary      uploaded video solutions
                └── pings its own /health every 10 min to stay awake
```

---

## 🚀 Running it locally

**Prerequisites:** Node.js 20+, a MongoDB database (Atlas free tier is fine), and a Redis instance. The other services are optional; without them only that feature stops working:
- a Judge0 key from RapidAPI (running code)
- a Gemini API key (AI assistant)
- a Cloudinary account (video uploads)

```bash
git clone https://github.com/PranjalRajJha/leetcode-fullstack-project.git
cd leetcode-fullstack-project
```

**Backend**

```bash
cd backend
npm install
cp .env.example .env     # then fill in your own values
npm run dev              # http://localhost:3000
```

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev              # http://localhost:5173
```

To make yourself an admin, register normally, then set your user's `role` to `"admin"` in the `users` collection.

### Environment variables (`backend/.env`)

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `3000`) |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
| `DB_CONNECTION_STR` | MongoDB connection string |
| `JWT_SECRET_KEY` | Secret used to sign login tokens |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASS` | Redis connection |
| `JUDGE0_API_KEY` | RapidAPI key for Judge0 |
| `GEMINI_API_KEY` | Google AI Studio key |
| `GEMINI_MODELS` | *(optional)* comma-separated fallback list of Gemini models |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY` | Cloudinary credentials |
| `DNS_SERVERS` | *(optional, local only)* e.g. `8.8.8.8,1.1.1.1` if your network can't resolve `mongodb+srv` addresses |

---

## ☁️ Deployment

- **Backend → Render.** `render.yaml` defines the service (root `backend`, health check `/health`). Create it as a Blueprint and enter the environment variables above. Render provides `RENDER_EXTERNAL_URL`, which the keep-alive ping uses automatically.
- **Frontend → Vercel.** Import the repo with root directory `frontend`. `frontend/vercel.json` forwards `/api/*` to the Render service and serves the single-page app for every other route. Point its destination at your own Render URL.

Every push to `main` redeploys both.

---

## 📡 API overview

| Area | Endpoints |
|---|---|
| Auth `/user` | `POST /register`, `POST /login`, `POST /logout`, `GET /checkUser`, `DELETE /delete`, `POST /admin/register` |
| Problems `/problem` | `GET /problem?page&limit&difficulty&tag&status`, `GET /problemById/:id`, `GET /solvedProblems`, `GET /submittedProblem/:id`, `POST /create`, `PUT /update/:id`, `DELETE /delete/:id` |
| Code `/submission` | `POST /run/:id`, `POST /submit/:id` |
| AI `/chatBot` | `POST /chat` |
| Videos `/video` | `GET /create/:problemId` (upload signature), `POST /save`, `POST /youtube`, `DELETE /delete/:problemId` |
| Health | `GET /health` |

---

## 📁 Project structure

```
├── backend/
│   └── src/
│       ├── config/        # MongoDB and Redis connections
│       ├── controllers/   # auth, problems, submissions, AI chat, videos
│       ├── middleware/    # user/admin auth, rate limiter
│       ├── models/        # User, Problem, Submission, SolutionVideo
│       ├── routes/
│       └── utils/         # Judge0 client, cookie options, keep-alive
├── frontend/
│   └── src/
│       ├── pages/         # Home, Problem, Login, Signup, Admin
│       ├── components/    # Navbar, editor panels, Chatbot, admin tools
│       ├── stores/        # Redux store (auth state in authSlice.js)
│       ├── config/        # site name
│       └── utils/         # API client, YouTube helpers
├── docs/screenshots/
└── render.yaml
```

---

<div align="center">

Made with ❤️ by **[Pranjal](https://github.com/PranjalRajJha)**

</div>
