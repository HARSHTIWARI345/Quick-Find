const express = require('express');
const { searchWeb, searchImages, searchVideos, getAIResponse } = require('../utils/apiClient');
const { getCache, setCache } = require('../utils/cache');
const { isQuestionQuery, sanitizeQuery } = require('../utils/helpers');

const router = express.Router();

// Note: This route is mounted at '/search', so its path is effectively '/search'
router.get('/', async (req, res) => {
  try {
    const query = sanitizeQuery(req.query.q);
    const searchType = req.query.type || 'all'; // 'all', 'image', 'video'

    if (!query) {
      return res.redirect('/');
    }

    const cacheKey = `${searchType}_${query}`;
    let cachedResult = getCache(cacheKey);

    if (cachedResult) {
      return res.render('results', {
        title: `Search Results for "${query}"`,
        query,
        searchType,
        ...cachedResult,
        searchTime: '0.1 (cached)'
      });
    }

    const startTime = Date.now();
    let result = {};

    switch (searchType) {
      case 'image':
        const imageResults = await searchImages(query);
        result = { imageResults };
        break;
      
      case 'video':
        const videoResults = await searchVideos(query);
        result = { videoResults };
        break;

      default: // 'all'
        const needsAI = isQuestionQuery(query);
        const promises = [searchWeb(query)];
        if (needsAI) {
          promises.push(getAIResponse(query));
        }
        const [webResults, aiAnswer] = await Promise.all(promises);
        result = { webResults: webResults || [], aiAnswer: aiAnswer || null };
        break;
    }

    const searchTime = ((Date.now() - startTime) / 1000).toFixed(2);
    setCache(cacheKey, result);

    res.render('results', {
      title: `Search Results for "${query}"`,
      query,
      searchType,
      ...result,
      searchTime
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).render('error', {
        error: '500 - Internal Server Error',
        message: 'Something went wrong while fetching search results. Please try again later.'
    });
  }
});

module.exports = router;