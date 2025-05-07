// src/infrastructure/middlewares/apiKey.js
module.exports = (req, res, next) => {
    const apiKey = req.header('api-key');
    if (apiKey !== process.env.API_KEY) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
  };
  