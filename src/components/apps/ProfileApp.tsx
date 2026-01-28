'use client';

import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';

const badges = [
  { name: "Dean's List", icon: '🏆', color: 'from-yellow-500 to-orange-500' },
  { name: 'CCNA Certified', icon: '🔐', color: 'from-blue-500 to-cyan-500' },
  { name: 'Java NPTEL', icon: '☕', color: 'from-red-500 to-orange-500' },
  { name: 'ML in Production', icon: '🤖', color: 'from-purple-500 to-pink-500' },
];

const stats = [
  { label: 'Projects', value: '5' },
  { label: 'Certifications', value: '5' },
  { label: 'Years Coding', value: '2+' },
];

// Bouncing particle component
interface BouncingParticleProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  index: number;
}

function BouncingParticle({ containerRef, index }: BouncingParticleProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const velocityRef = useRef({
    vx: (Math.random() - 0.5) * 4,
    vy: (Math.random() - 0.5) * 4,
  });
  const posRef = useRef({
    x: Math.random() * 100,
    y: Math.random() * 100,
  });

  useEffect(() => {
    const animate = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const width = rect.width - 12; // particle size offset
      const height = rect.height - 12;

      // Update position
      posRef.current.x += velocityRef.current.vx;
      posRef.current.y += velocityRef.current.vy;

      // Bounce off walls
      if (posRef.current.x <= 0 || posRef.current.x >= width) {
        velocityRef.current.vx *= -1;
        posRef.current.x = Math.max(0, Math.min(width, posRef.current.x));
      }
      if (posRef.current.y <= 0 || posRef.current.y >= height) {
        velocityRef.current.vy *= -1;
        posRef.current.y = Math.max(0, Math.min(height, posRef.current.y));
      }

      setPosition({ x: posRef.current.x, y: posRef.current.y });
    };

    const interval = setInterval(animate, 16); // ~60fps
    return () => clearInterval(interval);
  }, [containerRef]);

  const colors = ['#00FFD1', '#9D4EDD', '#FF6B6B'];

  return (
    <div
      className="absolute w-3 h-3 rounded-full pointer-events-none"
      style={{
        left: position.x,
        top: position.y,
        backgroundColor: colors[index % colors.length],
        boxShadow: `0 0 10px ${colors[index % colors.length]}, 0 0 20px ${colors[index % colors.length]}50`,
        zIndex: 0,
      }}
    />
  );
}

