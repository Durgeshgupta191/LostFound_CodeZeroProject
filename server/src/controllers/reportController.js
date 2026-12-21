import Claim from '../models/Claim.js';
import Report from '../models/Report.js';
import { findMatches } from '../services/matchingService.js';

function publicReportQuery(query) {
  const filter = {};
  if (query.category) filter.category = query.category;
  if (query.reportType) filter.reportType = query.reportType;
  if (query.location) filter.location = { $regex: escapeRegex(query.location), $options: 'i' };
  if (query.status) filter.status = query.status;
  else filter.status = 'open';
  if (query.search) {
    filter.$or = [
      { itemName: { $regex: escapeRegex(query.search), $options: 'i' } },
      { description: { $regex: escapeRegex(query.search), $options: 'i' } },
    ];
  }
  return filter;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 100);
}

export async function listReports(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const filter = publicReportQuery(req.query);
  const [reports, total] = await Promise.all([
    Report.find(filter).populate('userId', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Report.countDocuments(filter),
  ]);
  return res.json({ reports, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function getReport(req, res) {
  const report = await Report.findById(req.params.id).populate('userId', 'name');
  if (!report) return res.status(404).json({ message: 'This report could not be found.' });
  return res.json({ report });
}

export async function createReport(req, res) {
  const report = await Report.create({ ...req.validated, userId: req.user.id });
  await report.populate('userId', 'name');
  return res.status(201).json({ report });
}

export async function listMyReports(req, res) {
  const reports = await Report.find({ userId: req.user.id }).sort({ createdAt: -1 });
  const reportIds = reports.map((report) => report._id);
  const claims = await Claim.find({ reportId: { $in: reportIds } })
    .populate('claimantId', 'name email')
    .populate('reportId', 'itemName reportType status')
    .sort({ createdAt: -1 });
  return res.json({ reports, claims });
}

async function ownedReport(req, res) {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404).json({ message: 'This report could not be found.' });
    return null;
  }
  if (report.userId.toString() !== req.user.id) {
    res.status(403).json({ message: 'You can only change reports you created.' });
    return null;
  }
  return report;
}

export async function updateReport(req, res) {
  const report = await ownedReport(req, res);
  if (!report) return;
  if (report.status !== 'open') return res.status(409).json({ message: 'Only open reports can be edited.' });
  Object.assign(report, req.validated);
  await report.save();
  await report.populate('userId', 'name');
  return res.json({ report });
}

export async function deleteReport(req, res) {
  const report = await ownedReport(req, res);
  if (!report) return;
  await Claim.deleteMany({ reportId: report._id });
  await report.deleteOne();
  return res.status(204).end();
}

export async function resolveReport(req, res) {
  const report = await ownedReport(req, res);
  if (!report) return;
  if (report.status !== 'open') return res.status(409).json({ message: 'This report is already closed.' });
  report.status = 'resolved';
  await report.save();
  return res.json({ report });
}

export async function dashboardStats(req, res) {
  const [lostItems, foundItems, recoveredItems, recentReports] = await Promise.all([
    Report.countDocuments({ reportType: 'lost', status: 'open' }),
    Report.countDocuments({ reportType: 'found', status: 'open' }),
    Report.countDocuments({ status: 'resolved' }),
    Report.find({ status: 'open' }).populate('userId', 'name').sort({ createdAt: -1 }).limit(5),
  ]);

  const myLost = await Report.find({ userId: req.user.id, reportType: 'lost', status: 'open' }).select('category');
  const foundMatches = await Promise.all(myLost.map((report) => findMatches(report, Report, { limit: 50 })));
  const possibleMatches = new Set(foundMatches.flatMap((matches) => matches.map((match) => match.report.id))).size;
  return res.json({ stats: { lostItems, foundItems, possibleMatches, recoveredItems }, recentReports });
}

