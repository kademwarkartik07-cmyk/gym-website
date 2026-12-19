# Aurum Fitness Studio: gym website with admin panel

A premium, minimal (gold on black) website for a gym. Visitors see the plans, gallery, reviews and a BMI calculator, and can send enquiries. The owner signs in at `/admin` to manage everything. All content is dummy data you can change.

## Features
- Public site: hero, about and facilities, classes, trainers, membership plans (from the database), gallery with lightbox, testimonials slider, BMI calculator, enquiry form, Google Maps embed, floating WhatsApp button
- Enquiry form: client and server validation, honeypot field, rate limit (5 per 10 minutes per IP)
- Admin panel (`/admin`, JWT login): dashboard counts, search/filter/paginate enquiries, mark contacted, delete, add/edit/delete plans, upload or link gallery photos, manage testimonials
- Accessible (labels, focus styles, keyboard lightbox, reduced-motion support), responsive, SEO tags

## Tech stack
React 18 (Vite), Tailwind CSS, FastAPI, SQLAlchemy, SQLite, JWT (PyJWT), bcrypt

## Folder structure
```
backend/   main.py, requirements.txt, .env.example, render.yaml
frontend/  src/Home.jsx, src/Admin.jsx, src/config.js (gym details), src/api.js
```

## Run locally
Backend (terminal 1):
```
cd backend
python -m venv venv
venv\Scripts\activate          # Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API docs: http://localhost:8000/docs

Frontend (terminal 2):
```
cd frontend
npm install
npm run dev
```
Site: http://localhost:5173  Admin: http://localhost:5173/admin (default login `admin` / `admin123`, change it in `backend/.env`)

## Make it the real gym's site
1. Edit `frontend/src/config.js` (name, address, phone, WhatsApp number, hours, trainers, services).
2. Change plans, photos and testimonials from the admin panel.
3. Replace the title and description in `frontend/index.html`.

## Deploy (free tiers)
**Backend on Render**
1. Push this repo to GitHub. In Render choose New > Blueprint (uses `backend/render.yaml`) or New > Web Service with root `backend`, build `pip install -r requirements.txt`, start `uvicorn main:app --host 0.0.0.0 --port $PORT`.
2. Set environment variables: `SECRET_KEY` (long random string), `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `CORS_ORIGINS` (your frontend URL, for example `https://your-gym.vercel.app`).
3. **Important:** Render's free disk is wiped on every deploy and restart, so SQLite data and uploaded photos disappear. Fix: create a free Postgres database (Neon or Supabase), set `DATABASE_URL` to its connection string and add `psycopg2-binary` to `requirements.txt`. For the gallery, paste image links (or use Cloudinary) instead of uploading files.

**Frontend on Vercel or Netlify**
1. Import the repo, set root directory `frontend`, build command `npm run build`, output `dist`.
2. Add env variable `VITE_API_URL` = your Render backend URL (no trailing slash).
3. Redeploy. `vercel.json` and `public/_redirects` already make `/admin` work.

## Screenshots
Add screenshots here (home, plans, admin enquiries).
