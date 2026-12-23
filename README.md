# WorkNaija 🇳🇬 — V8 Professional

Big job platform for Nigeria — like LinkedIn + Jobberman for Naija.

## What is new in V8 (nothing old removed)
1. Professional folder structure (pages / components / context / services)
2. Strict registration: Supabase email OTP 6-digit code verification
3. Recruiter posts job -> Seeker sees it instantly (Supabase Realtime + shared JobsContext)
4. Settings all working: profile, password, notifications, email notifications via Supabase Edge Function / Resend

## Setup
1. npm install
2. Copy .env.example to .env and put your Supabase URL + ANON key (the 2 keys you already pasted)
3. In Supabase Dashboard > SQL Editor, run supabase/schema.sql
4. In Supabase Dashboard > Authentication > Providers > Email: enable Email + Confirm email OFF if you use OTP code flow, or keep ON — our VerifyEmail page handles both.
5. npm run dev

## Structure
See src/ — App.jsx is now only routing. All old V7 UI/logic lives in pages/ + components/ unchanged in behaviour.
