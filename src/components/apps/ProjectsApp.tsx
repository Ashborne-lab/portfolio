'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Github, ExternalLink, ChevronRight } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  techStack: string[];
  github?: string;
  live?: string;
  color: string;
}

const projects: Project[] = [
  {
    id: 'kg-rag',
    title: 'KG_RAG Framework',
    description: 'Domain-Agnostic Knowledge Graph RAG Framework for precise context retrieval and LLM integration.',
    highlights: [
      'Built heterogeneous data source integration pipeline',
      'Optimized graph traversal algorithms for efficient retrieval',
      'Enabled precise context retrieval for LLMs',
    ],
    techStack: ['TypeScript', 'Knowledge Graphs', 'RAG', 'LLMs'],
    github: 'https://github.com/Ashborne-lab/KG_RAG',
    color: 'from-cyan-500 to-blue-500',
  },
  {
    id: 'fedlora',
    title: 'FedLoRA Framework',
    description: 'Privacy-preserving federated learning with Low-Rank Adaptation for efficient distributed model training.',
    highlights: [
      'Reduced communication costs using LoRA adapters',
      'Implemented differential privacy mechanisms',
      'Achieved efficient federated training on distributed datasets',
    ],
    techStack: ['Python', 'PyTorch', 'Federated Learning', 'LoRA'],
    github: 'https://github.com/Ashborne-lab/FedLora/tree/main/FedLoRA',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'drug-disease',
    title: 'Drug-Disease Relation',
    description: 'NLP platform for extracting drug-disease relationships from biomedical literature using transformer models.',
    highlights: [
      'Fine-tuned BioBERT for medical entity classification',
      'Designed full-stack application to parse clinical research papers',
      'Identified pharmaceutical patterns for drug-disease relationship extraction',
    ],
    techStack: ['Python', 'Transformers', 'NLP', 'BioBERT', 'Streamlit'],
    github: '#',
    live: 'https://drugdiseaserelation.streamlit.app/',
    color: 'from-green-500 to-teal-500',
  },
  {
    id: 'autonomous-robot',
    title: 'Autonomous Line Follower',
    description: 'PID-controlled robot for complex navigation with real-time sensor data processing.',
    highlights: [
      'Engineered autonomous robot utilizing PID control algorithms',
      'Optimized sensor data processing for real-time trajectory adjustments',
      'Top 10 placement out of 50+ teams in university robotics competition',
    ],
    techStack: ['C++', 'Arduino', 'PID Control', 'Sensors'],
    github: '#',
    color: 'from-orange-500 to-red-500',
  },
  {
    id: 'train-buddy',
    title: 'Train Buddy',
    description: 'Innovative alternate ticketing method system to address unconfirmed train tickets for Indian railway passengers.',
    highlights: [
      'Developed solution for unconfirmed ticket problem',
      'Improved travel accessibility for railway passengers',
      'Built cross-platform application',
    ],
    techStack: ['Java', 'Android', 'Web'],
    github: '#',
    color: 'from-blue-500 to-indigo-500',
  },
];

export default function ProjectsApp() {
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-white/40 text-xs font-mono uppercase tracking-wider">
          Featured Projects
        </div>
        <div className="flex items-center gap-2 text-xs text-white/40 font-mono">
          <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse" />
          {projects.length} projects
        </div>
      </div>

      {/* Projects Grid */}
      <div className="space-y-3">
        {projects.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onMouseEnter={() => setHoveredProject(project.id)}
            onMouseLeave={() => setHoveredProject(null)}
            onClick={() => setSelectedProject(
              selectedProject === project.id ? null : project.id
            )}
            className={`
              relative p-4 rounded-xl cursor-pointer transition-all duration-300
              bg-white/5 border border-white/10
              ${hoveredProject === project.id ? 'border-cyber-cyan/30' : ''}
              ${selectedProject === project.id ? 'border-cyber-cyan/50 bg-white/10' : ''}
            `}
          >
            {/* Gradient accent */}
            <div
              className={`absolute top-0 left-0 right-0 h-1 rounded-t-xl bg-gradient-to-r ${project.color} 
                opacity-50 ${hoveredProject === project.id ? 'opacity-100' : ''} transition-opacity`}
            />

            {/* Header */}
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                {project.title}
                <motion.span
                  animate={{ x: hoveredProject === project.id ? 5 : 0 }}
                  className="text-cyber-cyan"
                >
                  <ChevronRight className="w-4 h-4" />
                </motion.span>
              </h3>
            </div>

            {/* Description */}
            <p className="text-white/60 text-sm mb-3 leading-relaxed">
              {project.description}
            </p>

            {/* Tech Stack */}
            <div className="flex flex-wrap gap-2 mb-3">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-1 text-xs font-mono rounded bg-cyber-cyan/10 
                    text-cyber-cyan border border-cyber-cyan/20"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Expandable highlights */}
            <motion.div
              initial={false}
              animate={{
                height: selectedProject === project.id ? 'auto' : 0,
                opacity: selectedProject === project.id ? 1 : 0,
              }}
              className="overflow-hidden"
            >
              <div className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-xs font-mono text-white/40 uppercase tracking-wider">
                  Highlights
                </p>
                <ul className="space-y-1">
                  {project.highlights.map((highlight, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-2 text-sm text-white/60"
                    >
                      <span className="text-cyber-cyan">▹</span>
                      {highlight}
                    </motion.li>
                  ))}
                </ul>

                {/* Action buttons */}
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/10">
                  {project.github && (
                    <motion.a
                      href={project.github}
                      onClick={(e) => e.stopPropagation()}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg
                        bg-white/5 hover:bg-white/10 border border-white/10 
                        hover:border-cyber-cyan/30 transition-all
                        text-sm text-white/70 hover:text-cyber-cyan"
                    >
                      <Github className="w-4 h-4" />
                      Code
                    </motion.a>
                  )}
                  {project.live && (
                    <motion.a
                      href={project.live}
                      onClick={(e) => e.stopPropagation()}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg
                        bg-cyber-cyan/10 hover:bg-cyber-cyan/20 border border-cyber-cyan/30
                        hover:border-cyber-cyan/50 transition-all
                        text-sm text-cyber-cyan"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Demo
                    </motion.a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <p className="text-center text-xs text-white/30 font-mono">
        Click to expand details
      </p>
    </div>
  );
}
