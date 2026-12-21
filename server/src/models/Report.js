import mongoose from 'mongoose';

export const REPORT_CATEGORIES = ['Electronics', 'Accessories', 'Bags', 'Documents', 'Clothing', 'Keys', 'Other'];
export const REPORT_TYPES = ['lost', 'found'];
export const REPORT_STATUSES = ['open', 'claimed', 'resolved'];

const reportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  itemName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  reportType: { type: String, required: true, enum: REPORT_TYPES, index: true },
  category: { type: String, required: true, enum: REPORT_CATEGORIES, index: true },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1500 },
  color: { type: String, required: true, trim: true, maxlength: 50 },
  location: { type: String, required: true, trim: true, maxlength: 120, index: true },
  date: { type: Date, required: true, index: true },
  imageUrl: { type: String, trim: true, maxlength: 2000, default: '' },
  status: { type: String, enum: REPORT_STATUSES, default: 'open', index: true },
}, { timestamps: true });

reportSchema.index({ itemName: 'text', description: 'text', location: 'text' });

export default mongoose.model('Report', reportSchema);
