import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, DNAProfile, KnowledgeGap, StudyPlan, Performance } from '../models/Schemas.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ai_knowledge_dna_secret_key_2026';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Ebbinghaus Forgetting Curve Calculation helper
// Equation: R = e^(-t / S) where:
// R = Retention
// t = Days elapsed since last study
// S = Retrieval strength (stability factor based on how many times reviewed)
const calculateForgettingCurve = (daysElapsed, stabilityDays) => {
  return Math.exp(-daysElapsed / stabilityDays);
};

// -----------------
// AUTHENTICATION
// -----------------
export const signup = async (req, res) => {
  try {
    const { name, email, password, role, linkedStudentEmail } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    let linkedStudentId = null;
    if (role === 'parent' && linkedStudentEmail) {
      const student = await User.findOne({ email: linkedStudentEmail, role: 'student' });
      if (student) {
        linkedStudentId = student._id;
      }
    }

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      linkedStudentId
    });

    // If student, initialize corresponding records
    if (role === 'student') {
      await DNAProfile.create({
        studentId: user._id,
        genes: {
          logic: Math.floor(Math.random() * 20) + 70, // 70 to 90
          coding: Math.floor(Math.random() * 25) + 65, // 65 to 90
          memory: Math.floor(Math.random() * 20) + 70,
          math: Math.floor(Math.random() * 25) + 65,
          communication: Math.floor(Math.random() * 30) + 60,
          creativity: Math.floor(Math.random() * 20) + 70,
          consistency: Math.floor(Math.random() * 20) + 70,
          problemSolving: Math.floor(Math.random() * 20) + 70
        }
      });

      await KnowledgeGap.create({
        studentId: user._id,
        subject: 'Artificial Intelligence',
        missingConcepts: ['Backpropagation', 'Recurrent Neural Networks'],
        weakConcepts: ['Gradient Descent', 'Partial Derivatives'],
        forgottenConcepts: ['Basic Probability', 'Linear Algebra Basics']
      });

      await KnowledgeGap.create({
        studentId: user._id,
        subject: 'Database Management Systems',
        missingConcepts: ['Concurrency Control', 'Indexing'],
        weakConcepts: ['3NF & BCNF Normalization', 'SQL Joins'],
        forgottenConcepts: ['Relational Algebra']
      });

      await Performance.create({
        studentId: user._id,
        mockScore: 78,
        attendance: 88,
        studyHours: 3,
        examHistory: [
          { subject: 'Data Structures', score: 82 },
          { subject: 'Linear Algebra', score: 74 },
          { subject: 'Operating Systems', score: 86 }
        ]
      });

      // Initialize a basic Study Plan
      await StudyPlan.create({
        studentId: user._id,
        tasks: [
          { day: 'Monday', topic: 'Practice Derivatives & Gradient Descent', hours: 2, completed: false },
          { day: 'Tuesday', topic: 'Revise 3NF Normalization', hours: 1.5, completed: true },
          { day: 'Wednesday', topic: 'Solve LeetCode Stack Questions', hours: 2, completed: false },
          { day: 'Thursday', topic: 'Read DBMS Indexing Basics', hours: 2, completed: false },
          { day: 'Friday', topic: 'Revise Linear Algebra Vectors', hours: 1, completed: false }
        ]
      });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.status(201).json({ token, role: user.role, name: user.name });
  } catch (error) {
    res.status(500).json({ message: 'Error signing up', error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, role: user.role, name: user.name });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
};

// -----------------
// STUDENT DASHBOARD
// -----------------
export const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.userId;

    const dna = await DNAProfile.findOne({ studentId });
    const gaps = await KnowledgeGap.find({ studentId });
    const performance = await Performance.findOne({ studentId });
    const studyPlan = await StudyPlan.findOne({ studentId });

    res.json({
      dna: dna ? dna.genes : null,
      gaps,
      performance,
      studyPlan: studyPlan ? studyPlan.tasks : []
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student dashboard', error: error.message });
  }
};

