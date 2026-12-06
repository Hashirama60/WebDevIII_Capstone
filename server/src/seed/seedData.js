import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { WishlistItem } from '../models/WishlistItem.js';
import { Review } from '../models/Review.js';

export const SAMPLE_PRODUCTS = [
  {
    name: 'UniMerch Classic Crest Hoodie',
    description:
      'Heavyweight 400gsm fleece campus hoodie with contrast-lined hood, kangaroo pocket, and ribbed cuffs.',
    price: 1999,
    category: 'Apparel',
    stock: 24,
    variants: ['S - Navy', 'M - Navy', 'L - Navy', 'XL - Charcoal'],
    imageUrl: '/products/hoodie.jpg',
    ratingAvg: 5,
    ratingCount: 1,
  },
  {
    name: 'Varsity Zip Sweatshirt',
    description:
      'Relaxed-fit cotton-blend quarter-zip sweatshirt ideal for early morning lectures and library sessions.',
    price: 1699,
    category: 'Apparel',
    stock: 18,
    variants: ['S - Heather Gray', 'M - Heather Gray', 'L - Forest Green'],
    imageUrl: '/products/sweatshirt.jpg',
  },
  {
    name: 'Campus Everyday Tote Bag',
    description:
      '14oz organic canvas tote with reinforced navy straps, minimalist crest print, and water-resistant base.',
    price: 699,
    category: 'Accessories',
    stock: 35,
    variants: ['Natural Canvas', 'Midnight Black'],
    imageUrl: '/products/tote.jpg',
  },
  {
    name: 'Insulated Thermo Flask 750ml',
    description:
      'Double-wall stainless steel bottle keeping coffee hot for 12 hours or water cold for 24 hours.',
    price: 899,
    category: 'Accessories',
    stock: 4,
    variants: ['Crimson Red', 'Brushed Steel', 'Matte Navy'],
    imageUrl: '/products/flask.jpg',
  },
  {
    name: 'Dot-Grid Engineering Notebook',
    description:
      'Hardcover 192-page lay-flat notebook with 120gsm fountain-pen-friendly paper and ribbon bookmark.',
    price: 449,
    category: 'Stationery',
    stock: 50,
    variants: ['A5 - Obsidian', 'A5 - Cobalt'],
    imageUrl: '/products/notebook.jpg',
  },
  {
    name: 'Minimalist Study Desk Lamp',
    description:
      'USB-C rechargeable LED desk lamp with 3 color temperatures, stepless dimming, and foldable aluminum arm.',
    price: 1499,
    category: 'Tech',
    stock: 12,
    variants: ['Arctic White', 'Space Gray'],
    imageUrl: '/products/lamp.jpg',
  },
  {
    name: 'Campus Commuter Backpack',
    description:
      'Weatherproof 22L commuter backpack with padded 16-inch laptop compartment and ballistic nylon exterior.',
    price: 2499,
    category: 'Accessories',
    stock: 15,
    variants: ['Charcoal', 'Deep Olive'],
    imageUrl: '/products/backpack.jpg',
  },
  {
    name: 'Aluminum Laptop Riser Stand',
    description:
      'Ergonomic foldable aluminum stand for 11–17 inch laptops; improves posture during long coding sessions.',
    price: 1299,
    category: 'Tech',
    stock: 3,
    variants: ['Silver', 'Space Gray'],
    imageUrl: '/products/stand.jpg',
  },
];

export const seedDatabaseIfEmpty = async ({ force = false } = {}) => {
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0 && !force) {
    // Migrate legacy USD prices if an existing DB was seeded before the INR update
    const legacyHoodie = await Product.findOne({
      name: 'UniMerch Classic Crest Hoodie',
      price: { $lt: 100 },
    });
    if (legacyHoodie) {
      await Promise.all(
        SAMPLE_PRODUCTS.map((sample) =>
          Product.updateOne(
            { name: sample.name },
            { $set: { price: sample.price, imageUrl: sample.imageUrl } }
          )
        )
      );
    }
    return { seeded: false };
  }

  if (force) {
    await Promise.all([
      Review.deleteMany({}),
      WishlistItem.deleteMany({}),
      Order.deleteMany({}),
      Product.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const [studentPasswordHash, adminPasswordHash] = await Promise.all([
    bcrypt.hash('Student123!', 10),
    bcrypt.hash('Admin123!', 10),
  ]);

  const student = await User.findOneAndUpdate(
    { email: 'student@unimerch.edu' },
    {
      name: 'Alex Rivera',
      email: 'student@unimerch.edu',
      passwordHash: studentPasswordHash,
      role: 'USER',
    },
    { upsert: true, new: true }
  );

  const admin = await User.findOneAndUpdate(
    { email: 'admin@unimerch.edu' },
    {
      name: 'Campus Store Admin',
      email: 'admin@unimerch.edu',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
    { upsert: true, new: true }
  );

  const createdProducts = await Product.insertMany(SAMPLE_PRODUCTS);
  const hoodie = createdProducts[0];
  const tote = createdProducts[2];
  const backpack = createdProducts[6];
  const notebook = createdProducts[4];

  // Seed one Delivered order (unlocks Verified Review for hoodie & tote)
  // and one Pending order (keeps Verified Review locked for backpack until Admin marks it Delivered)
  await Order.create([
    {
      user: student._id,
      items: [
        {
          product: hoodie._id,
          name: hoodie.name,
          variant: 'M - Navy',
          quantity: 1,
          unitPrice: hoodie.price,
          imageUrl: hoodie.imageUrl,
        },
        {
          product: tote._id,
          name: tote.name,
          variant: 'Natural Canvas',
          quantity: 1,
          unitPrice: tote.price,
          imageUrl: tote.imageUrl,
        },
      ],
      shippingAddress: {
        fullName: 'Alex Rivera',
        campusOrStreet: 'North Hall, Room 312',
        city: 'University Park',
        postalCode: '16802',
      },
      promoCode: 'STUDENT10',
      discountAmount: 269.8,
      totalAmount: 2428.2,
      status: 'Delivered',
    },
    {
      user: student._id,
      items: [
        {
          product: backpack._id,
          name: backpack.name,
          variant: 'Charcoal',
          quantity: 1,
          unitPrice: backpack.price,
          imageUrl: backpack.imageUrl,
        },
      ],
      shippingAddress: {
        fullName: 'Alex Rivera',
        campusOrStreet: 'North Hall, Room 312',
        city: 'University Park',
        postalCode: '16802',
      },
      promoCode: '',
      discountAmount: 0,
      totalAmount: 2499,
      status: 'Pending',
    },
  ]);

  // Seed one verified review on the delivered hoodie and one wishlist item
  await Review.create({
    user: student._id,
    product: hoodie._id,
    rating: 5,
    comment: 'Super thick fleece and clean stitching. Survived three washes with zero shrinkage!',
    verifiedPurchase: true,
  });

  await WishlistItem.create({
    user: student._id,
    product: notebook._id,
  });

  return {
    seeded: true,
    studentEmail: student.email,
    adminEmail: admin.email,
    productCount: createdProducts.length,
  };
};
