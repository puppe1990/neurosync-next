'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconMap } from '@/components/icons';
import type { IconName } from '@/components/icons';
import { audio } from '@/lib/audio';
import type { Difficulty } from '@/lib/game/types';

interface PatternPursuitProps {
  difficulty: Difficulty;
  onFinish: (score: number, accuracy: number, timeSpent: number) => void;
}

const POSSIBLE_ICONS = [
  'Brain',
  'Calculator',
  'Grid3X3',
  'Palette',
  'RotateCw',
  'Timer',
  'Target',
  'Zap',
  'Search',
  'History',
  'Trophy',
  'Settings',
  'X',
  'Check',
] as const;

export default function PatternPursuit({ difficulty, onFinish }: PatternPursuitProps) {
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(difficulty === 'EASY' ? 60 : difficulty === 'HARD' ? 30 : 45);
  const [grid, setGrid] = useState<{ icon: IconName; isTarget: boolean }[]>([]);
  const [startTime] = useState(Date.now());
  const [level, setLevel] = useState(1);

  const gridSize = useMemo(() => {
    if (level < 3) return 3;
    if (level < 8) return 4;
    if (level < 15) return 5;
    return 6;
  }, [level]);

  const generateGrid = useCallback(() => {
    const totalCells = gridSize * gridSize;
    const icons = [...POSSIBLE_ICONS];
    const mainIconIdx = Math.floor(Math.random() * icons.length);
    const mainIcon = icons[mainIconIdx];
    icons.splice(mainIconIdx, 1);
    const targetIcon = icons[Math.floor(Math.random() * icons.length)];

    const targetPos = Math.floor(Math.random() * totalCells);
    setGrid(
      Array.from({ length: totalCells }, (_, i) => ({
        icon: i === targetPos ? targetIcon : mainIcon,
        isTarget: i === targetPos,
      })),
    );
  }, [gridSize]);

  useEffect(() => {
    generateGrid();
  }, [generateGrid]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      const total = score + mistakes;
      const accuracy = total > 0 ? score / total : 0;
      onFinish(score, accuracy, Date.now() - startTime);
    }
  }, [mistakes, onFinish, score, startTime, timeLeft]);

  const handleCellClick = (index: number) => {
    if (grid[index].isTarget) {
      audio.playCorrect();
      setScore((current) => current + 10 * level);
      setLevel((current) => current + 1);
      generateGrid();
      return;
    }

    audio.playWrong();
    setMistakes((current) => current + 1);
    setScore((current) => Math.max(0, current - 5));
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center">
      <div className="mb-8 flex w-full items-center justify-between">
        <div className="rounded-lg border-2 border-black bg-black px-4 py-2 text-white shadow-[4px_4px_0px_0px_rgba(37,99,235,1)]">
          <div className="flex items-center gap-2">
            <IconMap.Timer size={14} className="text-brand-gold" />
            <span className="text-xl font-black italic">{timeLeft}s</span>
          </div>
        </div>
        <div className="rounded-lg border-4 border-black bg-brand-orange px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-2">
            <IconMap.Trophy size={14} className="text-white" />
            <span className="text-xl font-black italic text-white">SCORE: {score}</span>
          </div>
        </div>
      </div>

      <div
        className="grid aspect-square w-full gap-3 rounded-3xl border-4 border-black bg-gray-100 p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        <AnimatePresence mode="popLayout">
          {grid.map((cell, idx) => {
            const Icon = IconMap[cell.icon];
            return (
              <motion.button
                key={`${level}-${idx}`}
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 20 }}
                whileHover={{ scale: 1.05, backgroundColor: '#f3f4f6' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCellClick(idx)}
                className="flex items-center justify-center rounded-xl border-2 border-black bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-colors hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              >
                <Icon size={gridSize > 4 ? 24 : 32} className="text-gray-800" />
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="mt-8 text-center text-sm font-black uppercase text-gray-500">Nível: {level} • Encontre o intruso!</div>
    </div>
  );
}
