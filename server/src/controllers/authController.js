import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

export async function register(req, res) {
  const name = req.validated.name;
  const email = req.validated.email.toLowerCase();
  const exists = await User.exists({ email });
  if (exists) return res.status(409).json({ message: 'An account with this email already exists.' });
  const password = await bcrypt.hash(req.validated.password, 12);
  const user = await User.create({ name, email, password });
  return res.status(201).json({ user: publicUser(user), token: createToken(user) });
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.validated.email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(req.validated.password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  return res.json({ user: publicUser(user), token: createToken(user) });
}

export async function getProfile(req, res) {
  return res.json({ user: publicUser(req.user) });
}

export async function updateProfile(req, res) {
  const name = req.validated.name;
  req.user.name = name;
  await req.user.save();
  return res.json({ user: publicUser(req.user) });
}
