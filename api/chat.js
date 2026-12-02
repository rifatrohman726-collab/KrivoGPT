// KrivoGPT secure backend for Vercel/Netlify (Google Gemini)
// HOW TO USE:
// 1. Deploy the KrivoGPT website to Vercel (free): vercel.com
// 2. Put this file inside a folder named "api" as api/chat.js
// 3. In Vercel: Project Settings -> Environment Variables -> add:
//        GEMINI_API_KEY  =  your_new_api_key_here
//    (paste your NEW key here - never in the HTML file)
// 4. Redeploy. Your website's /api/chat will now work securely.

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get the key from the environment variable - NEVER hardcode it here
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Server not configured: missing GEMINI_API_KEY' });
    }

    const url =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' +
      encodeURIComponent(apiKey);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: message }]
          }
        ]
      })
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'AI provider request failed' });
    }

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map(p => p.text).filter(Boolean).join('\n') ||
      'Sorry, I could not generate a response.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Unexpected server error' });
  }
}
