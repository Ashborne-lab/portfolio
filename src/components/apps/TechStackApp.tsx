'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface TechItem {
  name: string;
  category: string;
  level: number;
  color: string;
  icon?: string;
}

const techStack: TechItem[] = [
  // Languages
  { name: 'Python', category: 'Languages', level: 95, color: '#3776AB', icon: '🐍' },
  { name: 'TypeScript', category: 'Languages', level: 85, color: '#3178C6', icon: '📘' },
  { name: 'C++', category: 'Languages', level: 80, color: '#00599C', icon: '⚡' },
  { name: 'Java', category: 'Languages', level: 75, color: '#ED8B00', icon: '☕' },

  // AI/ML
  { name: 'PyTorch', category: 'AI/ML', level: 90, color: '#EE4C2C', icon: '🔥' },
  { name: 'TensorFlow', category: 'AI/ML', level: 85, color: '#FF6F00', icon: '🧠' },
  { name: 'Scikit-learn', category: 'AI/ML', level: 90, color: '#F7931E', icon: '📊' },
  { name: 'HuggingFace', category: 'AI/ML', level: 80, color: '#FFD21E', icon: '🤗' },

  // Web
  { name: 'React', category: 'Web', level: 85, color: '#61DAFB', icon: '⚛️' },
  { name: 'Next.js', category: 'Web', level: 80, color: '#FFFFFF', icon: '▲' },
  { name: 'FastAPI', category: 'Web', level: 85, color: '#009688', icon: '🚀' },
  { name: 'Node.js', category: 'Web', level: 75, color: '#339933', icon: '📦' },

  // Tools
  { name: 'Docker', category: 'Tools', level: 85, color: '#2496ED', icon: '🐳' },
  { name: 'Git', category: 'Tools', level: 90, color: '#F05032', icon: '📝' },
  { name: 'ROS2', category: 'Tools', level: 75, color: '#22314E', icon: '🤖' },
  { name: 'MongoDB', category: 'Tools', level: 80, color: '#47A248', icon: '🍃' },
];

const categories = ['Languages', 'AI/ML', 'Web', 'Tools'];

const categoryIcons: { [key: string]: string } = {
  'Languages': '💻',
  'AI/ML': '🧠',
  'Web': '🌐',
  'Tools': '🛠️',
};

const categoryGradients: { [key: string]: string } = {
  'Languages': 'from-blue-500 to-cyan-500',
  'AI/ML': 'from-orange-500 to-red-500',
  'Web': 'from-cyan-500 to-green-500',
  'Tools': 'from-purple-500 to-pink-500',
};

