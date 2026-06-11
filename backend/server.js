import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js'; // Ensure the .js extension is present
import attendanceRoutes from './routes/attendance.js'; // Ensure the .js extension is present
import authRoutes from './routes/auth.js'; // Ensure the .js extension is present

// Load environment variables from your .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware configuration
app.use(cors());
app.use(express.json()); // Allows the server to parse JSON payloads

// Mount API Routes
app.use('/api/attendance', attendanceRoutes);
app.use('/api/auth', authRoutes);

// Base Test Route
app.get('/', (req, res) => {
  res.send('Attachee Attendance Tracking API is running...');
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});