export default function ProfileApp() {
  const [typedText, setTypedText] = useState('');
  const [imageError, setImageError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const fullText = 'AI Engineer & Full-Stack Developer';

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index <= fullText.length) {
        setTypedText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div ref={containerRef} className="space-y-6 relative overflow-hidden">
      {/* Bouncing particles across entire container */}
      {[0, 1, 2, 3, 4].map((i) => (
        <BouncingParticle key={i} containerRef={containerRef} index={i} />
      ))}
      
      {/* Header Section */}
      <div className="text-center relative z-10">
        {/* Avatar with Glow Effect */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', duration: 0.8 }}
          className="relative w-32 h-32 mx-auto mb-4"
        >
          {/* Animated glow rings */}
          <motion.div
            className="absolute inset-0 rounded-full"
            animate={{
              boxShadow: [
                '0 0 20px rgba(0, 255, 209, 0.4), 0 0 40px rgba(0, 255, 209, 0.2), 0 0 60px rgba(157, 78, 221, 0.1)',
                '0 0 30px rgba(0, 255, 209, 0.6), 0 0 50px rgba(0, 255, 209, 0.3), 0 0 80px rgba(157, 78, 221, 0.2)',
                '0 0 20px rgba(0, 255, 209, 0.4), 0 0 40px rgba(0, 255, 209, 0.2), 0 0 60px rgba(157, 78, 221, 0.1)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          {/* Rotating gradient border */}
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-r from-cyber-cyan via-cyber-purple to-cyber-cyan"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            style={{ padding: '3px' }}
          >
            <div className="w-full h-full rounded-full bg-cyber-dark" />
          </motion.div>

          {/* Inner glow overlay */}
          <motion.div
            className="absolute inset-1 rounded-full opacity-30"
            style={{
              background: 'radial-gradient(circle at 30% 30%, rgba(0, 255, 209, 0.4), transparent 60%)'
            }}
            animate={{ opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* Profile image or fallback */}
          <motion.div
            className="absolute inset-1 rounded-full overflow-hidden bg-cyber-dark flex items-center justify-center cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {!imageError ? (
              <img
                src="/profile.jpeg"
                alt="Shivam Kumar"
                className="w-full h-full object-cover"
                style={{
                  transform: 'scale(1.25) translateX(-15px)',
                  objectPosition: 'center center'
                }}
                onError={() => setImageError(true)}
              />
            ) : (
              // Animated gradient avatar fallback
              <motion.div
                className="w-full h-full flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 255, 209, 0.3), rgba(157, 78, 221, 0.3))'
                }}
              >
                <motion.span
                  className="text-5xl"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  SK
                </motion.span>
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Name */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-bold text-white mb-1"
        >
          Shivam Kumar
        </motion.h2>

        {/* Typewriter Title */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-cyber-cyan font-mono text-sm h-5"
        >
          {typedText}
          <span className="animate-pulse">|</span>
        </motion.p>
      </div>

      {/* Education */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
        className="p-4 rounded-xl bg-white/5 border border-white/10 relative overflow-hidden z-10"
      >
        {/* Subtle animated gradient */}
        <motion.div
          className="absolute inset-0 opacity-10"
          style={{
            background: 'linear-gradient(45deg, transparent, rgba(0, 255, 209, 0.2), transparent)'
          }}
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
        />

        <div className="flex items-start gap-3 relative z-10">
          <span className="text-2xl">🎓</span>
          <div>
            <h3 className="text-white font-semibold">B.Tech Computer Science</h3>
            <p className="text-white/60 text-sm">Manipal University Jaipur</p>
            <div className="flex items-center gap-2 mt-2">
              <motion.span
                className="px-2 py-1 rounded-full bg-cyber-cyan/20 text-cyber-cyan text-xs font-mono"
                whileHover={{ scale: 1.05, boxShadow: '0 0 10px rgba(0, 255, 209, 0.5)' }}
              >
                CGPA: 9.47
              </motion.span>
              <motion.span
                className="px-2 py-1 rounded-full bg-cyber-purple/20 text-cyber-purple text-xs font-mono"
                whileHover={{ scale: 1.05, boxShadow: '0 0 10px rgba(157, 78, 221, 0.5)' }}
              >
                2023-2027
              </motion.span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-3 gap-3 relative z-10"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.7 + index * 0.1 }}
            whileHover={{
              scale: 1.05,
              boxShadow: '0 0 20px rgba(0, 255, 209, 0.3)',
              borderColor: 'rgba(0, 255, 209, 0.3)'
            }}
            className="p-3 rounded-xl bg-white/5 border border-white/10 text-center transition-all cursor-default"
          >
            <motion.div
              className="text-xl font-bold text-cyber-cyan"
              animate={{ textShadow: ['0 0 0px transparent', '0 0 10px rgba(0, 255, 209, 0.5)', '0 0 0px transparent'] }}
              transition={{ duration: 2, repeat: Infinity, delay: index * 0.3 }}
            >
              {stat.value}
            </motion.div>
            <div className="text-xs text-white/50">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Badges */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="space-y-2 relative z-10"
      >
        <h3 className="text-xs font-mono text-white/40 uppercase tracking-wider">
          Achievements
        </h3>
        <div className="flex flex-wrap gap-2">
          {badges.map((badge, index) => (
            <motion.div
              key={badge.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -2 }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r ${badge.color} bg-opacity-20 border border-white/10 cursor-default`}
            >
              <span>{badge.icon}</span>
              <span className="text-sm text-white font-medium">{badge.name}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Contact Links */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="flex justify-center gap-4 pt-4 border-t border-white/10 relative z-10"
      >
        {['GitHub', 'LinkedIn', 'Email'].map((link) => (
          <motion.button
            key={link}
            whileHover={{ scale: 1.1, color: '#00FFD1' }}
            whileTap={{ scale: 0.95 }}
            className="text-sm text-white/60 hover:text-cyber-cyan transition-colors"
          >
            {link}
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
