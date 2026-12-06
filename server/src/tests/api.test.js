import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { createApp } from '../app.js';
import { seedDatabaseIfEmpty } from '../seed/seedData.js';
import { Product } from '../models/Product.js';

let server;
let baseUrl;

const api = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  return { status: response.status, data };
};

before(async () => {
  await connectDatabase({ useMemory: true });
  await seedDatabaseIfEmpty({ force: true });
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test('Auth, Wishlist toggle, Checkout, and Verified Reviews flow', async () => {
  // 1. Register a fresh student user
  const reg = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Maya Chen', email: 'maya@campus.edu', password: 'Password123!' },
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.role, 'USER');
  const studentToken = reg.data.token;

  // 2. Fetch catalog and verify products exist
  const catalog = await api('/products', { token: studentToken });
  assert.equal(catalog.status, 200);
  assert.ok(catalog.data.products.length >= 8);
  const targetProduct = catalog.data.products.find((p) => p.name.includes('Lamp'));
  assert.ok(targetProduct);

  // 3. Wishlist toggle: add -> verify saved -> toggle again -> verify removed
  const toggleOn = await api('/wishlist/toggle', {
    method: 'POST',
    token: studentToken,
    body: { productId: targetProduct._id },
  });
  assert.equal(toggleOn.status, 200);
  assert.equal(toggleOn.data.saved, true);

  const wishlistAfterAdd = await api('/wishlist', { token: studentToken });
  assert.equal(wishlistAfterAdd.data.items.length, 1);
  assert.equal(wishlistAfterAdd.data.items[0]._id, targetProduct._id);

  const toggleOff = await api('/wishlist/toggle', {
    method: 'POST',
    token: studentToken,
    body: { productId: targetProduct._id },
  });
  assert.equal(toggleOff.data.saved, false);

  // 4. Attempt review BEFORE ordering -> must fail with 403
  const blockedReviewBeforeOrder = await api(`/products/${targetProduct._id}/reviews`, {
    method: 'POST',
    token: studentToken,
    body: { rating: 5, comment: 'Trying to review without buying!' },
  });
  assert.equal(blockedReviewBeforeOrder.status, 403);

  // 5. Place order with STUDENT10 promo code
  const orderRes = await api('/orders', {
    method: 'POST',
    token: studentToken,
    body: {
      items: [{ productId: targetProduct._id, quantity: 1, variant: 'Arctic White' }],
      shippingAddress: {
        fullName: 'Maya Chen',
        campusOrStreet: 'West Dorm 204',
        city: 'University Park',
        postalCode: '16802',
      },
      promoCode: 'STUDENT10',
    },
  });
  assert.equal(orderRes.status, 201);
  assert.equal(orderRes.data.order.status, 'Pending');
  assert.ok(orderRes.data.order.discountAmount > 0);
  const orderId = orderRes.data.order._id;

  // Verify stock decremented
  const updatedProduct = await Product.findById(targetProduct._id);
  assert.equal(updatedProduct.stock, targetProduct.stock - 1);

  // 6. Attempt review while order is Pending -> must still fail with 403
  const blockedReviewPending = await api(`/products/${targetProduct._id}/reviews`, {
    method: 'POST',
    token: studentToken,
    body: { rating: 4, comment: 'Still pending delivery' },
  });
  assert.equal(blockedReviewPending.status, 403);

  // 7. Login as Admin and mark order Delivered
  const adminLogin = await api('/auth/login', {
    method: 'POST',
    body: { email: 'admin@unimerch.edu', password: 'Admin123!' },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  const statusUpdate = await api(`/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { status: 'Delivered' },
  });
  assert.equal(statusUpdate.status, 200);
  assert.equal(statusUpdate.data.order.status, 'Delivered');

  // 8. Check eligibility & submit Verified Review -> succeeds!
  const detailAfterDelivery = await api(`/products/${targetProduct._id}`, {
    token: studentToken,
  });
  assert.equal(detailAfterDelivery.data.reviewEligibility.canReview, true);

  const reviewSuccess = await api(`/products/${targetProduct._id}/reviews`, {
    method: 'POST',
    token: studentToken,
    body: { rating: 5, comment: 'Great desk lamp, arrived quickly!' },
  });
  assert.equal(reviewSuccess.status, 201);
  assert.equal(reviewSuccess.data.review.verifiedPurchase, true);
  assert.equal(reviewSuccess.data.ratingSummary.ratingAvg, 5);

  // 9. Duplicate review by same user -> 409 Conflict
  const duplicateReview = await api(`/products/${targetProduct._id}/reviews`, {
    method: 'POST',
    token: studentToken,
    body: { rating: 4, comment: 'Second review attempt' },
  });
  assert.equal(duplicateReview.status, 409);
});
