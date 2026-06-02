import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';

// Load env vars
dotenv.config();

// Connect to database
connectDB();

import path from 'path';
import authRoutes from './routes/authRoutes';
import subjectRoutes from './routes/subjectRoutes';
import topicRoutes from './routes/topicRoutes';
import subtopicRoutes from './routes/subtopicRoutes';
import resourceRoutes from './routes/resourceRoutes';
import studentRoutes from './routes/studentRoutes';
import settingsRoutes from './routes/settingsRoutes';
import studentProfileRoutes from './routes/studentProfileRoutes';

const app = express();

// Middleware
const allowedOrigin = process.env.ALLOWED_ORIGIN
  ? process.env.ALLOWED_ORIGIN.trim().replace(/[\r\n]/g, '')
  : 'http://localhost:3000';

app.use(cors({
  origin: allowedOrigin,
  credentials: true
}));
app.use(express.json());

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/subtopics', subtopicRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/student-profile', studentProfileRoutes);
app.use('/api/settings', settingsRoutes);

// Basic route
app.get('/', (req, res) => {
  res.send('BAMS Study Hub API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