// -----------------
// TEACHER DASHBOARD
// -----------------
export const getTeacherDashboard = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email');
    const studentIds = students.map(s => s._id);

    // Aggregate Class Genome
    const dnas = await DNAProfile.find({ studentId: { $in: studentIds } });
    const totalDnas = dnas.length;

    let classGenome = { logic: 0, coding: 0, memory: 0, math: 0, communication: 0, creativity: 0, consistency: 0, problemSolving: 0 };
    if (totalDnas > 0) {
      dnas.forEach(dna => {
        classGenome.logic += dna.genes.logic;
        classGenome.coding += dna.genes.coding;
        classGenome.memory += dna.genes.memory;
        classGenome.math += dna.genes.math;
        classGenome.communication += dna.genes.communication;
        classGenome.creativity += dna.genes.creativity;
        classGenome.consistency += dna.genes.consistency;
        classGenome.problemSolving += dna.genes.problemSolving;
      });
      Object.keys(classGenome).forEach(key => {
        classGenome[key] = Math.round(classGenome[key] / totalDnas);
      });
    }

    // Identify Class Weak Concepts
    const gaps = await KnowledgeGap.find({ studentId: { $in: studentIds } });
    const conceptCounts = {};
    gaps.forEach(gap => {
      gap.weakConcepts.forEach(c => {
        conceptCounts[c] = (conceptCounts[c] || 0) + 1;
      });
    });

    const weakConcepts = Object.entries(conceptCounts)
      .map(([concept, count]) => ({ concept, count }))
      .sort((a, b) => b.count - a.count);

    // Student Risk Analysis (Low attendance or low score)
    const performances = await Performance.find({ studentId: { $in: studentIds } }).populate('studentId', 'name');
    const riskStudents = performances.map(p => {
      let riskLevel = 'Low';
      let score = p.mockScore;
      let att = p.attendance;

      if (score < 60 || att < 75) riskLevel = 'High';
      else if (score < 75 || att < 85) riskLevel = 'Medium';

      return {
        name: p.studentId.name,
        attendance: att,
        mockScore: score,
        riskLevel
      };
    });

    res.json({
      classGenome,
      weakConcepts,
      riskStudents,
      totalStudents: students.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teacher analytics', error: error.message });
  }
};

