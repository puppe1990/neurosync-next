'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconMap } from '@/components/icons';
import { audio } from '@/lib/audio';
import type { Difficulty } from '@/lib/game/types';

interface ShapeStackProps {
  difficulty: Difficulty;
  onFinish: (score: number, accuracy: number, timeSpent: number) => void;
}

type Grid = boolean[][];

export default function ShapeStack({ difficulty, onFinish }: ShapeStackProps) {
  const [targetGrid, setTargetGrid] = useState<Grid>([]);
  const [compareGrid, setCompareGrid] = useState<Grid>([]);
  const [isSame, setIsSame] = useState(false);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(
    difficulty === 'EASY' ? 45 : difficulty === 'HARD' ? 25 : difficulty === 'CHAMPION' ? 20 : 30,
  );
  const [startTime] = useState(Date.now());
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const rotateGrid = (grid: Grid): Grid => {
    const size = grid.length;
    const newGrid = Array.from({ length: size }, () => Array(size).fill(false));
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        newGrid[c][size - 1 - r] = grid[r][c];
      }
    }
    return newGrid;
  };

  const gridsMatch = (g1: Grid, g2: Grid) => g1.every((row, r) => row.every((cell, c) => cell === g2[r][c]));

  const generateChallenge = useCallback(() => {
    const dynamicFactor = Math.floor(score / 150);
    const size = difficulty === 'EASY' && dynamicFactor < 4 ? 3 : difficulty === 'CHAMPION' || dynamicFactor >= 4 ? 4 : 3;
    const grid: Grid = Array.from({ length: size }, () => Array(size).fill(false));

    const baseBlocks = difficulty === 'EASY' ? 3 : difficulty === 'NORMAL' ? 4 : difficulty === 'HARD' ? 5 : 6;
    const blockCount = Math.min(size * size - 1, baseBlocks + dynamicFactor);

    let placed = 0;
    while (placed < blockCount) {
      const r = Math.floor(Math.random() * size);
      const c = Math.floor(Math.random() * size);
      if (!grid[r][c]) {
        grid[r][c] = true;
        placed += 1;
      }
    }

    const same = Math.random() > 0.5;
    let compare: Grid;

    if (same) {
      const rotations = Math.floor(Math.random() * 4);
      compare = grid;
      for (let i = 0; i < rotations; i += 1) compare = rotateGrid(compare);
    } else {
      compare = grid.map((row) => [...row]);
      let r = Math.floor(Math.random() * size);
      let c = Math.floor(Math.random() * size);
      compare[r][c] = !compare[r][c];

      let temp = grid;
      let actuallySame = false;
      for (let i = 0; i < 4; i += 1) {
        if (gridsMatch(temp, compare)) actuallySame = true;
        temp = rotateGrid(temp);
      }
      if (actuallySame) {
        generateChallenge();
        return;
      }
    }

    setTargetGrid(grid);
    setCompareGrid(compare);
    setIsSame(same);
    setFeedback(null);
  }, [difficulty, score]);

  useEffect(() => {
    generateChallenge();
  }, [generateChallenge]);

  useEffect(() => {
    if (timeLeft <= 0) {
      audio.playComplete();
      const totalAttempted = score / 15 + mistakes;
      const accuracy = totalAttempted > 0 ? score / 15 / totalAttempted : 0;
      onFinish(score, accuracy, Date.now() - startTime);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 5) audio.playTick();
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [mistakes, onFinish, score, startTime, timeLeft]);

  const handleAnswer = (answer: boolean) => {
    if (feedback) return;
    if (answer === isSame) {
      audio.playCorrect();
      setScore((current) => current + 15);
      setFeedback('correct');
      setTimeout(generateChallenge, 200);
      return;
    }

    audio.playWrong();
    setMistakes((current) => current + 1);
    setFeedback('wrong');
    setTimeout(() => setFeedback(null), 300);
  };

  const renderGrid = (grid: Grid) => (
    <div className="grid gap-1 rounded-lg bg-black p-1" style={{ gridTemplateColumns: `repeat(${grid.length}, minmax(0, 1fr))` }}>
      {grid.map((row, r) =>
        row.map((cell, c) => (
          <div key={`${r}-${c}`} className={`h-6 w-6 rounded-sm ${cell ? 'bg-brand-blue' : 'bg-gray-800'}`} />
        )),
      )}
    </div>
  );

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center">
      <div className="mb-8 flex w-full items-center justify-between">
        <div className="rounded-lg border-2 border-black bg-black px-4 py-2 text-white shadow-[4px_4px_0px_0px_rgba(37,99,235,1)]">
          <div className="flex items-center gap-2">
            <IconMap.Timer size={14} className="text-brand-gold" />
            <span className="text-xl font-black italic">{timeLeft}s</span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-black uppercase italic tracking-widest opacity-40">Pontos</span>
          <span className="text-2xl font-black text-brand-green">{score}</span>
        </div>
      </div>

      <div className="mb-6 flex h-10 w-full items-center justify-center border-b-4 border-black text-center text-sm font-black uppercase italic tracking-widest text-gray-900">
        SÃO IDÊNTICOS?
      </div>

      <div className="mb-10 flex w-full items-center justify-around gap-4">
        <motion.div key="target" className="rounded-2xl border-4 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          {renderGrid(targetGrid)}
        </motion.div>

        <div className="animate-pulse text-2xl font-black text-brand-orange">?</div>

        <motion.div
          key="compare"
          animate={{ x: feedback === 'wrong' ? [0, -5, 5, -5, 5, 0] : 0 }}
          className="rounded-2xl border-4 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
        >
          {renderGrid(compareGrid)}
        </motion.div>
      </div>

      <div className="grid w-full grid-cols-2 gap-4">
        <button
          onClick={() => handleAnswer(true)}
          className="rounded-2xl border-4 border-black bg-brand-green p-6 text-2xl font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none"
        >
          SIM
        </button>
        <button
          onClick={() => handleAnswer(false)}
          className="rounded-2xl border-4 border-black bg-brand-red p-6 text-2xl font-black uppercase text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none"
        >
          NÃO
        </button>
      </div>

      <AnimatePresence>
        {feedback === 'wrong' ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 text-xs font-black uppercase italic text-brand-red">
            Erro Cognitivo Detectado
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
