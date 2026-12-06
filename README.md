# UniMerch — Fullstack MERN Capstone Project

A fullstack campus apparel and essentials e-commerce web application built with **MongoDB, Express, React, and Node.js (MERN)**.

## Core Features
- **Product Catalog:** Category filtering (`Apparel`, `Accessories`, `Stationery`, `Tech`), search, sorting, and variant selection.
- **Wishlist / Saved Items Toggle:** One-click heart toggle on product cards and detail pages backed by MongoDB (`WishlistItem` collection), plus a dedicated `/wishlist` page with **Move to Cart**.
- **Verified Buyer Reviews:** Customers can only submit a review if they have a **Delivered** order containing that product (enforced on the backend with `403 Forbidden` otherwise and `409 Conflict` for duplicate reviews).
- **Cart & Promo Checkout:** Persistent shopping cart, promo code support (`STUDENT10` for 10% off, `CAMPUS20` for 20% off ₹1,500+), stock validation, and simulated test-mode checkout.
- **Order Tracking & Admin Dashboard:** 4-stage order tracking (`Pending` → `Processing` → `Shipped` → `Delivered`), revenue/low-stock metrics, product CRUD, and order status updates.

---

## Quick Local Setup

### 1. Start the Backend API
```bash
cd server
npm install
# Run immediately with built-in in-memory MongoDB + auto-seeded demo data:
npm run dev:memory
```
*(Or copy `server/.env.example` to `server/.env`, set your `MONGO_URI`, and run `npm run dev`.)*

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

### Demo Accounts (Auto-Seeded)
- **Student Account:** `student@unimerch.edu` / `Student123!` (has 1 `Delivered` order and 1 `Pending` order so you can immediately demonstrate Verified Reviews!)
- **Admin Account:** `admin@unimerch.edu` / `Admin123!`

---

## Running Automated Integration Tests
```bash
cd server
npm test
```

---

## Deploying to Get Your Live Links

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: UniMerch MERN capstone project"
git branch -M main
git remote add origin https://github.com/<your-username>/unimerch-capstone.git
git push -u origin main
```

### Step 2: Create Free MongoDB Atlas Cluster
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add a database user and allow network access (`0.0.0.0/0` for Render).
3. Copy your `MONGO_URI` connection string.

### Step 3: Deploy Backend on Render
1. Go to [Render](https://render.com) → **New +** → **Blueprint** (or **Web Service**) and connect your GitHub repo.
2. Root directory: `server` · Build: `npm install` · Start: `npm start`.
3. Set environment variables:
   - `MONGO_URI`: your Atlas connection string
   - `JWT_SECRET`: any long random string
   - `CLIENT_URL`: your Vercel URL (e.g., `https://unimerch-capstone.vercel.app`)

### Step 4: Deploy Frontend on Vercel
1. Go to [Vercel](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Set **Root Directory** to `client`.
3. Add environment variable:
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com/api`
4. Deploy — `client/vercel.json` handles React Router SPA rewrites automatically.
