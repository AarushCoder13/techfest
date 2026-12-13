const Ably = require('ably');

module.exports = async (req, res) => {
  const apiKey = process.env.ABLY_API_KEY || '09pF1Q.aIWNSw:z_WrzuspzihsYgbrj8FXTvWWMG0GystJ1mm0uc7fhpE';
  const clientId = req.query.clientId || 'tripsync-user';

  try {
    const client = new Ably.Rest(apiKey);
    const tokenRequest = await client.auth.createTokenRequest({ clientId });
    res.status(200).json(tokenRequest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
