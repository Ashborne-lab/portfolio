'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import dynamic from 'next/dynamic';
import Dock from '@/components/Dock';
import DraggableWindow from '@/components/DraggableWindow';
import ProfileApp from '@/components/apps/ProfileApp';
import ExperienceApp from '@/components/apps/ExperienceApp';
import ProjectsApp from '@/components/apps/ProjectsApp';
import TechStackApp from '@/components/apps/TechStackApp';
import LoadingScreen from '@/components/LoadingScreen';
import ConnectStation from '@/components/ConnectStation';

// Dynamic import for 3D components to avoid SSR issues
const NeuralBrain = dynamic(() => import('@/components/NeuralBrain'), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-[#050505]" />,
});

export type AppType = 'profile' | 'experience' | 'projects' | 'techstack';

interface OpenWindow {
  id: string;
  type: AppType;
  zIndex: number;
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [openWindows, setOpenWindows] = useState<OpenWindow[]>([]);
  const [highestZIndex, setHighestZIndex] = useState(100);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Use window-based scroll (no target ref needed)
  const { scrollYProgress } = useScroll();

  // Update scroll progress state for passing to components
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setScrollProgress(latest);
  });

  // Transform scroll progress for various animations
  const desktopOpacity = useTransform(scrollYProgress, [0, 0.3, 0.5], [1, 1, 0]);
  const dockY = useTransform(scrollYProgress, [0, 0.3, 0.5], [0, 0, 100]);
  const dockOpacity = useTransform(scrollYProgress, [0, 0.3, 0.5], [1, 1, 0]);
  const connectOpacity = useTransform(scrollYProgress, [0.4, 0.6, 1], [0, 1, 1]);
  const connectY = useTransform(scrollYProgress, [0.4, 0.6], [100, 0]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const openApp = (type: AppType) => {
    const existingWindow = openWindows.find((w) => w.type === type);
    if (existingWindow) {
      bringToFront(existingWindow.id);
      return;
    }

    const newZIndex = highestZIndex + 1;
    const newWindow: OpenWindow = {
      id: `${type}-${Date.now()}`,
      type,
      zIndex: newZIndex,
    };
    setHighestZIndex(newZIndex);
    setOpenWindows((prev) => [...prev, newWindow]);
  };

  const closeWindow = (id: string) => {
    setOpenWindows((prev) => prev.filter((w) => w.id !== id));
  };

  const bringToFront = (id: string) => {
    const newZIndex = highestZIndex + 1;
    setHighestZIndex(newZIndex);
    setOpenWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: newZIndex } : w))
    );
  };

  const getAppComponent = (type: AppType) => {
    switch (type) {
      case 'profile':
        return <ProfileApp />;
      case 'experience':
        return <ExperienceApp />;
      case 'projects':
        return <ProjectsApp />;
      case 'techstack':
        return <TechStackApp />;
      default:
        return null;
    }
  };

  const getAppTitle = (type: AppType) => {
    switch (type) {
      case 'profile':
        return 'Profile.exe';
      case 'experience':
        return 'Terminal://Experience';
      case 'projects':
        return 'Projects/';
      case 'techstack':
        return 'TechStack.sys';
      default:
        return 'Window';
    }
  };

  const scrollToConnect = () => {
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth'
    });
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="relative bg-[#050505]">
      {/* 3D Neural Brain Background - Fixed, non-interactive */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <NeuralBrain scrollProgress={scrollProgress} />
      </div>

      {/* Windows Container - Fixed overlay for draggable windows */}
      <div className="fixed inset-0 z-30 pointer-events-none">
        <AnimatePresence>
          {openWindows.map((window, index) => (
            <div key={window.id} className="pointer-events-auto">
              <DraggableWindow
                id={window.id}
                title={getAppTitle(window.type)}
                zIndex={window.zIndex}
                onClose={() => closeWindow(window.id)}
                onFocus={() => bringToFront(window.id)}
                initialPosition={{
                  x: 150 + index * 40,
                  y: 100 + index * 40,
                }}
              >
                {getAppComponent(window.type)}
              </DraggableWindow>
            </div>
          ))}
        </AnimatePresence>
      </div>

      {/* Dock - Fixed at bottom, OUTSIDE sections to avoid stacking context issues */}
      <motion.div
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] pointer-events-auto"
        style={{ y: dockY, opacity: dockOpacity }}
      >
        <Dock
          onAppClick={openApp}
          openApps={openWindows.map((w) => w.type)}
          onScrollToConnect={scrollToConnect}
        />
      </motion.div>

      {/* Scroll indicator - Fixed, OUTSIDE sections */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        style={{ opacity: dockOpacity }}
        className="fixed bottom-32 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2 pointer-events-none"
      >
        <span className="text-white/30 text-xs font-mono">Scroll to connect</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-cyber-cyan"
          />
        </motion.div>
      </motion.div>

      {/* Section 1: WebOS Desktop */}
      <section className="relative min-h-screen z-10">
        <motion.div
          style={{ opacity: desktopOpacity }}
          className="relative min-h-screen pointer-events-none"
        >
          {/* Welcome hint when no windows open */}
          {openWindows.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
            >
              <motion.h1
                className="text-4xl md:text-6xl font-bold mb-4"
                animate={{
                  textShadow: [
                    '0 0 20px rgba(0, 255, 209, 0.5)',
                    '0 0 40px rgba(0, 255, 209, 0.8)',
                    '0 0 20px rgba(0, 255, 209, 0.5)',
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00FFD1] to-[#9D4EDD]">
                  NEURAL DESKTOP
                </span>
              </motion.h1>
              <p className="text-white/50 font-mono text-sm mb-8">
                Click on the dock icons below to explore
              </p>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-[#00FFD1]/50 text-2xl"
              >
                ↓
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </section>

      {/* Section 2: Connect Station */}
      <section className="relative min-h-screen z-[60] flex items-center justify-center py-20">
        <motion.div
          style={{ opacity: connectOpacity, y: connectY }}
          className="w-full px-4"
        >
          <ConnectStation onScrollToTop={scrollToTop} />
        </motion.div>
      </section>
    </div>
  );
}
