import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Zap, Target, TrendingUp } from 'lucide-react';

interface SimulationPoint {
  hours: number;
  expected_score: number;
}

interface LearningTwinProps {
  initialAttendance: number;
  initialMockScore: number;
  token: string;
}

export const LearningTwin: React.FC<LearningTwinProps> = ({ initialAttendance, initialMockScore, token }) => {
  const [attendance, setAttendance] = useState(initialAttendance);
  const [mockScore, setMockScore] = useState(initialMockScore);
  const [simulationData, setSimulationData] = useState<SimulationPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch from Node.js backend which coordinates with FastAPI Python models
      const response = await fetch('http://localhost:5000/api/student/simulate-twin', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.simulation) {
        // We modify the simulation curve locally to account for changes in the mockScore and attendance sliders
        const adjustedSimulation = data.simulation.map((pt: SimulationPoint) => {
          // Analytical shift based on slider modifications
          const mockDiff = mockScore - initialMockScore;
          const attDiff = attendance - initialAttendance;
          const shift = (mockDiff * 0.4) + (attDiff * 0.1) + (pt.hours * 0.2);
          const finalScore = Math.max(35, Math.min(100, Math.round(pt.expected_score + shift)));
          return {
            hours: pt.hours,
            expected_score: finalScore
          };
        });
        setSimulationData(adjustedSimulation);
      } else {
        throw new Error(data.message || 'Simulation failed');
      }
    } catch (err: any) {
      console.warn('Simulation API failed. Running offline fallback.', err);
      setError(err.message || 'Simulation endpoint offline');
      // Inline model calculation fallback
      const offlineSim = Array.from({ length: 10 }, (_, i) => {
        const hours = i + 1;
        const base = (mockScore * 0.5) + (attendance * 0.2) + 20;
        const curve = 10 * Math.log(hours + 1);
        return {
          hours,
          expected_score: Math.min(100, Math.round(base + curve))
        };
      });
      setSimulationData(offlineSim);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [attendance, mockScore]);

  // Find recommendations
  const getSimScore = (hrs: number) => {
    const pt = simulationData.find(d => d.hours === hrs);
    return pt ? pt.expected_score : 0;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Simulation Form Sliders */}
      <div className="lg:col-span-5 glass-panel rounded-2xl p-5 border border-dark-border flex flex-col justify-between">
        <div className="space-y-5">
          <div className="flex items-center gap-2 text-accent-cyan text-sm font-semibold uppercase tracking-wider">
            <Zap className="w-4 h-4" />
            Digital Twin Parameters
          </div>

          <p className="text-xs text-dark-textMuted leading-relaxed">
            The Digital Learning Twin is a virtual simulator of your academic profile. Slide values to model how behavior shifts alter your projected scores.
          </p>

          {error && (
            <div className="p-2.5 text-xs text-accent-rose bg-accent-rose/10 border border-accent-rose/25 rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Slider 1: Attendance */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-dark-text font-medium">Class Attendance</span>
                <span className="text-accent-blue font-bold">{attendance}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={attendance}
                onChange={(e) => setAttendance(parseInt(e.target.value))}
                className="w-full h-1 bg-dark-border rounded-lg appearance-none cursor-pointer accent-accent-blue"
              />
            </div>

            {/* Slider 2: Mock Exam Score */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-dark-text font-medium">Current Mock/Quiz Score</span>
                <span className="text-accent-cyan font-bold">{mockScore}%</span>
              </div>
              <input
                type="range"
                min="40"
                max="100"
                value={mockScore}
                onChange={(e) => setMockScore(parseInt(e.target.value))}
                className="w-full h-1 bg-dark-border rounded-lg appearance-none cursor-pointer accent-accent-cyan"
              />
            </div>
          </div>
        </div>

        {/* Expected score insights */}
        <div className="mt-6 pt-4 border-t border-dark-border/40 space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-blue/10 border border-accent-blue/20">
              <Target className="w-4 h-4 text-accent-blue" />
            </div>
            <div>
              <div className="text-xs text-dark-textMuted">Expected Score (2 hrs/day)</div>
              <div className="text-md font-bold text-dark-text">{getSimScore(2)}%</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-purple/10 border border-accent-purple/20">
              <TrendingUp className="w-4 h-4 text-accent-purple" />
            </div>
            <div>
              <div className="text-xs text-dark-textMuted">Optimized Score (4 hrs/day)</div>
              <div className="text-md font-bold text-accent-purple">{getSimScore(4)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulation Chart */}
      <div className="lg:col-span-7 glass-panel rounded-2xl p-5 border border-dark-border flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-semibold text-dark-text">Performance Twin Projection</h3>
          <p className="text-xs text-dark-textMuted mb-4">Regression curve plotting Expected Exam Grade relative to daily study hours.</p>
        </div>

        <div className="h-[250px] w-full mt-2">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center text-sm text-dark-textMuted">
              Running model simulations...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={simulationData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2C42" />
                <XAxis dataKey="hours" stroke="#9CA3AF" tick={{ fontSize: 10 }} label={{ value: 'Study Hours / Day', position: 'insideBottom', offset: -5, fill: '#9CA3AF', fontSize: 10 }} />
                <YAxis domain={[30, 100]} stroke="#9CA3AF" tick={{ fontSize: 10 }} label={{ value: 'Expected Grade (%)', angle: -90, position: 'insideLeft', fill: '#9CA3AF', fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#121824', borderColor: '#1F2C42', borderRadius: '8px' }}
                  labelFormatter={(h) => `Study: ${h} hrs/day`}
                />
                <Line
                  type="monotone"
                  dataKey="expected_score"
                  stroke="#06B6D4"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                  name="Expected Exam Score"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
