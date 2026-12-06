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


   - `VITE_API_URL`: `https://<your-render-service>.onrender.com/api`
4. Deploy — `client/vercel.json` handles React Router SPA rewrites automatically.