export default function TechStackApp() {
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const getTechByCategory = (category: string) =>
    techStack.filter(t => t.category === category);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-white/40 text-xs font-mono uppercase tracking-wider">
          Technology Stack
        </div>
        <div className="flex items-center gap-2 text-xs text-white/40 font-mono">
          <motion.span
            className="w-2 h-2 rounded-full bg-cyber-cyan"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          {techStack.length} technologies
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-2 gap-3">
        {categories.map((category, categoryIndex) => (
          <motion.div
            key={category}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: categoryIndex * 0.1 }}
            onMouseEnter={() => setHoveredCategory(category)}
            onMouseLeave={() => setHoveredCategory(null)}
            className={`
              relative p-4 rounded-xl bg-white/5 border border-white/10
              transition-all duration-300 overflow-hidden
              ${hoveredCategory === category ? 'border-white/20' : ''}
            `}
          >
            {/* Animated gradient background on hover */}
            <motion.div
              className={`absolute inset-0 bg-gradient-to-br ${categoryGradients[category]} opacity-0`}
              animate={{ opacity: hoveredCategory === category ? 0.1 : 0 }}
              transition={{ duration: 0.3 }}
            />

            {/* Category Header */}
            <div className="flex items-center gap-2 mb-3 relative z-10">
              <motion.span
                className="text-lg"
                animate={{
                  scale: hoveredCategory === category ? [1, 1.2, 1] : 1,
                  rotate: hoveredCategory === category ? [0, 10, -10, 0] : 0
                }}
                transition={{ duration: 0.5 }}
              >
                {categoryIcons[category]}
              </motion.span>
              <h3 className="text-sm font-semibold text-white">{category}</h3>
            </div>

            {/* Tech Grid */}
            <div className="grid grid-cols-2 gap-2 relative z-10">
              {getTechByCategory(category).map((tech, techIndex) => (
                <motion.div
                  key={tech.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + categoryIndex * 0.1 + techIndex * 0.05 }}
                  onMouseEnter={() => setHoveredTech(tech.name)}
                  onMouseLeave={() => setHoveredTech(null)}
                  whileHover={{
                    scale: 1.05,
                    y: -2,
                  }}
                  className="relative group cursor-default"
                >
                  {/* Hexagon-like card */}
                  <div
                    className={`
                      relative p-2 rounded-lg transition-all duration-300
                      border bg-cyber-dark/50
                      ${hoveredTech === tech.name
                        ? 'border-opacity-100'
                        : 'border-opacity-30'
                      }
                    `}
                    style={{
                      borderColor: hoveredTech === tech.name ? tech.color : 'rgba(255,255,255,0.1)',
                      boxShadow: hoveredTech === tech.name
                        ? `0 0 15px ${tech.color}40, inset 0 0 20px ${tech.color}10`
                        : 'none'
                    }}
                  >
                    {/* Animated glow on hover */}
                    {hoveredTech === tech.name && (
                      <motion.div
                        className="absolute inset-0 rounded-lg"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{
                          background: `radial-gradient(circle at center, ${tech.color}20, transparent 70%)`
                        }}
                      />
                    )}

                    <div className="flex items-center gap-2 relative z-10">
                      <span className="text-sm">{tech.icon}</span>
                      <span
                        className="text-xs font-medium truncate"
                        style={{
                          color: hoveredTech === tech.name ? tech.color : 'rgba(255,255,255,0.7)',
                          textShadow: hoveredTech === tech.name ? `0 0 10px ${tech.color}` : 'none'
                        }}
                      >
                        {tech.name}
                      </span>
                    </div>

                    {/* Skill level bar */}
                    <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${tech.level}%` }}
                        transition={{ delay: 0.5 + categoryIndex * 0.1 + techIndex * 0.05, duration: 0.8 }}
                        style={{ backgroundColor: tech.color }}
                      />
                    </div>

                    {/* Tooltip on hover */}
                    {hoveredTech === tech.name && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 
                          rounded bg-black/90 text-xs text-white whitespace-nowrap z-20
                          border border-white/10"
                      >
                        {tech.level}% proficiency
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Core Competencies */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="pt-4 border-t border-white/10 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono text-white/40 uppercase tracking-wider">
            Core Competencies
          </h3>
          <motion.div
            className="flex gap-1"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {[1, 2, 3].map(i => (
              <div key={i} className="w-1 h-1 rounded-full bg-cyber-cyan" />
            ))}
          </motion.div>
        </div>

        {[
          { name: 'Machine Learning', level: 92, color: '#00FFD1', icon: '🧠' },
          { name: 'Full-Stack Development', level: 85, color: '#9D4EDD', icon: '💻' },
          { name: 'Robotics & Embedded', level: 78, color: '#FF6B6B', icon: '🤖' },
          { name: 'System Design', level: 80, color: '#4ECDC4', icon: '📐' },
        ].map((skill, index) => (
          <motion.div
            key={skill.name}
            className="space-y-1 group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 + index * 0.1 }}
            whileHover={{ x: 5 }}
          >
            <div className="flex justify-between text-xs">
              <span className="text-white/70 flex items-center gap-2">
                <span>{skill.icon}</span>
                {skill.name}
              </span>
              <span className="text-white/40 font-mono group-hover:text-white/70 transition-colors">
                {skill.level}%
              </span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden relative">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${skill.level}%` }}
                transition={{ delay: 0.8 + index * 0.1, duration: 0.8, ease: 'easeOut' }}
                className="h-full rounded-full relative"
                style={{ backgroundColor: skill.color }}
              >
                {/* Animated shine effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3, delay: index * 0.5 }}
                />
              </motion.div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
