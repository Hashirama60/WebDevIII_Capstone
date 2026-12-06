# UniMerch: Campus Apparel & Essentials E-Commerce Platform
**WebDev III Capstone Project Documentation**

---

## 1. Project Idea & Story
College students frequently buy university hoodies, notebooks, water bottles, and desk tech from scattered campus bookstores or generic marketplaces that mix unverified reviews with unreliable inventory. **UniMerch** was designed to solve this by creating a clean, student-first online store tailored for campus merchandise and study essentials.

The guiding principle behind UniMerch was **trust and simplicity**:
1. **No fake reviews:** Every product review is gated on the backend so only a student whose order reached the `Delivered` state can publish a rating.
2. **Frictionless browsing:** Students can save items they are considering with a single **Wishlist / Saved Items toggle** and move them straight into their cart when ready.
3. **Full operational visibility:** Store administrators have a dedicated dashboard to track revenue, monitor low-stock items, add products, and advance orders through fulfillment stages (`Pending` → `Processing` → `Shipped` → `Delivered`).

---

## 2. Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite, React Router v7 | Single-page application with client-side routing |
| **Styling & Icons** | Tailwind CSS v4, Lucide React | Responsive utility-first UI and crisp vector icons |
| **Backend** | Node.js, Express.js | RESTful API server, validation, and role-based access control |
| **Database** | MongoDB, Mongoose ODM | Document storage with schema validation and compound unique indexes |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs | Stateless auth and hashed passwords (`USER` vs `ADMIN` roles) |
| **Testing** | Node.js Test Runner, `mongodb-memory-server` | End-to-end integration tests with isolated in-memory database |
| **Deployment** | Vercel (Client), Render (API), MongoDB Atlas | Cloud hosting with SPA rewrites and environment-configured CORS |

---

## 3. Development Process

1. **Architecture & Schema Design:** Mapped out 5 Mongoose models (`User`, `Product`, `Order`, `Review`, `WishlistItem`) and enforced compound unique indexes on `(user, product)` for both `Review` and `WishlistItem`.
2. **Backend API & Security:** Implemented JWT middleware (`requireAuth`, `optionalAuth`, `requireAdmin`), inventory stock checks during checkout, promo code calculations (`STUDENT10`, `CAMPUS20`), and the Verified Review eligibility check.
3. **Seeding & Local DX:** Built an idempotent seed script (`seedDatabaseIfEmpty`) with demo Student and Admin accounts, 8 campus products, and pre-existing `Delivered` and `Pending` orders so evaluation and demos work out of the box.
4. **Frontend Implementation:** Created Context providers (`AuthContext`, `CartContext`, `WishlistContext`) and responsive pages (`HomePage`, `ProductDetailPage`, `WishlistPage`, `CartPage`, `OrdersPage`, `LoginPage`, `AdminDashboardPage`).
5. **Automated Verification:** Wrote an integration test suite verifying auth, wishlist toggling, stock decrement on checkout, and the exact `403` → `201` → `409` lifecycle for Verified Reviews.

---

## 4. Key Features

- **Catalog Filtering & Search:** Filter by category (`Apparel`, `Accessories`, `Stationery`, `Tech`), search by keyword, and sort by price, newest, or rating.
- **Wishlist / Saved Items Toggle:** Optimistic heart toggle (`POST /api/wishlist/toggle`) synchronized with MongoDB and a `/wishlist` page featuring one-click **Move to Cart**.
- **Verified Buyer Reviews:** `POST /api/products/:id/reviews` queries `orders` for `{ user, status: 'Delivered', 'items.product': productId }`. Non-buyers and pending orders receive `403 Forbidden`; eligible buyers see the review form and earn a **Verified Buyer** badge.
- **Cart & Promo Checkout:** Variant selection, quantity steppers, promo codes (`STUDENT10`, `CAMPUS20` on ₹1,500+), and automatic inventory decrement upon checkout.
- **Admin Dashboard:** Live revenue/order metrics, low-stock warnings (`stock <= 5`), product creation/deletion, and an order status selector that immediately unlocks verified reviews when changed to `Delivered`.

---

## 5. Difficulties Faced During Development & Solutions

1. **Preventing Duplicate Wishlist & Review Records Under Rapid Clicks**
   - *Difficulty:* Rapid double-clicks on the Wishlist heart toggle or review submit button could create duplicate database records before the UI updated.
   - *Solution:* Added MongoDB compound unique indexes (`{ user: 1, product: 1 }, { unique: true }`) on both `WishlistItem` and `Review`, handled `11000` duplicate-key errors gracefully (`409 Conflict` for reviews), and paired them with optimistic state synchronization in `WishlistContext`.

2. **Keeping Product Ratings Accurate Without Expensive Queries**
   - *Difficulty:* Calculating average star ratings across all products on every catalog request slows down listing pages as reviews grow.
   - *Solution:* Stored `ratingAvg` and `ratingCount` directly on the `Product` document and updated them via a MongoDB aggregation pipeline (`$match` + `$group`) whenever a new verified review is posted.

3. **Synchronizing Client-Side Routing & Cross-Origin Deployment (Vercel + Render)**
   - *Difficulty:* Refreshing nested routes like `/products/:id` or `/admin` on a static host returns a `404`, and separate frontend/backend origins trigger CORS blocks.
   - *Solution:* Added `client/vercel.json` with SPA fallback rewrites to `/index.html` and configured Express CORS dynamically via `CLIENT_URL` in `server/src/app.js`.

4. **Demonstrating Local & Cloud Environments Without Heavy Setup**
   - *Difficulty:* Requiring every reviewer or teammate to install a local MongoDB service slows down testing.
   - *Solution:* Added `--memory` mode (`mongodb-memory-server`) plus automatic idempotent seeding when the database is empty, allowing both one-command local previews and zero-setup automated tests.
