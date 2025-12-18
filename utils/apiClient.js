const axios = require('axios');

class APIClient {
  constructor() {
    this.googleApiKey = process.env.GOOGLE_API_KEY;
    this.googleSearchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID;
    this.bingApiKey = process.env.BING_API_KEY;
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.geminiApiKey = process.env.GEMINI_API_KEY;
    this.rateLimitDelay = 1000; // 1 second between requests
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async searchWeb(query, limit = 10) {
    try {
      if (this.googleApiKey && this.googleSearchEngineId) {
        return await this.googleSearch(query, limit, 'web');
      }
      return await this.wikipediaSearch(query, limit);
    } catch (error) {
      console.error('Web search error:', error.message);
      return [];
    }
  }

  async searchImages(query, limit = 20) {
    if (!this.googleApiKey || !this.googleSearchEngineId) {
      console.warn('Image search requires Google API keys to be configured');
      return [];
    }
    try {
      return await this.googleSearch(query, limit, 'image');
    } catch (error) {
      console.error('Image search error:', error.message);
      return [];
    }
  }

  async searchVideos(query, limit = 15) {
    if (!this.googleApiKey || !this.googleSearchEngineId) return [];
    try {
      const results = await this.googleSearch(`${query} video`, limit, 'web');
      return results.filter(item => item.pagemap?.videoobject?.length > 0);
    } catch (error) {
      console.error('Video search error:', error.message);
      return [];
    }
  }

  async googleSearch(query, limit, searchType = 'web') {
    await this.delay(this.rateLimitDelay); // Add delay between requests
    
    const url = 'https://www.googleapis.com/customsearch/v1';
    const params = {
      key: this.googleApiKey,
      cx: this.googleSearchEngineId,
      q: query,
      num: Math.min(limit, 10), // Google allows max 10 results per request
    };

    if (searchType === 'image') {
      params.searchType = 'image';
      // Add image-specific parameters for better results
      params.imgSize = 'medium';
      params.imgType = 'photo';
    }

    try {
      const response = await axios.get(url, { params });

      if (searchType === 'image') {
        return response.data.items?.map(item => ({
          title: item.title,
          url: item.image?.contextLink || item.link,
          imageUrl: item.link,
          displayUrl: item.displayLink,
          snippet: item.snippet,
          thumbnail: item.image?.thumbnailLink || item.link // Add thumbnail for better display
        })) || [];
      }

      return response.data.items?.map(item => ({
        title: item.title,
        url: item.link,
        snippet: item.snippet,
        displayUrl: item.displayLink,
        pagemap: item.pagemap,
      })) || [];
    } catch (error) {
      console.error('Google search error:', error.response?.data || error.message);
      return [];
    }
  }

  async wikipediaSearch(query, limit = 5) {
    const searchUrl = 'https://en.wikipedia.org/api/rest_v1/page/summary/';
    const apiUrl = 'https://en.wikipedia.org/w/api.php';

    try {
      const searchResponse = await axios.get(apiUrl, {
        params: {
          action: 'query',
          list: 'search',
          srsearch: query,
          format: 'json',
          srlimit: limit
        }
      });

      const results = [];
      const searchResults = searchResponse.data.query?.search || [];

      for (const result of searchResults.slice(0, 3)) {
        try {
          const summaryResponse = await axios.get(searchUrl + encodeURIComponent(result.title));
          const summary = summaryResponse.data;

          results.push({
            title: summary.title,
            url: summary.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(result.title)}`,
            snippet: summary.extract || result.snippet,
            displayUrl: 'wikipedia.org'
          });
        } catch (err) {
          continue;
        }
      }
      return results;
    } catch (error) {
      console.error('Wikipedia search error:', error);
      return [];
    }
  }

  async getAIResponse(query) {
    try {
      if (this.geminiApiKey) {
        return await this.getGeminiResponse(query);
      } else if (this.openaiApiKey) {
        return await this.getOpenAIResponse(query);
      }
      return null;
    } catch (error) {
      console.error('AI response error:', error);
      return null;
    }
  }

  async getGeminiResponse(query) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.geminiApiKey}`;
    const prompt = `Provide a concise, informative answer to: "${query}". Keep the response under 150 words and focus on the most important information.`;

    const response = await axios.post(url, {
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    });

    return response.data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  }

  async getOpenAIResponse(query) {
    const url = 'https://api.openai.com/v1/chat/completions';
    const response = await axios.post(url, {
      model: 'gpt-3.5-turbo',
      messages: [{
        role: 'user',
        content: `Provide a concise, informative answer to: "${query}". Keep the response under 150 words and focus on the most important information.`
      }],
      max_tokens: 200,
      temperature: 0.7
    }, {
      headers: {
        'Authorization': `Bearer ${this.openaiApiKey}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data.choices?.[0]?.message?.content || null;
  }
}

const apiClient = new APIClient();

module.exports = {
  searchWeb: (query, limit) => apiClient.searchWeb(query, limit),
  searchImages: (query, limit) => apiClient.searchImages(query, limit),
  searchVideos: (query, limit) => apiClient.searchVideos(query, limit),
  getAIResponse: (query) => apiClient.getAIResponse(query)
};