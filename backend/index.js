const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

// Example route
app.get('/', (req, res) => {
  res.send('CINEXA backend is up and running 🚀');
});

// Add any additional API routes here
// app.use('/api/games', require('./routes/games'));

app.listen(PORT, () => {
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
});
