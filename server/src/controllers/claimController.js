import Claim from '../models/Claim.js';
import Report from '../models/Report.js';

export async function submitClaim(req, res) {
  const report = await Report.findById(req.params.reportId);
  if (!report) return res.status(404).json({ message: 'This report could not be found.' });
  if (report.reportType !== 'found') return res.status(400).json({ message: 'Claims can only be made on found items.' });
  if (report.status !== 'open') return res.status(409).json({ message: 'This item is no longer accepting claims.' });
  if (report.userId.toString() === req.user.id) return res.status(403).json({ message: 'You cannot claim an item you reported.' });

  const claim = await Claim.create({
    reportId: report._id,
    claimantId: req.user.id,
    verificationDescription: req.validated.verificationDescription,
  });
  await claim.populate([{ path: 'reportId', select: 'itemName reportType status' }, { path: 'claimantId', select: 'name' }]);
  return res.status(201).json({ claim });
}

export async function myClaims(req, res) {
  const claims = await Claim.find({ claimantId: req.user.id })
    .populate('reportId', 'itemName reportType status location')
    .sort({ createdAt: -1 });
  return res.json({ claims });
}

export async function receivedClaims(req, res) {
  const ownedReports = await Report.find({ userId: req.user.id }).select('_id');
  const claims = await Claim.find({ reportId: { $in: ownedReports.map((report) => report._id) } })
    .populate('claimantId', 'name email')
    .populate('reportId', 'itemName reportType status')
    .sort({ createdAt: -1 });
  return res.json({ claims });
}

export async function reviewClaim(req, res) {
  const claim = await Claim.findById(req.params.id).populate('reportId');
  if (!claim) return res.status(404).json({ message: 'This claim could not be found.' });
  if (claim.reportId.userId.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Only the report owner can review this claim.' });
  }
  if (claim.status !== 'pending') return res.status(409).json({ message: 'This claim has already been reviewed.' });
  if (claim.reportId.status !== 'open') return res.status(409).json({ message: 'This report is no longer open.' });

  if (req.validated.status === 'approved') {
    claim.status = 'approved';
    claim.reportId.status = 'resolved';
    await claim.reportId.save();
    await Claim.updateMany(
      { reportId: claim.reportId._id, _id: { $ne: claim._id }, status: 'pending' },
      { $set: { status: 'rejected' } },
    );
  } else {
    claim.status = 'rejected';
  }
  await claim.save();
  await claim.populate('claimantId', 'name email');
  return res.json({ claim });
}
