'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { IconMap } from '@/components/icons';
import { audio } from '@/lib/audio';
import type { Difficulty } from '@/lib/game/types';

interface GridMemoryProps {
  difficulty: Difficulty;
  onFinish: (score: number, accuracy: number, timeSpent: number) => void;
}

type GameState = 'MEMORIZE' | 'PLAY' | 'FEEDBACK';

export default function GridMemory({ difficulty, onFinish }: GridMemoryProps) {
  const [level, setLevel] = useState(
    difficulty === 'EASY' ? 1 : difficulty === 'HARD' ? 3 : difficulty === 'CHAMPION' ? 5 : 2,
  );
  const [sequence, setSequence] = useState<number[]>([]);
  const [userSelection, setUserSelection] = useState<number[]>([]);
  const [gameState, setGameState] = useState<GameState>('MEMORIZE');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(
    difficulty === 'EASY' ? 90 : difficulty === 'HARD' ? 45 : difficulty === 'CHAMPION' ? 30 : 60,
  );
  const [startTime] = useState(Date.now());
  const [levelStartTime, setLevelStartTime] = useState(0);

  const gridSize = 16;

  const nextLevel = useCallback(() => {
    const newSequence: number[] = [];
    let count = 3 + Math.floor(level / 2);
    if (difficulty === 'HARD') count += 1;
    if (difficulty === 'CHAMPION') count += 2;
    count = Math.min(count, 12);

    while (newSequence.length < count) {
      const idx = Math.floor(Math.random() * gridSize);
      if (!newSequence.includes(idx)) newSequence.push(idx);
    }

    setSequence(newSequence);
    setUserSelection([]);
    setGameState('MEMORIZE');

    const memorizeTime = Math.max(1000, 2000 + level * 100 - Math.floor(level / 3) * 500);
    setTimeout(() => {
      setGameState('PLAY');
      setLevelStartTime(Date.now());
    }, memorizeTime);
  }, [difficulty, level]);

  useEffect(() => {
    nextLevel();
  }, [nextLevel]);

  useEffect(() => {
    if (timeLeft <= 0) {
      audio.playComplete();
      onFinish(score, score / (level * 5), Date.now() - startTime);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 5) audio.playTick();
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [level, onFinish, score, startTime, timeLeft]);

  const handleTileClick = (idx: number) => {
    if (gameState !== 'PLAY' || userSelection.includes(idx)) return;

    if (sequence.includes(idx)) {
      audio.playCorrect();
      const nextSelection = [...userSelection, idx];
      setUserSelection(nextSelection);

      if (nextSelection.length === sequence.length) {
        const timeTaken = Date.now() - levelStartTime;
        const isFast = timeTaken < 1500 + sequence.length * 100;
        const jump = isFast ? 2 : 1;

        setScore((current) => current + level * 10 * jump);
        setLevel((current) => Math.min(20, current + jump));
      }
      return;
    }

    audio.playWrong();
    setGameState('FEEDBACK');
    setTimeout(() => {
      setLevel((current) => Math.max(1, current - 1));
      nextLevel();
    }, 1000);
  };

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
          <span className="text-[10px] font-black uppercase italic tracking-widest opacity-40">Nível {level}</span>
          <span className="text-2xl font-black text-brand-blue">{score}</span>
        </div>
      </div>

      <div className="mb-6 flex h-10 w-full items-center justify-center border-b-4 border-black text-center text-sm font-black uppercase italic tracking-widest text-gray-900">
        {gameState === 'MEMORIZE' ? <motion.span initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>FOCO NO PADRÃO</motion.span> : null}
        {gameState === 'PLAY' ? <motion.span initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>RECUPERE O PADRÃO</motion.span> : null}
        {gameState === 'FEEDBACK' ? (
          <motion.span className="text-brand-red" initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }}>
            SINAL PERDIDO!
          </motion.span>
        ) : null}
      </div>

      <div className="grid aspect-square w-full grid-cols-4 gap-4 rounded-3xl border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        {Array.from({ length: gridSize }).map((_, i) => {
          const isHighlighted = sequence.includes(i) && (gameState === 'MEMORIZE' || gameState === 'FEEDBACK');
          const isSelected = userSelection.includes(i);

          return (
            <button
              key={i}
              onClick={() => handleTileClick(i)}
              disabled={gameState !== 'PLAY'}
              className={`aspect-square rounded-lg border-2 border-black transition-all duration-200 ${
                isHighlighted ? 'translate-y-1 scale-95 bg-brand-blue shadow-none' : 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
              } ${isSelected ? 'translate-y-1 scale-95 bg-brand-green shadow-none' : ''} ${
                !isHighlighted && !isSelected ? 'bg-gray-100 hover:bg-brand-yellow' : ''
              } ${gameState === 'FEEDBACK' && sequence.includes(i) ? 'animate-pulse bg-brand-orange' : ''}`}
            />
          );
        })}
      </div>

      <div className="mt-8 flex items-center gap-3 rounded-full bg-black px-4 py-2">
        {sequence.map((_, i) => (
          <div
            key={i}
            className={`h-3 w-3 rounded-full border border-white/20 transition-colors ${
              i < userSelection.length ? 'bg-brand-green shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'bg-gray-800'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
