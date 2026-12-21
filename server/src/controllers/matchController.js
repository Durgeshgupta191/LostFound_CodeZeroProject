import Report from '../models/Report.js';
import { findMatches } from '../services/matchingService.js';

async function loadOwnedLostReport(reportId, userId, res) {
  const report = await Report.findById(reportId);
  if (!report) {
    res.status(404).json({ message: 'This report could not be found.' });
    return null;
  }
  if (report.userId.toString() !== userId) {
    res.status(403).json({ message: 'You can only view matches for your own reports.' });
    return null;
  }
  if (report.reportType !== 'lost') {
    res.status(400).json({ message: 'Matches are available for lost item reports.' });
    return null;
  }
  return report;
}

export async function reportMatches(req, res) {
  const lostReport = await loadOwnedLostReport(req.params.reportId, req.user.id, res);
  if (!lostReport) return;
  const matches = await findMatches(lostReport, Report);
  return res.json({ report: lostReport, matches });
}

export async function myMatches(req, res) {
  const reports = await Report.find({ userId: req.user.id, reportType: 'lost', status: 'open' });
  const foundMatches = await Promise.all(reports.map(async (report) => ({
    report,
    matches: await findMatches(report, Report, { limit: 5 }),
  })));
  const matches = foundMatches
    .flatMap(({ report, matches: reportMatches }) => reportMatches.map((match) => ({ ...match, lostReport: report })))
    .sort((a, b) => b.score - a.score || b.report.createdAt - a.report.createdAt)
    .slice(0, 30);
  return res.json({ matches });
}
