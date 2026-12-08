# IssueFlow — Mini Issue Tracker

A full-stack **Mini Issue Tracker** built with **Next.js 14 (App Router)**, **MongoDB & Mongoose**, **JWT Authentication (HTTP-only cookies)**, and **Tailwind CSS**.

## Features
- **Secure Authentication**: User registration & login with `bcryptjs` password hashing and stateless JWT tokens stored in `HttpOnly` cookies (`jose` for Edge-compatible middleware).
- **Route & API Protection**: Next.js `middleware.ts` protects `/dashboard` and `/api/issues/*` against unauthenticated access.
- **Strict User Ownership**: Every issue is bound to `userId`. All `GET`, `PATCH`, and `DELETE` queries enforce `{ _id, userId }` atomically so users can never view, edit, or delete another user's issues.
- **Full Issue CRUD**: Create, read, update (full modal edit + quick status dropdown), and delete issues with confirmation modal.
- **Real-Time Search & Filtering**: Search issues by title (regex-escaped) and filter by Status (`Open`, `In Progress`, `Resolved`) and Priority (`Low`, `Medium`, `High`).

## Quick Local Setup (2 Minutes)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Add your MongoDB connection string (`MONGODB_URI`) and a secret key (`JWT_SECRET`).
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Fast Deployment (Vercel)
1. Push this folder to a GitHub repository.
2. Import the repository into [Vercel](https://vercel.com).
3. Add `MONGODB_URI`, `JWT_SECRET`, and `NODE_ENV=production` in Vercel Environment Variables.
4. Click **Deploy**.
