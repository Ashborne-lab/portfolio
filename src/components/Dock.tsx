'use client';

import { motion } from 'framer-motion';
import { User, Terminal, FolderOpen, Cpu, MessageCircle, LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { AppType } from '@/app/page';

interface DockProps {
  onAppClick: (type: AppType) => void;
  openApps: AppType[];
  onScrollToConnect?: () => void;
}

interface DockItem {
  type: AppType;
  icon: LucideIcon;
  label: string;
}

const dockItems: DockItem[] = [
  { type: 'profile', icon: User, label: 'Profile' },
  { type: 'experience', icon: Terminal, label: 'Experience' },
  { type: 'projects', icon: FolderOpen, label: 'Projects' },
  { type: 'techstack', icon: Cpu, label: 'Tech Stack' },
];

export default function Dock({ onAppClick, openApps, onScrollToConnect }: DockProps) {
  const [clickedIcon, setClickedIcon] = useState<AppType | null>(null);

  const handleClick = (type: AppType) => {
    setClickedIcon(type);
    onAppClick(type);
    setTimeout(() => setClickedIcon(null), 500);
  };

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
      className="glass-strong rounded-2xl px-4 py-3 flex items-center gap-2 gradient-border pointer-events-auto"
    >
      {dockItems.map((item, index) => {
        const isOpen = openApps.includes(item.type);
        const isClicked = clickedIcon === item.type;

        return (
          <motion.button
            key={item.type}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            whileHover={{ scale: 1.15, y: -8 }}
            whileTap={{ scale: 0.95 }}
            style={{ willChange: 'transform' }}
            onClick={() => handleClick(item.type)}
            className={`
                relative group w-14 h-14 rounded-xl flex items-center justify-center
                transition-all duration-150 cursor-pointer
                ${isOpen
                ? 'bg-gradient-to-br from-cyber-cyan/30 to-cyber-purple/30 glow-cyan'
                : 'bg-cyber-dark/50 hover:bg-cyber-dark/80'
              }
                ${isClicked ? 'dock-bounce' : ''}
              `}
          >
            {/* Glow effect on hover */}
            <motion.div
              className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150"
              style={{
                background: 'radial-gradient(circle at center, rgba(0, 255, 209, 0.3), transparent)',
              }}
            />

            {/* Icon */}
            <item.icon
              size={28}
              strokeWidth={1.5}
              className={`
                  relative z-10 transition-colors duration-150
                  ${isOpen ? 'text-cyber-cyan' : 'text-white/70 group-hover:text-cyber-cyan'}
                `}
            />

            {/* Active indicator */}
            {isOpen && (
              <motion.div
                layoutId={`indicator-${item.type}`}
                className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-cyber-cyan"
                style={{ boxShadow: '0 0 8px rgba(0, 255, 209, 0.8)' }}
              />
            )}

            {/* Tooltip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileHover={{ opacity: 1, y: 0 }}
              className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 
                  bg-cyber-dark/90 rounded-lg text-xs font-medium text-cyber-cyan
                  whitespace-nowrap pointer-events-none border border-cyber-cyan/20"
            >
              {item.label}
            </motion.div>

            {/* Particle burst on click */}
            {isClicked && (
              <ParticleBurst />
            )}
          </motion.button>
        );
      })}

      {/* Divider */}
      <div className="w-px h-10 bg-white/10 mx-1" />

      {/* Connect/Message button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.9 }}
        whileHover={{ scale: 1.15, y: -8 }}
        whileTap={{ scale: 0.95 }}
        style={{ willChange: 'transform' }}
        onClick={onScrollToConnect}
        className="relative group w-14 h-14 rounded-xl flex items-center justify-center
            transition-all duration-300 cursor-pointer
            bg-gradient-to-br from-cyber-purple/20 to-cyber-pink/20 
            hover:from-cyber-purple/40 hover:to-cyber-pink/40"
      >
        {/* Glow effect on hover */}
        <motion.div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle at center, rgba(157, 78, 221, 0.4), transparent)',
          }}
        />

        {/* Animated pulse ring */}
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-cyber-purple/50"
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ willChange: 'transform, opacity' }}
        />

        {/* Icon */}
        <MessageCircle
          size={28}
          strokeWidth={1.5}
          className="relative z-10 transition-colors duration-300 text-cyber-purple group-hover:text-cyber-pink"
        />

        {/* Tooltip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileHover={{ opacity: 1, y: 0 }}
          className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 
              bg-cyber-dark/90 rounded-lg text-xs font-medium text-cyber-purple
              whitespace-nowrap pointer-events-none border border-cyber-purple/20"
        >
          Connect
        </motion.div>
      </motion.button>
    </motion.div>
  );
}

function ParticleBurst() {
  const particles = Array.from({ length: 8 }, (_, i) => i);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {particles.map((i) => (
        <motion.div
          key={i}
          initial={{
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1
          }}
          animate={{
            x: Math.cos(i * Math.PI / 4) * 40,
            y: Math.sin(i * Math.PI / 4) * 40,
            scale: 0,
            opacity: 0,
          }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-cyber-cyan"
          style={{
            boxShadow: '0 0 6px rgba(0, 255, 209, 0.8)',
          }}
        />
      ))}
    </div>
  );
}
