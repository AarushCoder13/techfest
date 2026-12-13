const { put, list } = require('@vercel/blob');

const STATE_KEY = 'tripsync-state.json';

module.exports = async (req, res) => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(200).json({ expenses: [], documents: [], blobConfigured: false });
  }

  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: STATE_KEY });
      const match = blobs.find(b => b.pathname === STATE_KEY);
      if (!match) {
        return res.status(200).json({ expenses: [], documents: [], blobConfigured: true });
      }
      const response = await fetch(match.url);
      const data = await response.json();
      return res.status(200).json({ ...data, blobConfigured: true });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const payload = {
        expenses: Array.isArray(body.expenses) ? body.expenses : [],
        documents: Array.isArray(body.documents) ? body.documents : []
      };
      await put(STATE_KEY, JSON.stringify(payload), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json'
      });
      return res.status(200).json({ ok: true, blobConfigured: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
