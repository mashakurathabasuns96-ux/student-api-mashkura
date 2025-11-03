const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors'); // ✅ make sure this line exists

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Enable CORS for frontend
app.use(cors());
app.use(express.json());

// Import student routes
const studentRoutes = require('./routes/studentRoutes');
app.use('/api/students', studentRoutes);

// Default route
app.get('/', (req, res) => {
  res.send('Kalvium Student API is running!');
});

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


