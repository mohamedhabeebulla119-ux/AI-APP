// InterviewIQ-AI Backend Server Entry Point
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'UP', message: 'Backend server is running smoothly.' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
