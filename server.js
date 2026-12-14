const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// YouTube Search Proxy Route
app.get('/api/youtube/search', async (req, res) => {
    try {
        const query = req.query.q;
        const maxResults = 10;

        if (!query) {
            return res.status(400).json({ success: false, error: 'Query is required' });
        }

        const apiKey = process.env.YOUTUBE_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ success: false, error: 'Missing API Key in server environment' });
        }

        const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(query)}&maxResults=${maxResults}&key=${apiKey}`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({ success: false, error: data.error?.message || 'YouTube API Error' });
        }

        const items = data.items.map(item => ({
            videoId: item.id.videoId,
            title: item.snippet.title,
            channelTitle: item.snippet.channelTitle,
            thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
            url: `https://www.youtube.com/watch?v=${item.id.videoId}`
        }));

        res.json({ success: true, items });
    } catch (err) {
        console.error('Server Error:', err);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Velos backend running safely on http://localhost:${PORT}`);
});