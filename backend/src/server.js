import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import { verifyToken, requireRole } from './middleware/auth.js';
import { 
  signup, 
  login, 
  getStudentDashboard, 
  getTeacherDashboard, 
  getParentDashboard, 
  getAdminDashboard, 
  simulateLearningTwin, 
  predictCareer, 
  predictExam, 
  getKnowledgeDecay, 
  generateQuestions 
} from './controllers/apiControllers.js';
import { User, DNAProfile, KnowledgeGap, Performance, StudyPlan } from './models/Schemas.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_knowledge_dna';

app.use(cors());
app.use(express.json());

// -----------------
// PUBLIC ROUTES
// -----------------
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));
app.post('/api/auth/signup', signup);
app.post('/api/auth/login', login);

// -----------------
// STUDENT AUTHENTICATED ROUTES
// -----------------
app.get('/api/student/dashboard', verifyToken, requireRole(['student']), getStudentDashboard);
app.get('/api/student/decay', verifyToken, requireRole(['student']), getKnowledgeDecay);
app.post('/api/student/predict-exam', verifyToken, requireRole(['student']), predictExam);
app.get('/api/student/simulate-twin', verifyToken, requireRole(['student']), simulateLearningTwin);
app.get('/api/student/predict-career', verifyToken, requireRole(['student']), predictCareer);

// -----------------
// TEACHER AUTHENTICATED ROUTES
// -----------------
app.get('/api/teacher/analytics', verifyToken, requireRole(['teacher']), getTeacherDashboard);
app.get('/api/teacher/generate-questions', verifyToken, requireRole(['teacher']), generateQuestions);

// -----------------
// PARENT AUTHENTICATED ROUTES
// -----------------
app.get('/api/parent/analytics', verifyToken, requireRole(['parent']), getParentDashboard);

// -----------------
// ADMIN AUTHENTICATED ROUTES
// -----------------
app.get('/api/admin/analytics', verifyToken, requireRole(['admin']), getAdminDashboard);

// -----------------
// DATABASE SEEDING
// -----------------
const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has data. Skipping seed.');
      return;
    }

    console.log('Seeding mock data for demonstrations...');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // 1. Create Student
    const student = await User.create({
      name: 'Alex Johnson',
      email: 'student@dna.com',
      password: hashedPassword,
      role: 'student'
    });

    await DNAProfile.create({
      studentId: student._id,
      genes: { logic: 88, coding: 85, memory: 78, math: 82, communication: 70, creativity: 75, consistency: 80, problemSolving: 87 }
    });

    await KnowledgeGap.create({
      studentId: student._id,
      subject: 'Artificial Intelligence',
      missingConcepts: ['Recurrent Neural Networks', 'Transformer Networks'],
      weakConcepts: ['Gradient Descent Optimization', 'Backpropagation Mechanics'],
      forgottenConcepts: ['Basic Calculus Derivatives']
    });

    await KnowledgeGap.create({
      studentId: student._id,
      subject: 'Database Management Systems',
      missingConcepts: ['Database Indexing B-Trees', 'Distributed Transactions'],
      weakConcepts: ['DBMS BCNF Normalization', 'Third Normal Form (3NF)'],
      forgottenConcepts: ['Relational Algebra Syntax']
    });

    await Performance.create({
      studentId: student._id,
      mockScore: 81,
      attendance: 92,
      studyHours: 3.5,
      examHistory: [
        { subject: 'Data Structures', score: 85 },
        { subject: 'Discrete Mathematics', score: 79 },
        { subject: 'Operating Systems', score: 88 }
      ]
    });

    await StudyPlan.create({
      studentId: student._id,
      tasks: [
        { day: 'Monday', topic: 'Practice Derivatives & Backpropagation', hours: 2, completed: false },
        { day: 'Tuesday', topic: 'Revise 3NF & BCNF Normalization', hours: 2, completed: true },
        { day: 'Wednesday', topic: 'Implement Dijkstra in Python', hours: 2.5, completed: false },
        { day: 'Thursday', topic: 'Query Optimization in DBMS', hours: 1.5, completed: false },
        { day: 'Friday', topic: 'Linear Algebra Vector Projections', hours: 1, completed: false }
      ]
    });

    // 2. Create Teacher
    await User.create({
      name: 'Dr. Sarah Smith',
      email: 'teacher@dna.com',
      password: hashedPassword,
      role: 'teacher'
    });

    // 3. Create Parent
    await User.create({
      name: 'Robert Johnson',
      email: 'parent@dna.com',
      password: hashedPassword,
      role: 'parent',
      linkedStudentId: student._id
    });

    // 4. Create Admin
    await User.create({
      name: 'Dean Arthur Pendelton',
      email: 'admin@dna.com',
      password: hashedPassword,
      role: 'admin'
    });

    // 5. Add a couple of other students to show aggregated analytics in Teacher view
    const student2 = await User.create({
      name: 'Emma Watson',
      email: 'emma@dna.com',
      password: hashedPassword,
      role: 'student'
    });
    await DNAProfile.create({
      studentId: student2._id,
      genes: { logic: 72, coding: 64, memory: 91, math: 68, communication: 88, creativity: 82, consistency: 85, problemSolving: 70 }
    });
    await KnowledgeGap.create({
      studentId: student2._id,
      subject: 'Database Management Systems',
      weakConcepts: ['SQL Joins', 'DBMS Normalization']
    });
    await Performance.create({
      studentId: student2._id,
      mockScore: 68,
      attendance: 74, // High risk student (attendance < 75%)
      studyHours: 1.5
    });

    const student3 = await User.create({
      name: 'Michael Chang',
      email: 'michael@dna.com',
      password: hashedPassword,
      role: 'student'
    });
    await DNAProfile.create({
      studentId: student3._id,
      genes: { logic: 94, coding: 92, memory: 70, math: 95, communication: 62, creativity: 68, consistency: 90, problemSolving: 93 }
    });
    await KnowledgeGap.create({
      studentId: student3._id,
      subject: 'Artificial Intelligence',
      weakConcepts: ['Support Vector Machines']
    });
    await Performance.create({
      studentId: student3._id,
      mockScore: 92,
      attendance: 98, // Star student
      studyHours: 4.5
    });

    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Failed to seed database:', error);
  }
};

// -----------------
// SERVER START
// -----------------
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Successfully connected to MongoDB.');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Backend API Gateway running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed. Continuing server launch with mock mode capability...', err.message);
    // Continue running Express even if DB fails, allowing for a fully functional offline mock server
    app.listen(PORT, () => {
      console.log(`Backend API Gateway running on port ${PORT} (Offline/Mock Mode)`);
    });
  });
