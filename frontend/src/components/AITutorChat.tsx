import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, BookOpen } from 'lucide-react';

interface Message {
  sender: 'ai' | 'user';
  text: string;
  timestamp: Date;
}

export const AITutorChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: "Hello Alex! I noticed you are struggling with Normalization Theory in Database Systems. Let's conquer it together! 🚀\n\nFirst Normal Form (1NF) requires that all attribute values be 'atomic' (single-valued) and that there be no repeating groups. Are you comfortable with 1NF, or should we walk through an example?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const quickReplies = [
    "Explain 1NF with an example",
    "I understand 1NF. Move to 2NF!",
    "What is the difference between 3NF and BCNF?"
  ];

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    // Append user message
    const userMsg: Message = {
      sender: 'user',
      text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    // Simulate AI response after 1 second
    setTimeout(() => {
      let aiResponse = "";
      const lower = text.toLowerCase();

      if (lower.includes('1nf') && lower.includes('example')) {
        aiResponse = "Great! Imagine an 'Employee' table where the 'Phone' column contains multiple phone numbers separated by commas: '555-0199, 555-0144'. This violates 1NF because the values are not atomic. To fix it, we split those numbers into separate rows or create a dedicated Phone table. Clear? 😊";
      } else if (lower.includes('2nf') || lower.includes('move to 2nf')) {
        aiResponse = "Awesome! 2NF requires: 1) The table is in 1NF. 2) No partial dependencies exist (i.e., every non-prime attribute must depend on the *entire* primary key, not just a part of it). This is relevant when you have composite primary keys. Ready for 3NF?";
      } else if (lower.includes('3nf') || lower.includes('bcnf')) {
        aiResponse = "Superb question. 3NF states that there must be no 'transitive dependencies' (non-prime attributes shouldn't determine other non-prime attributes). BCNF (Boyce-Codd Normal Form) is a stronger version where for every functional dependency X -> Y, X must be a super key. BCNF resolves anomalies that 3NF misses when there are overlapping composite candidate keys!";
      } else {
        aiResponse = "I hear you! Let's focus on database normalization. We can review 1NF, 2NF, 3NF, or talk about SQL joins. Where would you like to dive in?";
      }

      const aiMsg: Message = {
        sender: 'ai',
        text: aiResponse,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 1000);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="glass-panel rounded-2xl border border-dark-border h-[500px] flex flex-col justify-between overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-dark-border/50 bg-dark-card/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-accent-purple/10 border border-accent-purple/20">
            <Bot className="w-5 h-5 text-accent-purple" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-dark-text">Academic DNA Tutor</h4>
            <div className="text-[10px] text-accent-emerald flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-ping" />
              Online | Analyzing DBMS Normalization
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-dark-textMuted bg-dark-border/30 px-2.5 py-1 rounded-full border border-dark-border/30">
          <BookOpen className="w-3.5 h-3.5" />
          Weak Topic Assistance
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`p-2 rounded-xl border ${
              msg.sender === 'user' 
                ? 'bg-accent-blue/10 border-accent-blue/20 text-accent-blue' 
                : 'bg-accent-purple/10 border-accent-purple/20 text-accent-purple'
            }`}>
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            
            <div className={`max-w-[75%] p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line border ${
              msg.sender === 'user'
                ? 'bg-dark-cardMuted border-dark-border text-dark-text text-right'
                : 'bg-dark-card border-dark-border/60 text-dark-text'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Footer Controls */}
      <div className="p-4 border-t border-dark-border/50 bg-dark-card/50 space-y-3">
        {/* Quick Replies */}
        <div className="flex flex-wrap gap-2">
          {quickReplies.map((reply, rIdx) => (
            <button
              key={rIdx}
              onClick={() => handleSend(reply)}
              className="text-xs bg-dark-card border border-dark-border hover:border-accent-blue hover:text-accent-blue transition-colors px-3 py-1.5 rounded-full text-dark-textMuted font-medium"
            >
              {reply}
            </button>
          ))}
        </div>

        {/* Input Message Bar */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type a message or ask a database query..."
            className="flex-1 bg-dark-card border border-dark-border focus:border-accent-purple focus:outline-none rounded-xl px-4 py-3 text-sm text-dark-text"
          />
          <button
            type="submit"
            className="p-3 bg-gradient-to-r from-accent-blue to-accent-purple rounded-xl hover:scale-[1.03] transition-all text-white"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
