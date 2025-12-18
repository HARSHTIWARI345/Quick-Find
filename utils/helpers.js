function sanitizeQuery(query) {
  if (!query || typeof query !== 'string') return '';
  return query.trim().substring(0, 200);
}

function isQuestionQuery(query) {
  const questionWords = ['what', 'how', 'why', 'when', 'where', 'who', 'which', 'explain', 'define', 'describe'];
  const questionMarkers = ['?', 'explain', 'how to', 'what is', 'why does'];

  const lowerQuery = query.toLowerCase();

  return questionWords.some(word => lowerQuery.startsWith(word)) ||
    questionMarkers.some(marker => lowerQuery.includes(marker));
}

function formatSearchTime(ms) {
  return (ms / 1000).toFixed(2);
}

function truncateText(text, maxLength = 150) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

module.exports = {
  sanitizeQuery,
  isQuestionQuery,
  formatSearchTime,
  truncateText
};
