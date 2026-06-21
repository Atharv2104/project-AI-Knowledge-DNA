import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'teacher', 'parent', 'admin'], default: 'student' },
  linkedStudentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // For parents
  createdAt: { type: Date, default: Date.now }
});

const DNAProfileSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  genes: {
    logic: { type: Number, default: 70 },
    coding: { type: Number, default: 70 },
    memory: { type: Number, default: 70 },
    math: { type: Number, default: 70 },
    communication: { type: Number, default: 70 },
    creativity: { type: Number, default: 70 },
    consistency: { type: Number, default: 70 },
    problemSolving: { type: Number, default: 70 }
  },
  updatedAt: { type: Date, default: Date.now }
});

const KnowledgeGapSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  missingConcepts: [{ type: String }],
  weakConcepts: [{ type: String }],
  forgottenConcepts: [{ type: String }],
  updatedAt: { type: Date, default: Date.now }
});

const StudyPlanSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tasks: [{
    day: { type: String, required: true },
    topic: { type: String, required: true },
    hours: { type: Number, default: 2 },
    completed: { type: Boolean, default: false }
  }],
  createdAt: { type: Date, default: Date.now }
});

const PerformanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mockScore: { type: Number, default: 75 },
  attendance: { type: Number, default: 85 },
  studyHours: { type: Number, default: 3 },
  examHistory: [{
    subject: { type: String },
    score: { type: Number },
    date: { type: Date, default: Date.now }
  }],
  updatedAt: { type: Date, default: Date.now }
});

// Exporting MongoDB Models
export const User = mongoose.model('User', UserSchema);
export const DNAProfile = mongoose.model('DNAProfile', DNAProfileSchema);
export const KnowledgeGap = mongoose.model('KnowledgeGap', KnowledgeGapSchema);
export const StudyPlan = mongoose.model('StudyPlan', StudyPlanSchema);
export const Performance = mongoose.model('Performance', PerformanceSchema);
