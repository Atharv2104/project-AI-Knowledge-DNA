import React, { useState } from 'react';
import { Network, AlertCircle, AlertTriangle, CheckCircle, ArrowRight, HelpCircle } from 'lucide-react';

interface ConceptNode {
  id: string;
  name: string;
  status: 'missing' | 'weak' | 'mastered';
  rootCause?: string;
  remedy?: string;
}

interface TopicNode {
  id: string;
  name: string;
  concepts: ConceptNode[];
}

export const KnowledgeGapTree: React.FC = () => {
  const [selectedConcept, setSelectedConcept] = useState<ConceptNode | null>({
    id: 'db-norm-3nf',
    name: '3NF & BCNF Normalization',
    status: 'weak',
    rootCause: 'Weak foundation in transitive dependencies and prime attributes. Your Math Gene score indicates minor logical mapping delays.',
    remedy: 'Start with 1NF/2NF review in the AI Tutor. Practice functional dependency mapping matrices.'
  });

  const subjects: { name: string; topics: TopicNode[] }[] = [
    {
      name: 'Database Management Systems',
      topics: [
        {
          id: 'db-norm',
          name: 'Normalization Theory',
          concepts: [
            { id: 'db-norm-1nf', name: 'First Normal Form (1NF)', status: 'mastered' },
            { id: 'db-norm-2nf', name: 'Second Normal Form (2NF)', status: 'mastered' },
            { 
              id: 'db-norm-3nf', 
              name: '3NF & BCNF Normalization', 
              status: 'weak',
              rootCause: 'Weak foundation in transitive dependencies and prime attributes. Your Math Gene score indicates minor logical mapping delays.',
              remedy: 'Start with 1NF/2NF review in the AI Tutor. Practice functional dependency mapping matrices.'
            }
          ]
        },
        {
          id: 'db-transactions',
          name: 'Transaction Management',
          concepts: [
            { id: 'db-tx-acid', name: 'ACID Properties', status: 'mastered' },
            { 
              id: 'db-tx-concur', 
              name: 'Concurrency Control (Locking)', 
              status: 'missing',
              rootCause: 'Prerequisite logic not attended. Missed class on Two-Phase Locking (2PL).',
              remedy: 'Watch lecture snippet on Shared/Exclusive Locks and solve the 3 practice MCQs.'
            }
          ]
        }
      ]
    },
    {
      name: 'Artificial Intelligence',
      topics: [
        {
          id: 'ai-ann',
          name: 'Neural Networks',
          concepts: [
            { id: 'ai-ann-percept', name: 'Perceptron Model', status: 'mastered' },
            { 
              id: 'ai-ann-backprop', 
              name: 'Backpropagation Mechanics', 
              status: 'weak',
              rootCause: 'Low score in Partial Derivatives (Calculus Gene at 65%). Cannot trace loss gradient backward.',
              remedy: 'Open study planner for Calculus review. Complete derivatives exercises.'
            },
            { 
              id: 'ai-ann-trans', 
              name: 'Transformer Networks', 
              status: 'missing',
              rootCause: 'Advanced topic, not yet studied. Dependent on Attention Mechanisms.',
              remedy: 'Read AI Research Assistant suggestions on "Attention is All You Need" paper.'
            }
          ]
        }
      ]
    }
  ];

  const getStatusIcon = (status: 'missing' | 'weak' | 'mastered') => {
    switch (status) {
      case 'mastered':
        return <CheckCircle className="w-4 h-4 text-accent-emerald" />;
      case 'weak':
        return <AlertTriangle className="w-4 h-4 text-accent-amber" />;
      case 'missing':
        return <AlertCircle className="w-4 h-4 text-accent-rose" />;
    }
  };

  const getStatusStyle = (status: 'missing' | 'weak' | 'mastered', isSelected: boolean) => {
    let base = 'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ';
    if (isSelected) {
      if (status === 'mastered') return base + 'bg-accent-emerald/20 border-accent-emerald text-accent-emerald shadow-lg shadow-accent-emerald/5';
      if (status === 'weak') return base + 'bg-accent-amber/20 border-accent-amber text-accent-amber shadow-lg shadow-accent-amber/5';
      return base + 'bg-accent-rose/20 border-accent-rose text-accent-rose shadow-lg shadow-accent-rose/5';
    } else {
      if (status === 'mastered') return base + 'bg-dark-card border-dark-border text-dark-textMuted hover:bg-accent-emerald/5 hover:border-accent-emerald/30 hover:text-accent-emerald';
      if (status === 'weak') return base + 'bg-dark-card border-dark-border text-dark-text hover:bg-accent-amber/5 hover:border-accent-amber/30 hover:text-accent-amber';
      return base + 'bg-dark-card border-dark-border text-dark-text hover:bg-accent-rose/5 hover:border-accent-rose/30 hover:text-accent-rose';
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Knowledge Graph Tree Nodes */}
      <div className="xl:col-span-7 space-y-6">
        {subjects.map((subj, sIdx) => (
          <div key={sIdx} className="space-y-3">
            <h3 className="text-md font-bold text-accent-blue flex items-center gap-2 border-b border-dark-border/40 pb-2">
              <Network className="w-4 h-4" />
              {subj.name}
            </h3>
            <div className="space-y-4 pl-4 border-l border-dark-border/40">
              {subj.topics.map((topic, tIdx) => (
                <div key={tIdx} className="space-y-2 relative">
                  <div className="absolute -left-[17px] top-3 w-4 h-px bg-dark-border/40" />
                  <div className="text-sm font-semibold text-dark-text bg-dark-cardMuted/65 inline-block px-3 py-1 rounded-lg border border-dark-border/50">
                    {topic.name}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pl-4 pt-1">
                    {topic.concepts.map((concept, cIdx) => (
                      <div
                        key={cIdx}
                        onClick={() => setSelectedConcept(concept)}
                        className={getStatusStyle(concept.status, selectedConcept?.id === concept.id)}
                      >
                        {getStatusIcon(concept.status)}
                        <span className="truncate">{concept.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Root Cause Details Sidebar */}
      <div className="xl:col-span-5">
        <div className="glass-panel rounded-2xl p-5 border border-dark-border h-full flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-accent-cyan text-sm font-semibold uppercase tracking-wider mb-3">
              <HelpCircle className="w-4 h-4" />
              AI Diagnosis Engine
            </div>

            {selectedConcept ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-lg font-bold text-dark-text">{selectedConcept.name}</h4>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
                    <span>Status: </span>
                    <span className={`capitalize ${
                      selectedConcept.status === 'mastered' ? 'text-accent-emerald' : 
                      selectedConcept.status === 'weak' ? 'text-accent-amber' : 'text-accent-rose'
                    }`}>
                      {selectedConcept.status}
                    </span>
                  </div>
                </div>

                {selectedConcept.rootCause ? (
                  <div className="p-4 rounded-xl bg-dark-card border border-dark-border/50 space-y-2">
                    <h5 className="text-xs font-bold text-accent-rose uppercase tracking-wider">Root Cause Analysis</h5>
                    <p className="text-sm text-dark-textMuted leading-relaxed">
                      {selectedConcept.rootCause}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-dark-card border border-dark-border/30">
                    <p className="text-sm text-accent-emerald font-medium flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" />
                      Prerequisites fully matched. Concept is mastered.
                    </p>
                  </div>
                )}

                {selectedConcept.remedy && (
                  <div className="p-4 rounded-xl bg-accent-blue/5 border border-accent-blue/20 space-y-2">
                    <h5 className="text-xs font-bold text-accent-blue uppercase tracking-wider">AI Prescription</h5>
                    <p className="text-sm text-dark-textMuted leading-relaxed">
                      {selectedConcept.remedy}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-12 text-dark-textMuted">
                <Network className="w-12 h-12 text-dark-border mb-3 animate-pulse" />
                <p className="text-sm">Select any topic in the Knowledge Map to run AI Diagnosis</p>
              </div>
            )}
          </div>

          {selectedConcept && selectedConcept.status !== 'mastered' && (
            <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-accent-blue to-accent-purple hover:from-accent-blue/90 hover:to-accent-purple/90 text-sm font-semibold text-white transition-all shadow-lg shadow-accent-purple/20 hover:scale-[1.01]">
              Launch Personalized AI Tutor Study Session
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
