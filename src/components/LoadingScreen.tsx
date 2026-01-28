'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing neural network...');

  useEffect(() => {
    const statusMessages = [
      'Initializing neural network...',
      'Loading synaptic connections...',
      'Calibrating knowledge graph...',
      'Activating FedLoRA core...',
      'Establishing WebOS interface...',
      'System ready.',
    ];

    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + Math.random() * 15 + 5;
        if (newProgress >= 100) {
          clearInterval(interval);
          return 100;
        }
        return newProgress;
      });
    }, 300);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress < 20) setStatusText('Initializing neural network...');
    else if (progress < 40) setStatusText('Loading synaptic connections...');
    else if (progress < 60) setStatusText('Calibrating knowledge graph...');
    else if (progress < 80) setStatusText('Activating FedLoRA core...');
    else if (progress < 95) setStatusText('Establishing WebOS interface...');
    else setStatusText('System ready.');
  }, [progress]);

  return (
    <div className="fixed inset-0 bg-cyber-darker flex flex-col items-center justify-center z-[100]">
      {/* Animated Logo */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative mb-12"
      >
        {/* Outer ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="w-32 h-32 rounded-full border-2 border-cyber-cyan/30"
        />
        
        {/* Middle ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-2 border-cyber-purple/40"
        />
        
        {/* Inner glow */}
        <motion.div
          animate={{ 
            boxShadow: [
              '0 0 20px rgba(0, 255, 209, 0.5)',
              '0 0 40px rgba(0, 255, 209, 0.8)',
              '0 0 20px rgba(0, 255, 209, 0.5)',
            ]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-6 rounded-full bg-gradient-to-br from-cyber-cyan/20 to-cyber-purple/20"
        />
        
        {/* Core */}
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute inset-10 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple"
        />
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-3xl font-bold text-gradient mb-8"
      >
        NEURAL DESKTOP
      </motion.h1>

      {/* Progress Bar */}
      <div className="w-80 h-2 bg-cyber-dark rounded-full overflow-hidden mb-4">
        <motion.div
          className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-purple"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Status Text */}
      <motion.p
        key={statusText}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-mono text-sm text-cyber-cyan/70"
      >
        {statusText}
      </motion.p>

      {/* Progress Percentage */}
      <p className="font-mono text-xs text-white/40 mt-2">
        {Math.round(progress)}%
      </p>
    </div>
  );
}
