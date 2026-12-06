# UniMerch Capstone Video & Voice-Over Script (2.5 – 3 Minutes)

> **Recording Tip:** Open the app in your browser, start a screen recorder (OBS Studio, Loom, or Windows Snipping Tool `Win + Shift + R`), and speak clearly while walking through these 5 scenes. When uploading to **YouTube** (set visibility to **Public** or **Unlisted**—use **Public** since your assignment specifies *"public access"*) or **LinkedIn**, verify the link opens in an Incognito window without login.

---

### Scene 1: Introduction & Project Idea (0:00 – 0:30)
*(Screen: Home Page `/` showing the UniMerch hero banner and product grid)*

**Voice-Over:**
> "Hi everyone! Today I’m presenting **UniMerch**, my WebDev III capstone project—a fullstack e-commerce platform built for university apparel and study essentials using the **MERN stack**: MongoDB, Express, React, and Node.js with Tailwind CSS.
>
> The goal of UniMerch is to create a clean, trustworthy campus store with two standout features: a persistent **Wishlist toggle** for saving items, and **Verified Reviews**, where only customers with a **Delivered** order can leave a rating."

---

### Scene 2: Catalog, Search & Wishlist Toggle (0:30 – 1:05)
*(Screen: Filter by `Apparel` / `Tech`, type in Search, click **Demo Student** on `/login`, then click the heart icon on two product cards and open `/wishlist`)*

**Voice-Over:**
> "Let’s sign in using our Demo Student account. On the home page, users can filter products by category, search by keyword, and sort by price or top rating.
>
> Notice the heart icon on each product card—this is the **Wishlist / Saved Items toggle**. Clicking it saves or removes the item in MongoDB immediately via our `/api/wishlist/toggle` endpoint. Opening the **Saved** page shows all saved products, where students can click **Move to Cart** in one click."

---

### Scene 3: Cart, Promo Code & Checkout (1:05 – 1:40)
*(Screen: Open a product page, select a variant, add to cart, go to `/cart`, apply `STUDENT10`, fill shipping, and click **Place Order**)*

**Voice-Over:**
> "On a product detail page, users can choose a variant and quantity and add the item to their cart. Inside the Cart page, I implemented student promo codes like `STUDENT10` for 10% off.
>
> When the student places an order, the backend validates stock availability, decrements product inventory, calculates the discount server-side, and creates a new order starting in the `Pending` state."

---

### Scene 4: Verified Reviews Gate + Admin Fulfillment (1:40 – 2:30)
*(Screen: Open `Campus Commuter Backpack` product page while order is `Pending` to show the locked review box -> Switch/login as **Demo Admin** -> Open `/admin` -> Change that order's status from `Pending` to `Delivered` -> Log back in as Student and refresh the product page -> Submit a 5-star Verified Review)*

**Voice-Over:**
> "Now let’s look at **Verified Reviews**. Right now, the student has a `Pending` order for the Campus Commuter Backpack. Because it hasn’t been delivered yet, the review form is locked—and the backend also enforces this with a `403 Forbidden` check.
>
> Switching to the **Admin Dashboard**, an administrator can view store revenue, low-stock alerts, add products, and update order statuses. Let’s change that backpack order from `Pending` to `Delivered`.
>
> Back on the student account, refreshing the backpack page unlocks the Verified Review form. Submitting a 5-star review updates the product’s average rating in real time and displays a **Verified Buyer** badge."

---

### Scene 5: Tech Stack & Closing (2:30 – 2:50)
*(Screen: Quick glance at `/orders` or GitHub repo / live deployed URL)*

**Voice-Over:**
> "Behind the scenes, UniMerch uses JWT authentication, Mongoose compound unique indexes to prevent duplicate reviews or wishlist entries, and automated Node integration tests. Both the complete source code on GitHub and the live deployed link are included in my submission. Thanks for watching!"
