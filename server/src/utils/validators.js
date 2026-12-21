import { z } from 'zod';
import { REPORT_CATEGORIES, REPORT_TYPES } from '../models/Report.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const reportSchema = z.object({
  itemName: z.string().trim().min(2).max(100),
  reportType: z.enum(REPORT_TYPES),
  category: z.enum(REPORT_CATEGORIES),
  description: z.string().trim().min(10).max(1500),
  color: z.string().trim().min(1).max(50),
  location: z.string().trim().min(1).max(120),
  date: z.coerce.date(),
  imageUrl: z.union([z.literal(''), z.string().url().max(2000)]).optional(),
});

export const claimSchema = z.object({
  verificationDescription: z.string().trim().min(20).max(1500),
});
