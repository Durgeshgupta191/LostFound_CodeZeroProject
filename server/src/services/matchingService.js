const weights = {
  category: 30,
  location: 25,
  color: 15,
  description: 20,
  date: 10,
};

function normalize(value = '') {
  return String(value).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

function words(value = '') {
  const stopWords = new Set(['the', 'and', 'for', 'with', 'near', 'from', 'this', 'that', 'was', 'are', 'has', 'have', 'item', 'found', 'lost']);
  return new Set(normalize(value).split(' ').filter((word) => word.length > 2 && !stopWords.has(word)));
}

function keywordSimilarity(first = '', second = '') {
  const firstWords = words(first);
  const secondWords = words(second);
  if (!firstWords.size || !secondWords.size) return 0;
  const shared = [...firstWords].filter((word) => secondWords.has(word)).length;
  return shared / new Set([...firstWords, ...secondWords]).size;
}

function locationSimilarity(first = '', second = '') {
  const a = normalize(first);
  const b = normalize(second);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.8;
  return keywordSimilarity(a, b);
}

function dateSimilarity(first, second) {
  const day = 24 * 60 * 60 * 1000;
  const distance = Math.abs(new Date(first).getTime() - new Date(second).getTime()) / day;
  if (!Number.isFinite(distance) || distance > 30) return 0;
  return 1 - distance / 30;
}

export function scoreMatch(lost, found) {
  const matches = [];
  const category = normalize(lost.category) === normalize(found.category) ? 1 : 0;
  const location = locationSimilarity(lost.location, found.location);
  const color = normalize(lost.color) === normalize(found.color) ? 1 : 0;
  const description = keywordSimilarity(lost.description, found.description);
  const date = dateSimilarity(lost.date, found.date);

  if (category) matches.push('Category');
  if (location >= 0.5) matches.push('Location');
  if (color) matches.push('Color');
  if (description >= 0.2) matches.push('Description');
  if (date >= 0.5) matches.push('Date');

  const score = Math.round(
    category * weights.category
    + location * weights.location
    + color * weights.color
    + description * weights.description
    + date * weights.date,
  );
  return { score: Math.max(0, Math.min(100, score)), matchingAttributes: matches };
}

export async function findMatches(lostReport, Report, { limit = 10, minimumScore = 15 } = {}) {
  const candidates = await Report.find({
    reportType: 'found',
    status: 'open',
    category: lostReport.category,
    _id: { $ne: lostReport._id },
  }).populate('userId', 'name');

  return candidates
    .map((report) => ({ report, ...scoreMatch(lostReport, report) }))
    .filter((match) => match.score >= minimumScore)
    .sort((a, b) => b.score - a.score || b.report.createdAt - a.report.createdAt)
    .slice(0, limit);
}
