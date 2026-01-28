'use client';

import { motion, useDragControls, PanInfo } from 'framer-motion';
import { X, Minus, Maximize2 } from 'lucide-react';
import { useRef, useState, ReactNode } from 'react';

interface DraggableWindowProps {
  id: string;
  title: string;
  children: ReactNode;
  zIndex: number;
  onClose: () => void;
  onFocus: () => void;
  initialPosition?: { x: number; y: number };
}

export default function DraggableWindow({
  id,
  title,
  children,
  zIndex,
  onClose,
  onFocus,
  initialPosition = { x: 100, y: 100 },
}: DraggableWindowProps) {
  const dragControls = useDragControls();
  const constraintsRef = useRef<HTMLDivElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [position, setPosition] = useState(initialPosition);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 300);
  };

  const handleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  const startDrag = (event: React.PointerEvent) => {
    if (!isMaximized) {
      dragControls.start(event);
    }
  };

  return (
    <>
      {/* Invisible drag constraints */}
      <div
        ref={constraintsRef}
        className="fixed inset-4 pointer-events-none"
        style={{ zIndex: zIndex - 1 }}
      />

      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={
          isClosing
            ? { scale: 0.8, opacity: 0, y: -20 }
            : isMaximized
            ? { 
                scale: 1, 
                opacity: 1, 
                y: 0, 
                x: 20, 
                width: 'calc(100vw - 40px)', 
                height: 'calc(100vh - 140px)',
                top: 20,
                left: 0,
              }
            : { scale: 1, opacity: 1, y: 0 }
        }
        exit={{ scale: 0.8, opacity: 0, y: -20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        drag={!isMaximized}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={constraintsRef}
        dragElastic={0.1}
        onDragEnd={(_, info: PanInfo) => {
          setPosition((prev) => ({
            x: prev.x + info.offset.x,
            y: prev.y + info.offset.y,
          }));
        }}
        onMouseDown={onFocus}
        style={{
          zIndex,
          position: 'fixed',
          top: isMaximized ? 20 : initialPosition.y,
          left: isMaximized ? 20 : initialPosition.x,
        }}
        className={`
          glass-strong rounded-xl overflow-hidden shadow-glass
          ${isMaximized ? '' : 'w-[600px] max-w-[90vw]'}
        `}
      >
        {/* Title Bar */}
        <motion.div
          onPointerDown={startDrag}
          className="flex items-center justify-between px-4 py-3 bg-cyber-dark/50 
            border-b border-cyber-cyan/10 cursor-grab active:cursor-grabbing select-none"
        >
          <div className="flex items-center gap-3">
            {/* Window Controls */}
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleClose}
                className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 
                  flex items-center justify-center group transition-colors"
              >
                <X className="w-2 h-2 text-red-900 opacity-0 group-hover:opacity-100" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-400 
                  flex items-center justify-center group transition-colors"
              >
                <Minus className="w-2 h-2 text-yellow-900 opacity-0 group-hover:opacity-100" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleMaximize}
                className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 
                  flex items-center justify-center group transition-colors"
              >
                <Maximize2 className="w-2 h-2 text-green-900 opacity-0 group-hover:opacity-100" />
              </motion.button>
            </div>

            {/* Title */}
            <span className="font-mono text-sm text-cyber-cyan/80">{title}</span>
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-cyber-cyan"
            />
            <span className="text-xs text-white/40 font-mono">ACTIVE</span>
          </div>
        </motion.div>

        {/* Content */}
        <div className={`
          p-6 overflow-y-auto custom-scrollbar
          ${isMaximized ? 'h-[calc(100vh-200px)]' : 'max-h-[70vh]'}
        `}>
          {children}
        </div>

        {/* Resize handle (visual only for now) */}
        <div className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize">
          <svg
            className="w-full h-full text-cyber-cyan/30"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M22 22H20V20H22V22ZM22 18H20V16H22V18ZM18 22H16V20H18V22ZM22 14H20V12H22V14ZM18 18H16V16H18V18ZM14 22H12V20H14V22Z" />
          </svg>
        </div>
      </motion.div>
    </>
  );
}
