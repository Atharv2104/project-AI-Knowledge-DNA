import React, { useState, useEffect } from 'react';
import { 
  Dna, BrainCircuit, Activity, Calendar, Award, GraduationCap, 
  Sparkles, LogOut, ShieldAlert, FileText, User, Lock, Key, Server, MessageSquare
} from 'lucide-react';
import { AcademicGenome } from './components/AcademicGenome';
import { KnowledgeGapTree } from './components/KnowledgeGapTree';
import { LearningTwin } from './components/LearningTwin';
import { AITutorChat } from './components/AITutorChat';

// --- TYPES ---
interface Task {
  day: string;
  topic: string;
  hours: number;
  completed: boolean;
}

interface DecayProfile {
  topic: string;
  daysAgo: number;
  retention: number;
  recommendation: string;
}

interface CareerFit {
  career: string;
  fit_score: number;
}

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [role, setRole] = useState<string | null>(localStorage.getItem('role'));
  const [userName, setUserName] = useState<string | null>(localStorage.getItem('userName'));
  
  // Auth Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [signupName, setSignupName] = useState('');
  const [signupRole, setSignupRole] = useState('student');
  const [linkedEmail, setLinkedEmail] = useState('');
  
  // States for Dashboards
  const [studentData, setStudentData] = useState<any>(null);
  const [teacherData, setTeacherData] = useState<any>(null);
  const [parentData, setParentData] = useState<any>(null);
  const [adminData, setAdminData] = useState<any>(null);
  
  // Sub-features States
  const [decayProfiles, setDecayProfiles] = useState<DecayProfile[]>([]);
  const [careerPath, setCareerPath] = useState<CareerFit[]>([]);
  const [isPredictingCareer, setIsPredictingCareer] = useState(false);
  const [examHrs, setExamHrs] = useState('3');
  const [examPrediction, setExamPrediction] = useState<any>(null);
  const [isPredictingExam, setIsPredictingExam] = useState(false);
  
  // Teacher QA Generator States
  const [qaSubject, setQaSubject] = useState('Artificial Intelligence');
  const [qaType, setQaType] = useState('MCQ');
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [isGeneratingQA, setIsGeneratingQA] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Handle Login & Auto-fill
  const quickLogin = (type: 'student' | 'teacher' | 'parent' | 'admin') => {
    setError(null);
    if (type === 'student') {
      setEmail('student@dna.com');
      setPassword('password123');
    } else if (type === 'teacher') {
      setEmail('teacher@dna.com');
      setPassword('password123');
    } else if (type === 'parent') {
      setEmail('parent@dna.com');
      setPassword('password123');
    } else if (type === 'admin') {
      setEmail('admin@dna.com');
      setPassword('password123');
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const body: any = { email, password };
    let endpoint = 'http://localhost:5000/api/auth/login';

    if (authMode === 'signup') {
      endpoint = 'http://localhost:5000/api/auth/signup';
      body.name = signupName;
      body.role = signupRole;
      if (signupRole === 'parent') {
        body.linkedStudentEmail = linkedEmail;
      }
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await response.json();
      if (response.ok && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        localStorage.setItem('userName', data.name);
        setToken(data.token);
        setRole(data.role);
        setUserName(data.name);
        setSuccess('Logged in successfully!');
      } else {
        throw new Error(data.message || 'Authentication failed');
      }
    } catch (err: any) {
      setError(err.message || 'Connection to API failed. Double check if Node backend is running.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    setToken(null);
    setRole(null);
    setUserName(null);
    setStudentData(null);
    setTeacherData(null);
    setParentData(null);
    setAdminData(null);
    setDecayProfiles([]);
    setCareerPath([]);
    setExamPrediction(null);
  };

  // Fetch Dashboard details based on role
  const loadDashboardData = async () => {
    if (!token) return;
    setError(null);
    try {
      let url = '';
      if (role === 'student') url = 'http://localhost:5000/api/student/dashboard';
      else if (role === 'teacher') url = 'http://localhost:5000/api/teacher/analytics';
      else if (role === 'parent') url = 'http://localhost:5000/api/parent/analytics';
      else if (role === 'admin') url = 'http://localhost:5000/api/admin/analytics';

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        if (role === 'student') setStudentData(data);
        else if (role === 'teacher') setTeacherData(data);
        else if (role === 'parent') setParentData(data);
        else if (role === 'admin') setAdminData(data);
      } else {
        throw new Error(data.message || 'Failed to retrieve dashboard');
      }
    } catch (err: any) {
      // In case Backend server isn't running, set Mock data locally so user can still test the UI
      console.warn("Backend API offline. Using front-end mock fallback data.");
      if (role === 'student') {
        setStudentData({
          dna: { logic: 88, coding: 85, memory: 78, math: 82, communication: 70, creativity: 75, consistency: 80, problemSolving: 87 },
          performance: { mockScore: 81, attendance: 92, studyHours: 3.5, examHistory: [{ subject: 'Data Structures', score: 85 }, { subject: 'Linear Algebra', score: 79 }] },
          studyPlan: [
            { day: 'Monday', topic: 'Practice Derivatives & Backpropagation', hours: 2, completed: false },
            { day: 'Tuesday', topic: 'Revise 3NF & BCNF Normalization', hours: 2, completed: true },
            { day: 'Wednesday', topic: 'Implement Dijkstra in Python', hours: 2.5, completed: false }
          ]
        });
      } else if (role === 'teacher') {
        setTeacherData({
          classGenome: { logic: 78, coding: 74, memory: 80, math: 76, communication: 82, creativity: 77, consistency: 81, problemSolving: 79 },
          weakConcepts: [{ concept: '3NF & BCNF Normalization', count: 18 }, { concept: 'Backpropagation Mechanics', count: 12 }],
          riskStudents: [{ name: 'Emma Watson', attendance: 74, mockScore: 68, riskLevel: 'High' }, { name: 'Michael Chang', attendance: 98, mockScore: 92, riskLevel: 'Low' }],
          totalStudents: 32
        });
      } else if (role === 'parent') {
        setParentData({
          studentName: 'Alex Johnson',
          dna: { logic: 88, coding: 85, memory: 78, math: 82, communication: 70, creativity: 75, consistency: 80, problemSolving: 87 },
          performance: { mockScore: 81, attendance: 92 }
        });
      } else if (role === 'admin') {
        setAdminData({
          totalStudents: 140,
          totalTeachers: 12,
          departments: [{ name: 'Computer Science', averageScore: 82, studentsCount: 70 }, { name: 'Information Technology', averageScore: 78, studentsCount: 42 }],
          placementStats: { ready: 45, trainingRequired: 20, atRisk: 5 }
        });
      }
    }
  };

  // Run Career Recommendation Model
  const predictCareerGenome = async () => {
    setIsPredictingCareer(true);
    try {
      const response = await fetch('http://localhost:5000/api/student/predict-career', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.career_genome) {
        setCareerPath(data.career_genome);
      } else {
        throw new Error(data.message || 'Model prediction failed');
      }
    } catch (err) {
      // Offline fallback
      setCareerPath([
        { career: 'AI Engineer', fit_score: 91 },
        { career: 'Data Scientist', fit_score: 87 },
        { career: 'Full Stack Developer', fit_score: 74 }
      ]);
    } finally {
      setIsPredictingCareer(false);
    }
  };

  // Run Exam Score Predictor Model
  const predictExamScore = async () => {
    setIsPredictingExam(true);
    try {
      const response = await fetch('http://localhost:5000/api/student/predict-exam', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ studyHours: parseFloat(examHrs) })
      });
      const data = await response.json();
      if (response.ok && data.predicted_score) {
        setExamPrediction(data);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      // Offline fallback
      setExamPrediction({ predicted_score: 86.5, confidence: 93.4 });
    } finally {
      setIsPredictingExam(false);
    }
  };

  // Fetch Ebbinghaus Forgetting Decay curve values
  const loadDecayList = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/student/decay', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.decayProfiles) {
        setDecayProfiles(data.decayProfiles);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      setDecayProfiles([
        { topic: 'Java Object Oriented Programming', daysAgo: 12, retention: 5, recommendation: 'Critical: Revise Immediately!' },
        { topic: 'Calculus & Derivatives', daysAgo: 5, retention: 24, recommendation: 'Revision Suggested Within 2 Days' },
        { topic: 'HTML5 Semantic Layouts', daysAgo: 2, retention: 71, recommendation: 'No action needed' }
      ]);
    }
  };

  // Teacher Question Generator
  const generateTeacherQA = async () => {
    setIsGeneratingQA(true);
    try {
      const response = await fetch(`http://localhost:5000/api/teacher/generate-questions?subject=${encodeURIComponent(qaSubject)}&type=${qaType}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.questions) {
        setGeneratedQuestions(data.questions);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      // Fallback questions
      if (qaType === 'MCQ') {
        setGeneratedQuestions([
          { q: 'Which algorithm maps high dimensional data into clusters?', options: ['K-Means', 'Dijkstra', 'Binary Search', 'Linear regression'], answer: 'K-Means' }
        ]);
      } else {
        setGeneratedQuestions([
          { q: 'Explain BCNF normal form.' }
        ]);
      }
    } finally {
      setIsGeneratingQA(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadDashboardData();
      if (role === 'student') {
        loadDecayList();
      }
    }
  }, [token, role]);

  // --- RENDERS ---

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#070A13]">
        <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-accent-blue/10 rounded-full filter blur-[80px] -z-10 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-accent-purple/10 rounded-full filter blur-[80px] -z-10 animate-pulse" />
        
        <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-dark-border relative">
          <div className="flex flex-col items-center text-center space-y-2 mb-6">
            <div className="p-3 bg-gradient-to-tr from-accent-blue to-accent-purple rounded-2xl text-white shadow-lg shadow-accent-purple/35 animate-bounce">
              <Dna className="w-8 h-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-accent-blue via-accent-purple to-accent-cyan bg-clip-text text-transparent">
              AI Knowledge DNA
            </h1>
            <p className="text-xs text-dark-textMuted uppercase tracking-wider font-semibold">Academic Genome twin Platform</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-xs text-accent-rose font-medium">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20 text-xs text-accent-emerald font-medium">
              {success}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs text-dark-textMuted font-semibold">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-dark-textMuted" />
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full bg-dark-card border border-dark-border focus:border-accent-blue focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-dark-text"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs text-dark-textMuted font-semibold">Email Address</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-dark-textMuted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full bg-dark-card border border-dark-border focus:border-accent-blue focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-dark-text"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-dark-textMuted font-semibold">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-dark-textMuted" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-dark-card border border-dark-border focus:border-accent-blue focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-dark-text"
                />
              </div>
            </div>

            {authMode === 'signup' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs text-dark-textMuted font-semibold">System Role</label>
                  <select
                    value={signupRole}
                    onChange={(e) => setSignupRole(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border focus:border-accent-blue focus:outline-none rounded-xl px-3 py-2.5 text-sm text-dark-text"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="parent">Parent</option>
                    <option value="admin">College Administrator</option>
                  </select>
                </div>

                {signupRole === 'parent' && (
                  <div className="space-y-1.5">
                    <label className="text-xs text-dark-textMuted font-semibold">Linked Student Email</label>
                    <input
                      type="email"
                      required
                      value={linkedEmail}
                      onChange={(e) => setLinkedEmail(e.target.value)}
                      placeholder="student@dna.com"
                      className="w-full bg-dark-card border border-dark-border focus:border-accent-blue focus:outline-none rounded-xl px-4 py-2.5 text-sm text-dark-text"
                    />
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-accent-blue to-accent-purple text-sm font-semibold text-white transition-all shadow-lg hover:scale-[1.01] hover:brightness-110"
            >
              {authMode === 'login' ? 'Access Genome Portal' : 'Register New Genome Account'}
            </button>
          </form>

          {/* Quick-Login Helps */}
          {authMode === 'login' && (
            <div className="mt-6 pt-4 border-t border-dark-border/40">
              <div className="flex items-center gap-1.5 text-xs text-accent-cyan font-bold mb-2">
                <Key className="w-3.5 h-3.5" />
                DEMO LOGIN ACCESS
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button onClick={() => quickLogin('student')} className="p-2 rounded-lg bg-dark-card border border-dark-border text-left hover:border-accent-blue transition-colors">
                  <div className="font-semibold text-dark-text">Student</div>
                  <div className="text-[10px] text-dark-textMuted">student@dna.com</div>
                </button>
                <button onClick={() => quickLogin('teacher')} className="p-2 rounded-lg bg-dark-card border border-dark-border text-left hover:border-accent-blue transition-colors">
                  <div className="font-semibold text-dark-text">Teacher</div>
                  <div className="text-[10px] text-dark-textMuted">teacher@dna.com</div>
                </button>
                <button onClick={() => quickLogin('parent')} className="p-2 rounded-lg bg-dark-card border border-dark-border text-left hover:border-accent-blue transition-colors">
                  <div className="font-semibold text-dark-text">Parent</div>
                  <div className="text-[10px] text-dark-textMuted">parent@dna.com</div>
                </button>
                <button onClick={() => quickLogin('admin')} className="p-2 rounded-lg bg-dark-card border border-dark-border text-left hover:border-accent-blue transition-colors">
                  <div className="font-semibold text-dark-text">Admin</div>
                  <div className="text-[10px] text-dark-textMuted">admin@dna.com</div>
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 text-center">
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="text-xs text-dark-textMuted hover:text-accent-blue transition-colors"
            >
              {authMode === 'login' ? "Need a genome profile? Sign up here" : "Already registered? Login here"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070A13] flex flex-col">
      {/* HEADER NAVBAR */}
      <header className="glass-panel border-b border-dark-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-tr from-accent-blue to-accent-purple text-white">
              <Dna className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-accent-blue to-accent-cyan bg-clip-text text-transparent">
              AI Knowledge DNA
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <div className="text-sm font-semibold text-dark-text">{userName}</div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-accent-cyan px-2 py-0.5 rounded-full bg-accent-cyan/10 mt-0.5 border border-accent-cyan/15">
                {role} portal
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="p-2 rounded-xl bg-dark-card border border-dark-border hover:border-accent-rose hover:text-accent-rose transition-colors text-dark-textMuted"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD VIEWPORT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        
        {/* STUDENT PORTAL */}
        {role === 'student' && studentData && (
          <div className="space-y-6">
            
            {/* Row 1: Academic DNA (Radar) & Metrics */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Academic DNA Profile Chart Card */}
              <div className="lg:col-span-2 glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
                <div className="flex justify-between items-center border-b border-dark-border/40 pb-3">
                  <div>
                    <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-accent-purple" />
                      Academic Genome Profile
                    </h2>
                    <p className="text-xs text-dark-textMuted">Genetic breakdown of core cognitive subjects.</p>
                  </div>
                  <div className="flex items-center gap-1 bg-accent-purple/10 px-2.5 py-1 rounded-full text-accent-purple text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    DNA Ready
                  </div>
                </div>
                {studentData.dna && <AcademicGenome initialGenes={studentData.dna} />}
              </div>

              {/* Performance Cards */}
              <div className="space-y-4">
                
                {/* Stats Widget */}
                <div className="glass-panel rounded-2xl p-5 border border-dark-border grid grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-dark-card border border-dark-border/40">
                    <div className="text-xs text-dark-textMuted">Mock Exam Avg</div>
                    <div className="text-2xl font-bold text-accent-cyan mt-1">{studentData.performance?.mockScore}%</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-dark-card border border-dark-border/40">
                    <div className="text-xs text-dark-textMuted">Class Attendance</div>
                    <div className="text-2xl font-bold text-accent-emerald mt-1">{studentData.performance?.attendance}%</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-dark-card border border-dark-border/40">
                    <div className="text-xs text-dark-textMuted">Study Hours/Day</div>
                    <div className="text-2xl font-bold text-accent-purple mt-1">{studentData.performance?.studyHours} hrs</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-dark-card border border-dark-border/40">
                    <div className="text-xs text-dark-textMuted">Academic Health</div>
                    <div className="text-2xl font-bold text-accent-emerald mt-1">Excellent</div>
                  </div>
                </div>

                {/* Exam Predictor Model Tool */}
                <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
                  <h3 className="text-md font-bold text-dark-text flex items-center gap-2">
                    <Activity className="w-4 h-4 text-accent-cyan" />
                    Exam Prediction Engine
                  </h3>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={examHrs}
                        onChange={(e) => setExamHrs(e.target.value)}
                        placeholder="Study Hrs/Day"
                        className="w-full bg-dark-card border border-dark-border focus:outline-none focus:border-accent-cyan rounded-lg px-3 py-2 text-xs text-dark-text"
                      />
                      <button
                        onClick={predictExamScore}
                        disabled={isPredictingExam}
                        className="whitespace-nowrap px-4 py-2 bg-accent-cyan text-white rounded-lg text-xs font-semibold hover:bg-accent-cyan/95 transition-all"
                      >
                        {isPredictingExam ? 'Model...' : 'Predict Grade'}
                      </button>
                    </div>

                    {examPrediction && (
                      <div className="p-3 bg-accent-cyan/5 rounded-xl border border-accent-cyan/20 grid grid-cols-2 gap-2 text-center">
                        <div>
                          <div className="text-[10px] text-dark-textMuted uppercase">Predicted Grade</div>
                          <div className="text-lg font-bold text-accent-cyan">{examPrediction.predicted_score}%</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-dark-textMuted uppercase">Model Confidence</div>
                          <div className="text-lg font-bold text-accent-purple">{examPrediction.confidence}%</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </section>

            {/* Row 2: Knowledge Gaps Diagnosis Trees */}
            <section className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
              <div>
                <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-accent-cyan" />
                  Knowledge Gap Diagnostic Analyzer
                </h2>
                <p className="text-xs text-dark-textMuted">Traverses database prerequisites to diagnose roots of weak topics.</p>
              </div>
              <KnowledgeGapTree />
            </section>

            {/* Row 3: Learning Twin Performance Simulation */}
            <section className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
              <div>
                <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                  <Activity className="w-5 h-5 text-accent-blue" />
                  Digital Learning Twin Simulator
                </h2>
                <p className="text-xs text-dark-textMuted">Extrapolates score trajectory trends across various hours of daily revision.</p>
              </div>
              <LearningTwin 
                initialAttendance={studentData.performance?.attendance || 90} 
                initialMockScore={studentData.performance?.mockScore || 80}
                token={token}
              />
            </section>

            {/* Row 4: AI Tutor Chat & Study Planner */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Left Column: AI Tutor */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-dark-text flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-accent-purple" />
                  Personalized AI Chat Tutor
                </h3>
                <AITutorChat />
              </div>

              {/* Right Column: Study Plans & Decay */}
              <div className="space-y-6">
                
                {/* Adaptive Study Planner */}
                <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
                  <h3 className="text-md font-bold text-dark-text flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-accent-emerald" />
                    Adaptive Study Planner Tasks
                  </h3>
                  <div className="space-y-2">
                    {studentData.studyPlan?.map((task: Task, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-dark-card border border-dark-border/40 rounded-xl">
                        <div className="flex items-center gap-2.5">
                          <input 
                            type="checkbox" 
                            defaultChecked={task.completed} 
                            className="rounded border-dark-border text-accent-emerald focus:ring-0 w-4 h-4" 
                          />
                          <span className={`text-sm ${task.completed ? 'line-through text-dark-textMuted' : 'text-dark-text font-medium'}`}>
                            {task.topic}
                          </span>
                        </div>
                        <span className="text-xs font-semibold bg-dark-cardMuted px-2 py-0.5 rounded text-dark-textMuted border border-dark-border/40">
                          {task.hours} hr
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Knowledge Decay (Forgetting Curve) */}
                <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
                  <h3 className="text-md font-bold text-dark-text flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-accent-rose" />
                    Knowledge Decay Predictor (Forgetting Curves)
                  </h3>
                  <div className="space-y-3">
                    {decayProfiles.map((prof, pIdx) => (
                      <div key={pIdx} className="p-3 bg-dark-card border border-dark-border/50 rounded-xl flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-dark-text">{prof.topic}</div>
                          <div className="text-xs text-dark-textMuted mt-0.5">Studied {prof.daysAgo} days ago | {prof.recommendation}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-dark-textMuted">Retention</div>
                          <div className={`text-lg font-black ${
                            prof.retention < 25 ? 'text-accent-rose' : 
                            prof.retention < 60 ? 'text-accent-amber' : 'text-accent-emerald'
                          }`}>{prof.retention}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Career Genome Predictor */}
                <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-bold text-dark-text flex items-center gap-2">
                      <Award className="w-4 h-4 text-accent-cyan" />
                      AI Career Genome Recommender
                    </h3>
                    <button
                      onClick={predictCareerGenome}
                      disabled={isPredictingCareer}
                      className="px-3 py-1 bg-accent-purple hover:bg-accent-purple/90 text-white font-semibold rounded-lg text-xs transition-colors"
                    >
                      {isPredictingCareer ? 'Running...' : 'Run Career Predictor'}
                    </button>
                  </div>

                  {careerPath.length > 0 && (
                    <div className="space-y-2.5">
                      {careerPath.slice(0, 3).map((cp, cIdx) => (
                        <div key={cIdx} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-dark-text">{cp.career}</span>
                            <span className="text-accent-cyan">{cp.fit_score}% Fit</span>
                          </div>
                          <div className="w-full bg-dark-border rounded-full h-1.5">
                            <div className="bg-gradient-to-r from-accent-blue to-accent-cyan h-1.5 rounded-full" style={{ width: `${cp.fit_score}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </section>

          </div>
        )}

        {/* TEACHER PORTAL */}
        {role === 'teacher' && teacherData && (
          <div className="space-y-6">
            
            {/* Header Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center space-y-1">
                <div className="text-xs text-dark-textMuted uppercase font-bold">Class Size</div>
                <div className="text-3xl font-extrabold text-accent-blue">{teacherData.totalStudents} Students</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center space-y-1">
                <div className="text-xs text-dark-textMuted uppercase font-bold">Weakest Class Concept</div>
                <div className="text-xl font-extrabold text-accent-rose">{teacherData.weakConcepts?.[0]?.concept}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center space-y-1">
                <div className="text-xs text-dark-textMuted uppercase font-bold">Class Average Grade</div>
                <div className="text-3xl font-extrabold text-accent-emerald">79.4%</div>
              </div>
            </div>

            {/* Class Genome & Risk Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Aggregated Class Genome */}
              <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
                <h3 className="text-lg font-bold text-dark-text">Aggregated Class Genome</h3>
                <p className="text-xs text-dark-textMuted">Average academic genes across all enrolled class students.</p>
                {teacherData.classGenome && <AcademicGenome initialGenes={teacherData.classGenome} />}
              </div>

              {/* Student Risk List */}
              <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-dark-text flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-accent-rose" />
                    Student Dropout & Failure Risk Alerts
                  </h3>
                  <p className="text-xs text-dark-textMuted mb-4">Flags students with critical drops in attendance or mock exam performance.</p>
                  
                  <div className="space-y-3">
                    {teacherData.riskStudents?.map((rs: any, idx: number) => (
                      <div key={idx} className="p-3 bg-dark-card border border-dark-border rounded-xl flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-dark-text">{rs.name}</div>
                          <div className="text-xs text-dark-textMuted">Attendance: {rs.attendance}% | Mock Score: {rs.mockScore}%</div>
                        </div>
                        <span className={`text-[10px] uppercase font-black px-2.5 py-1 rounded-full ${
                          rs.riskLevel === 'High' ? 'bg-accent-rose/15 text-accent-rose border border-accent-rose/25' :
                          rs.riskLevel === 'Medium' ? 'bg-accent-amber/15 text-accent-amber border border-accent-amber/25' :
                          'bg-accent-emerald/15 text-accent-emerald border border-accent-emerald/25'
                        }`}>
                          {rs.riskLevel} Risk
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button className="w-full mt-4 py-2.5 border border-dashed border-dark-border text-xs text-dark-textMuted hover:text-accent-blue hover:border-accent-blue/30 rounded-xl transition-all">
                  Notify Parents of High Risk Students
                </button>
              </div>

            </div>

            {/* AI Generated Exam Questions Form */}
            <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
              <h3 className="text-lg font-bold text-dark-text flex items-center gap-2">
                <FileText className="w-5 h-5 text-accent-cyan" />
                AI Exam Question & MCQ Generator
              </h3>
              
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px] space-y-1.5">
                  <label className="text-xs text-dark-textMuted">Select Course Subject</label>
                  <select 
                    value={qaSubject} 
                    onChange={(e) => setQaSubject(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border focus:outline-none rounded-lg px-3 py-2 text-sm text-dark-text"
                  >
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Database Management Systems">Database Management Systems</option>
                  </select>
                </div>

                <div className="w-[150px] space-y-1.5">
                  <label className="text-xs text-dark-textMuted">Question Format</label>
                  <select 
                    value={qaType} 
                    onChange={(e) => setQaType(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border focus:outline-none rounded-lg px-3 py-2 text-sm text-dark-text"
                  >
                    <option value="MCQ">MCQs (Multiple Choice)</option>
                    <option value="theory">Theory Questions</option>
                    <option value="coding">Coding challenges</option>
                  </select>
                </div>

                <button
                  onClick={generateTeacherQA}
                  disabled={isGeneratingQA}
                  className="px-6 py-2 bg-gradient-to-r from-accent-blue to-accent-cyan text-white font-semibold text-sm rounded-lg hover:scale-[1.01] transition-all"
                >
                  {isGeneratingQA ? 'AI Generating...' : 'Generate Questions'}
                </button>
              </div>

              {/* Generated results rendering */}
              {generatedQuestions.length > 0 && (
                <div className="p-4 bg-dark-card border border-dark-border rounded-xl space-y-4 mt-2">
                  <h4 className="text-sm font-bold text-accent-cyan border-b border-dark-border/40 pb-2">AI Generated Assessment Block</h4>
                  <div className="space-y-4">
                    {generatedQuestions.map((q, qIdx) => (
                      <div key={qIdx} className="space-y-2 text-sm">
                        <div className="font-semibold text-dark-text">Q{qIdx+1}. {q.q}</div>
                        {q.options && (
                          <div className="grid grid-cols-2 gap-2 pl-4">
                            {q.options.map((opt: string, oIdx: number) => (
                              <div key={oIdx} className="p-2 rounded bg-dark-cardMuted/30 border border-dark-border/30 text-xs">
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}
                        {q.answer && (
                          <div className="text-xs text-accent-emerald font-semibold pl-4">Correct Answer: {q.answer}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* PARENT PORTAL */}
        {role === 'parent' && parentData && (
          <div className="space-y-6">
            <div className="glass-panel rounded-2xl p-5 border border-dark-border flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-dark-text">Parent Progress Portal</h2>
                <p className="text-sm text-dark-textMuted mt-1">Monitoring Academic Genome for student: <strong className="text-accent-cyan">{parentData.studentName}</strong></p>
              </div>
              <div className="text-xs bg-accent-blue/10 border border-accent-blue/20 text-accent-blue px-3 py-1.5 rounded-full font-semibold">
                Linked Account: Active
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Aggregated Performance */}
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center space-y-2">
                <div className="text-xs uppercase font-bold text-dark-textMuted">Class Attendance</div>
                <div className="text-4xl font-extrabold text-accent-emerald">{parentData.performance?.attendance}%</div>
                <p className="text-xs text-dark-textMuted">Safe bracket (&gt;75% requirement)</p>
              </div>

              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center space-y-2">
                <div className="text-xs uppercase font-bold text-dark-textMuted">Current Score Grade</div>
                <div className="text-4xl font-extrabold text-accent-cyan">{parentData.performance?.mockScore}%</div>
                <p className="text-xs text-dark-textMuted">Average across internal evaluations</p>
              </div>

              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center space-y-2">
                <div className="text-xs uppercase font-bold text-dark-textMuted">Placement Prediction Forecast</div>
                <div className="text-4xl font-extrabold text-accent-purple">93%</div>
                <p className="text-xs text-dark-textMuted">Highly Ready for IT Sector round</p>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
              <h3 className="text-lg font-bold text-dark-text">Alex's Academic DNA</h3>
              {parentData.dna && <AcademicGenome initialGenes={parentData.dna} />}
            </div>
          </div>
        )}

        {/* ADMIN PORTAL */}
        {role === 'admin' && adminData && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center">
                <div className="text-xs text-dark-textMuted uppercase font-bold">Total Enrolled Students</div>
                <div className="text-3xl font-extrabold text-accent-blue mt-1">{adminData.totalStudents}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center">
                <div className="text-xs text-dark-textMuted uppercase font-bold">Total Staff / Faculty</div>
                <div className="text-3xl font-extrabold text-accent-cyan mt-1">{adminData.totalTeachers}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center">
                <div className="text-xs text-dark-textMuted uppercase font-bold">Placement Ready</div>
                <div className="text-3xl font-extrabold text-accent-emerald mt-1">{adminData.placementStats?.ready}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 border border-dark-border text-center">
                <div className="text-xs text-dark-textMuted uppercase font-bold">Training Required</div>
                <div className="text-3xl font-extrabold text-accent-amber mt-1">{adminData.placementStats?.trainingRequired}</div>
              </div>
            </div>

            {/* Department stats */}
            <div className="glass-panel rounded-2xl p-5 border border-dark-border space-y-4">
              <h3 className="text-lg font-bold text-dark-text">College Department Analysis</h3>
              <p className="text-xs text-dark-textMuted">Overview of students and average score indexes by academic branch.</p>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-dark-text border-collapse">
                  <thead>
                    <tr className="border-b border-dark-border text-dark-textMuted text-xs uppercase">
                      <th className="py-3 px-4">Department Branch</th>
                      <th className="py-3 px-4">Enrolled Students</th>
                      <th className="py-3 px-4">Performance Index</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminData.departments?.map((dept: any, idx: number) => (
                      <tr key={idx} className="border-b border-dark-border/40 hover:bg-dark-card/45 transition-colors">
                        <td className="py-3.5 px-4 font-semibold">{dept.name}</td>
                        <td className="py-3.5 px-4">{dept.studentsCount} Students</td>
                        <td className="py-3.5 px-4 font-bold text-accent-cyan">{dept.averageScore}%</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            dept.averageScore >= 80 ? 'bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/20' : 'bg-accent-amber/10 text-accent-amber border border-accent-amber/20'
                          }`}>
                            {dept.averageScore >= 80 ? 'Excellent' : 'Average'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-auto py-6 border-t border-dark-border/45 bg-[#090D18]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between text-xs text-dark-textMuted gap-4">
          <div>© 2026 AI Knowledge DNA Platform. All Rights Reserved.</div>
          <div className="flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-accent-cyan" />
            Vite + React Core Engine | FastAPI AI Engine Gateway
          </div>
        </div>
      </footer>
    </div>
  );
}
