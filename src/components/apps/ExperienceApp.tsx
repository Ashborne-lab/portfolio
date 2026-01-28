'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const experiences = [
  {
    id: 'frugalx',
    company: 'FrugalX',
    role: 'AI Engineer Intern',
    period: 'Jan 2026 - Present',
    location: 'Remote',
    description: 'Hired to architect and build a Domain-Agnostic Knowledge Graph RAG Framework from the ground up.',
    highlights: [
      'Developed an integration pipeline for heterogeneous data sources to enable precise context retrieval for LLMs',
      'Architected scalable knowledge graph structure for domain-agnostic applications',
      'Conducted supplementary research to support engineering choices and optimize graph traversal algorithms',
    ],
    tech: ['TypeScript', 'Knowledge Graphs', 'RAG', 'LLMs'],
    color: 'cyber-cyan',
  },
];

const terminalLines = [
  { type: 'system', text: '[SYSTEM]: Initializing experience module...' },
  { type: 'success', text: '[OK]: Loading work history...' },
  { type: 'info', text: '[INFO]: 1 entry found' },
  { type: 'prompt', text: '> cat experience.json' },
];

export default function ExperienceApp() {
  const [activeExp, setActiveExp] = useState<string>('frugalx');
  const [visibleLines, setVisibleLines] = useState(0);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const lineInterval = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= terminalLines.length) {
          clearInterval(lineInterval);
          setTimeout(() => setShowContent(true), 300);
          return prev;
        }
        return prev + 1;
      });
    }, 200);

    return () => clearInterval(lineInterval);
  }, []);

  const activeExperience = experiences.find((e) => e.id === activeExp);

  return (
    <div className="space-y-4">
      {/* Terminal Header */}
      <div className="font-mono text-xs space-y-1">
        {terminalLines.slice(0, visibleLines).map((line, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`
              ${line.type === 'system' ? 'text-white/50' : ''}
              ${line.type === 'success' ? 'text-green-400' : ''}
              ${line.type === 'info' ? 'text-cyber-cyan' : ''}
              ${line.type === 'prompt' ? 'text-cyber-purple' : ''}
            `}
          >
            {line.text}
          </motion.div>
        ))}
      </div>

      {/* Experience Content */}
      {showContent && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Tab Navigation */}
          <div className="flex gap-2 border-b border-white/10 pb-2">
            {experiences.map((exp) => (
              <motion.button
                key={exp.id}
                onClick={() => setActiveExp(exp.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${activeExp === exp.id
                  ? `bg-${exp.color}/20 text-${exp.color} border border-${exp.color}/30`
                  : 'text-white/50 hover:text-white/80'
                  }`}
              >
                {exp.company}
              </motion.button>
            ))}
          </div>

          {/* Active Experience Card */}
          {activeExperience && (
            <motion.div
              key={activeExperience.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {activeExperience.role}
                  </h3>
                  <p className="text-cyber-cyan text-sm">{activeExperience.company}</p>
                </div>
                <div className="text-right text-xs text-white/50">
                  <p>{activeExperience.period}</p>
                  <p>{activeExperience.location}</p>
                </div>
              </div>

              {/* Description */}
              <p className="text-white/70 text-sm leading-relaxed">
                {activeExperience.description}
              </p>

              {/* Highlights */}
              <div className="space-y-2">
                <p className="text-xs font-mono text-white/40 uppercase tracking-wider">
                  Key Contributions
                </p>
                <ul className="space-y-2">
                  {activeExperience.highlights.map((highlight, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-2 text-sm text-white/60"
                    >
                      <span className="text-cyber-cyan mt-0.5">▹</span>
                      {highlight}
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                {activeExperience.tech.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 text-xs font-mono rounded bg-cyber-purple/10 text-cyber-purple border border-cyber-purple/20"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}
