import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema({
  reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
  claimantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  verificationDescription: { type: String, required: true, trim: true, minlength: 20, maxlength: 1500 },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
}, { timestamps: true });

claimSchema.index({ reportId: 1, claimantId: 1 }, { unique: true });

export default mongoose.model('Claim', claimSchema);
