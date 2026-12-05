# LearnSphere Frontend

Independent React 18 + Vite application for LearnSphere. It contains no backend source code or backend dependencies.

## Local development

```powershell
npm install
npm run dev
```

By default, the browser requests `/api` and Vite proxies it to `http://localhost:5000`. Override the API base with `VITE_API_URL` in a local `.env` file when needed.

```powershell
Copy-Item .env.example .env
```

The login card supports student signup and invite-protected administrator signup. The backend API and MongoDB must be running. Student registrations use `/api/auth/register`; administrator registrations use `/api/auth/register-admin` and require the backend-only `ADMIN_SIGNUP_INVITE_CODE`. Student passwords must be at least 12 characters. Never put the administrator invite code in frontend source or Vite environment variables.

For Vercel, set `VITE_API_URL` to the Render API origin with the API prefix, for example `https://your-api.onrender.com/api`.

## Build and deploy

```powershell
npm run build
```

Vercel settings: Framework **Vite**, install command `npm install`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL` in the Vercel project environment. Vite reads the value at build time.
