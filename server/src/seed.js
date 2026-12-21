import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import Claim from './models/Claim.js';
import Report from './models/Report.js';
import User from './models/User.js';

dotenv.config({ path: process.env.ENV_FILE || '../.env' });

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function seed() {
  if (!process.env.DEMO_PASSWORD || process.env.DEMO_PASSWORD.length < 8) {
    throw new Error('Set DEMO_PASSWORD (at least 8 characters) in your local .env before seeding.');
  }
  await connectDatabase();
  const password = await bcrypt.hash(process.env.DEMO_PASSWORD, 12);
  const [alex, jordan] = await Promise.all([
    User.findOneAndUpdate(
      { email: 'alex@lostlink.demo' },
      { $set: { name: 'Alex Morgan', password } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ),
    User.findOneAndUpdate(
      { email: 'jordan@lostlink.demo' },
      { $set: { name: 'Jordan Lee', password } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ),
  ]);
  const demoUsers = [alex._id, jordan._id];
  const existing = await Report.find({ userId: { $in: demoUsers } }).select('_id');
  await Claim.deleteMany({ reportId: { $in: existing.map((report) => report._id) } });
  await Report.deleteMany({ userId: { $in: demoUsers } });

  const reports = [
    { userId: alex._id, itemName: 'Wireless Earbuds', reportType: 'lost', category: 'Electronics', description: 'Compact black wireless earbuds in a matte charging case with a tiny silver scratch on the lid.', color: 'Black', location: 'North Library, second floor', date: daysAgo(2) },
    { userId: jordan._id, itemName: 'Earbuds charging case', reportType: 'found', category: 'Electronics', description: 'Black wireless earbuds and a matte charging case, small silver scratch on its top.', color: 'Black', location: 'North Library second floor', date: daysAgo(1) },
    { userId: jordan._id, itemName: 'Laptop Charger', reportType: 'lost', category: 'Electronics', description: '65W USB-C laptop charger with a white label marked JM near the cable.', color: 'White', location: 'Engineering building, study lounge', date: daysAgo(4) },
    { userId: alex._id, itemName: 'USB-C Power Adapter', reportType: 'found', category: 'Electronics', description: 'White 65W USB-C power adapter with initials JM written on the cable label.', color: 'White', location: 'Engineering building study lounge', date: daysAgo(3) },
    { userId: alex._id, itemName: 'College ID Card', reportType: 'lost', category: 'Documents', description: 'Student ID in a clear sleeve with a blue campus lanyard attached.', color: 'Blue and clear', location: 'Student Union entrance', date: daysAgo(5) },
    { userId: jordan._id, itemName: 'Black Backpack', reportType: 'found', category: 'Bags', description: 'Black canvas backpack with a green enamel mountain pin on the front pocket.', color: 'Black', location: 'Campus gym lobby', date: daysAgo(1) },
    { userId: alex._id, itemName: 'Smartwatch', reportType: 'lost', category: 'Electronics', description: 'Round silver smartwatch with a dark green woven band and a small nick by the crown.', color: 'Silver and green', location: 'East athletic center', date: daysAgo(7) },
    { userId: jordan._id, itemName: 'Leather Wallet', reportType: 'lost', category: 'Accessories', description: 'Brown leather bifold wallet with a faded corner and a small brass snap.', color: 'Brown', location: 'West dining hall', date: daysAgo(3) },
    { userId: alex._id, itemName: 'Brown Wallet', reportType: 'found', category: 'Accessories', description: 'Brown leather bifold wallet found near the west dining hall, brass snap closure.', color: 'Brown', location: 'West dining hall', date: daysAgo(2) },
    { userId: jordan._id, itemName: 'Reusable Water Bottle', reportType: 'found', category: 'Other', description: 'Tall blue insulated water bottle with a white mountain decal and screw top.', color: 'Blue', location: 'Arts building room 204', date: daysAgo(1) },
  ];
  await Report.insertMany(reports);
  console.log(`Seeded ${reports.length} demo reports for ${alex.email} and ${jordan.email}.`);
}

seed()
  .catch((error) => {
    console.error('LostLink seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
