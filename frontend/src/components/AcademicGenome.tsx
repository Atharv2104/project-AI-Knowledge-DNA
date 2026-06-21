import React, { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Brain, Code, Binary, MessageSquare, Sparkles, Flame, CheckCircle, RefreshCw } from 'lucide-react';

interface Genes {
  logic: number;
  coding: number;
  memory: number;
  math: number;
  communication: number;
  creativity: number;
  consistency: number;
  problemSolving: number;
}

interface AcademicGenomeProps {
  initialGenes: Genes;
}

export const AcademicGenome: React.FC<AcademicGenomeProps> = ({ initialGenes }) => {
  const [genes, setGenes] = useState<Genes>(initialGenes);

  // Convert genes to Recharts format
  const chartData = [
    { subject: 'Logic Gene', value: genes.logic, fullMark: 100 },
    { subject: 'Coding Gene', value: genes.coding, fullMark: 100 },
    { subject: 'Memory Gene', value: genes.memory, fullMark: 100 },
    { subject: 'Math Gene', value: genes.math, fullMark: 100 },
    { subject: 'Comm Gene', value: genes.communication, fullMark: 100 },
    { subject: 'Creativity Gene', value: genes.creativity, fullMark: 100 },
    { subject: 'Consistency Gene', value: genes.consistency, fullMark: 100 },
    { subject: 'Problem Solving', value: genes.problemSolving, fullMark: 100 },
  ];

  const handleSliderChange = (gene: keyof Genes, val: number) => {
    setGenes(prev => ({
      ...prev,
      [gene]: val
    }));
  };

  const resetGenes = () => {
    setGenes(initialGenes);
  };

  const getGeneIcon = (name: string) => {
    switch (name) {
      case 'logic': return <Binary className="w-5 h-5 text-accent-blue" />;
      case 'coding': return <Code className="w-5 h-5 text-accent-cyan" />;
      case 'memory': return <Brain className="w-5 h-5 text-accent-purple" />;
      case 'math': return <Sparkles className="w-5 h-5 text-accent-amber" />;
      case 'communication': return <MessageSquare className="w-5 h-5 text-accent-emerald" />;
      case 'creativity': return <Sparkles className="w-5 h-5 text-accent-rose" />;
      case 'consistency': return <Flame className="w-5 h-5 text-accent-rose" />;
      default: return <CheckCircle className="w-5 h-5 text-accent-blue" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      {/* Radar Chart Visual */}
      <div className="lg:col-span-7 h-[350px] w-full flex items-center justify-center relative">
        <div className="absolute inset-0 bg-gradient-to-r from-accent-blue/5 to-accent-purple/5 rounded-full filter blur-3xl -z-10" />
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
            <PolarGrid stroke="#1F2C42" />
            <PolarAngleAxis dataKey="subject" stroke="#9CA3AF" tick={{ fontSize: 11, fontWeight: 500 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#1F2C42" tick={{ fill: '#6B7280' }} />
            <Radar
              name="Student DNA"
              dataKey="value"
              stroke="#8B5CF6"
              fill="#8B5CF6"
              fillOpacity={0.3}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Interactive Boost Sliders */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold text-accent-purple">DNA Simulation Controls</h3>
          <button 
            onClick={resetGenes} 
            className="flex items-center gap-1.5 text-xs text-dark-textMuted hover:text-accent-blue transition-colors px-2 py-1 bg-dark-cardMuted/50 rounded-lg border border-dark-border"
          >
            <RefreshCw className="w-3 h-3" />
            Reset DNA
          </button>
        </div>

        <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
          {Object.keys(genes).map((geneKey) => {
            const key = geneKey as keyof Genes;
            return (
              <div key={key} className="p-3 rounded-xl bg-dark-card border border-dark-border/50 space-y-1.5">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {getGeneIcon(key)}
                    <span className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  </div>
                  <span className="text-xs font-bold text-accent-cyan bg-accent-cyan/10 px-2 py-0.5 rounded-full">
                    {genes[key]}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={genes[key]}
                  onChange={(e) => handleSliderChange(key, parseInt(e.target.value))}
                  className="w-full h-1 bg-dark-border rounded-lg appearance-none cursor-pointer accent-accent-purple"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