// -----------------
// PARENT DASHBOARD
// -----------------
export const getParentDashboard = async (req, res) => {
  try {
    const parent = await User.findById(req.userId);
    if (!parent || !parent.linkedStudentId) {
      return res.status(404).json({ message: 'No linked student profile found for this parent.' });
    }

    const studentId = parent.linkedStudentId;
    const studentInfo = await User.findById(studentId).select('name email');
    const dna = await DNAProfile.findOne({ studentId });
    const performance = await Performance.findOne({ studentId });

    res.json({
      studentName: studentInfo.name,
      dna: dna ? dna.genes : null,
      performance
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching parent view', error: error.message });
  }
};

// -----------------
// ADMIN DASHBOARD
// -----------------
export const getAdminDashboard = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' });
    const teachers = await User.find({ role: 'teacher' });

    // Aggregate Placement Data
    const performances = await Performance.find({});
    const placementStats = {
      ready: 0,
      trainingRequired: 0,
      atRisk: 0
    };

    performances.forEach(p => {
      const compositeScore = (p.mockScore * 0.6) + (p.attendance * 0.4);
      if (compositeScore >= 80) placementStats.ready++;
      else if (compositeScore >= 65) placementStats.trainingRequired++;
      else placementStats.atRisk++;
    });

    res.json({
      totalStudents: students.length,
      totalTeachers: teachers.length,
      departments: [
        { name: 'Computer Science', averageScore: 82, studentsCount: Math.round(students.length * 0.5) },
        { name: 'Information Technology', averageScore: 78, studentsCount: Math.round(students.length * 0.3) },
        { name: 'Electronics & Communication', averageScore: 74, studentsCount: Math.round(students.length * 0.2) }
      ],
      placementStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin analytics', error: error.message });
  }
};

// -----------------
// AI MODEL INTEGRATION
// -----------------
export const simulateLearningTwin = async (req, res) => {
  try {
    const studentId = req.userId;
    const performance = await Performance.findOne({ studentId });
    const dna = await DNAProfile.findOne({ studentId });

    if (!performance || !dna) {
      return res.status(400).json({ message: 'Student records incomplete for simulation.' });
    }

    const payload = {
      attendance: performance.attendance,
      logic_gene: dna.genes.logic,
      coding_gene: dna.genes.coding,
      math_gene: dna.genes.math,
      mock_score: performance.mockScore
    };

    try {
      const response = await fetch(`${AI_SERVICE_URL}/simulate-twin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      return res.json(data);
    } catch (err) {
      // Fallback calculation in JS if AI service is offline
      console.warn('AI Service offline. Using analytical simulation fallback.');
      const simulation = Array.from({ length: 10 }, (_, i) => {
        const hours = i + 1;
        // Diminishing returns curve: Score = base + coeff * ln(hours)
        const base = (performance.mockScore * 0.5) + (payload.logic_gene * 0.2) + (payload.math_gene * 0.1);
        const curve = 12 * Math.log(hours + 1) + (performance.attendance * 0.05);
        return {
          hours,
          expected_score: Math.min(100, Math.round(base + curve))
        };
      });
      return res.json({ simulation });
    }
  } catch (error) {
    res.status(500).json({ message: 'Learning twin simulation failed', error: error.message });
  }
};

export const predictCareer = async (req, res) => {
  try {
    const studentId = req.userId;
    const dna = await DNAProfile.findOne({ studentId });

    if (!dna) {
      return res.status(404).json({ message: 'DNA Profile not found' });
    }

    const payload = {
      logic: dna.genes.logic,
      coding: dna.genes.coding,
      memory: dna.genes.memory,
      math: dna.genes.math,
      communication: dna.genes.communication,
      creativity: dna.genes.creativity,
      consistency: dna.genes.consistency,
      problem_solving: dna.genes.problemSolving
    };

    try {
      const response = await fetch(`${AI_SERVICE_URL}/predict-career`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      return res.json(data);
    } catch (err) {
      // Fallback rule-based career recommendations if AI service is offline
      console.warn('AI Service offline. Using rule-based career fallback.');
      const careers = [
        { career: 'AI Engineer', fit_score: Math.round((payload.coding * 0.4) + (payload.logic * 0.4) + (payload.math * 0.2)) },
        { career: 'Data Scientist', fit_score: Math.round((payload.math * 0.4) + (payload.logic * 0.3) + (payload.coding * 0.3)) },
        { career: 'Full Stack Developer', fit_score: Math.round((payload.coding * 0.5) + (payload.consistency * 0.3) + (payload.creativity * 0.2)) },
        { career: 'DevOps Engineer', fit_score: Math.round((payload.consistency * 0.6) + (payload.coding * 0.3) + (payload.logic * 0.1)) },
        { career: 'Cybersecurity Engineer', fit_score: Math.round((payload.memory * 0.4) + (payload.logic * 0.4) + (payload.coding * 0.2)) },
        { career: 'UI/UX Designer', fit_score: Math.round((payload.creativity * 0.5) + (payload.communication * 0.4) + (payload.logic * 0.1)) },
        { career: 'Product Manager', fit_score: Math.round((payload.communication * 0.5) + (payload.creativity * 0.3) + (payload.consistency * 0.2)) }
      ].sort((a, b) => b.fit_score - a.fit_score);
      
      return res.json({ career_genome: careers });
    }
  } catch (error) {
    res.status(500).json({ message: 'Career prediction failed', error: error.message });
  }
};

export const predictExam = async (req, res) => {
  try {
    const studentId = req.userId;
    const { studyHours } = req.body;
    const performance = await Performance.findOne({ studentId });
    const dna = await DNAProfile.findOne({ studentId });

    if (!performance || !dna) {
      return res.status(400).json({ message: 'Student records incomplete for exam prediction.' });
    }

    const payload = {
      study_hours: parseFloat(studyHours) || 3,
      attendance: performance.attendance,
      logic_gene: dna.genes.logic,
      coding_gene: dna.genes.coding,
      math_gene: dna.genes.math,
      mock_score: performance.mockScore
    };

    try {
      const response = await fetch(`${AI_SERVICE_URL}/predict-exam`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      return res.json(data);
    } catch (err) {
      console.warn('AI Service offline. Using linear prediction fallback.');
      const base = (payload.mock_score * 0.4) + (payload.logic_gene * 0.2) + (payload.attendance * 0.2) + (payload.study_hours * 2.5);
      const score = Math.min(100, Math.round(base));
      return res.json({
        predicted_score: score,
        confidence: 85.0
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Exam prediction failed', error: error.message });
  }
};

// -----------------
// KNOWLEDGE DECAY PREDICTOR
// -----------------
export const getKnowledgeDecay = async (req, res) => {
  try {
    // We compute retention based on simulated days since studying
    const topics = [
      { name: 'Java Object Oriented Programming', daysSinceStudied: 12, stability: 4 }, // t=12, S=4 -> e^(-3) = 5%
      { name: 'Calculus & Derivatives', daysSinceStudied: 5, stability: 3.5 },          // t=5, S=3.5 -> e^(-1.43) = 24%
      { name: 'HTML5 Semantic Layouts', daysSinceStudied: 2, stability: 6 },          // t=2, S=6 -> e^(-0.33) = 71%
      { name: 'Normal Forms (DBMS)', daysSinceStudied: 8, stability: 3.0 }            // t=8, S=3 -> e^(-2.67) = 7%
    ];

    const results = topics.map(t => {
      const retentionVal = calculateForgettingCurve(t.daysSinceStudied, t.stability);
      const retentionPercent = Math.round(retentionVal * 100);
      
      let recommendation = 'No action needed';
      if (retentionPercent < 25) {
        recommendation = 'Critical: Revise Immediately!';
      } else if (retentionPercent < 60) {
        recommendation = 'Revision Suggested Within 2 Days';
      }

      return {
        topic: t.name,
        daysAgo: t.daysSinceStudied,
        retention: retentionPercent,
        recommendation
      };
    });

    res.json({ decayProfiles: results });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating knowledge decay', error: error.message });
  }
};

// -----------------
// EXAM QUESTION GENERATOR
// -----------------
export const generateQuestions = (req, res) => {
  const { subject, type } = req.query; // type: MCQ, theory, coding
  
  const questionBank = {
    'Artificial Intelligence': {
      MCQ: [
        { q: 'Which search algorithm is guaranteed to find the shortest path first in an unweighted graph?', options: ['DFS', 'BFS', 'A*', 'Greedy Best-First'], answer: 'BFS' },
        { q: 'What activation function outputs values in the range [-1, 1]?', options: ['Sigmoid', 'ReLU', 'Tanh', 'Softmax'], answer: 'Tanh' }
      ],
      theory: [
        { q: 'Explain the difference between supervised and unsupervised learning with real-world examples.' },
        { q: 'Detail the vanishing gradient problem and how LSTMs address it.' }
      ],
      coding: [
        { q: 'Write a Python function to perform simple linear regression calculations from lists of X and Y.' }
      ]
    },
    'Database Management Systems': {
      MCQ: [
        { q: 'Which normal form addresses transitively dependent attributes?', options: ['1NF', '2NF', '3NF', 'BCNF'], answer: '3NF' },
        { q: 'What is ACID in database transactions?', options: ['Automation, Consistency, Isolation, Durability', 'Atomicity, Consistency, Isolation, Durability', 'Atomicity, Complexity, Isolation, Durability', 'Atomicity, Consistency, Integration, Durability'], answer: 'Atomicity, Consistency, Isolation, Durability' }
      ],
      theory: [
        { q: 'Explain the difference between dense index and sparse index.' }
      ],
      coding: [
        { q: 'Write a SQL query to find the second highest salary of an employee from the Employee table.' }
      ]
    }
  };

  const selectedSubject = questionBank[subject] || questionBank['Artificial Intelligence'];
  const questions = selectedSubject[type] || selectedSubject['MCQ'];

  res.json({ questions });
};
