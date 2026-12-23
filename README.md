# WorkNaija NG

Nigeria's professional job platform connecting job seekers and employers.

## Live Demo

https://worknaija-v8-professional.vercel.app

## Features

- Strict registration with Supabase email OTP 8-digit code verification
- Recruiter posts a job and seekers see it instantly with Supabase Realtime
- Shared JobsContext for live job updates across the app
- Email notifications via Supabase Edge Function and Resend
- Working settings for profile, password, and notifications
- Professional folder structure: pages, components, context, and services

## Tech Stack

- React
- Vite
- Supabase Auth, Database, Realtime, and Edge Functions
- Resend for email notifications
- Vercel for deployment

## Setup

1. Run `npm install`
2. Copy `.env.example` to `.env` and add your Supabase URL and anon key
3. Run `supabase/schema.sql` in the Supabase SQL Editor
4. Run `npm run dev`

## Author

Built by Badmus Ismail
