'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { audio } from '@/lib/audio';
import type { Difficulty } from '@/lib/game/types';

interface NeuralReactProps {
  difficulty?: Difficulty;
  onFinish: (score: number, accuracy: number, timeSpent: number) => void;
}

type State = 'WAITING' | 'READY' | 'RESULTS' | 'TOO_EARLY';

export default function NeuralReact({ onFinish }: NeuralReactProps) {
  const [gameState, setGameState] = useState<State>('WAITING');
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const startTest = () => {
    setGameState('WAITING');
    setReactionTime(null);
    const delay = 1000 + Math.random() * 3000;
    timerRef.current = window.setTimeout(() => {
      setGameState('READY');
      startTimeRef.current = Date.now();
    }, delay);
  };

  useEffect(() => {
    startTest();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (gameState === 'WAITING') {
      if (timerRef.current) clearTimeout(timerRef.current);
      setGameState('TOO_EARLY');
      audio.playWrong();
      setTimeout(startTest, 1500);
      return;
    }

    if (gameState === 'READY') {
      const time = Date.now() - startTimeRef.current;
      setReactionTime(time);
      setAttempts((prev) => [...prev, time]);
      setGameState('RESULTS');
      audio.playCorrect();

      if (attempts.length + 1 >= 5) {
        const avg = [...attempts, time].reduce((sum, item) => sum + item, 0) / 5;
        const score = Math.max(0, Math.floor(1000 - avg));
        setTimeout(() => onFinish(score, 1, 10_000), 1000);
      } else {
        setTimeout(startTest, 1500);
      }
    }
  };

  return (
    <div className="mx-auto flex h-96 max-w-md flex-col items-center">
      <div className="mb-8 w-full text-center">
        <h4 className="text-xl font-black uppercase tracking-tighter">Tentativa {attempts.length + 1} de 5</h4>
      </div>

      <motion.button
        onClick={handleClick}
        className={`flex w-full flex-1 items-center justify-center rounded-3xl border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-colors active:translate-y-[4px] active:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${
          gameState === 'WAITING'
            ? 'bg-brand-orange'
            : gameState === 'READY'
              ? 'bg-brand-green'
              : gameState === 'TOO_EARLY'
                ? 'bg-red-500'
                : 'bg-brand-blue'
        }`}
      >
        <span className="text-4xl font-black uppercase italic text-white drop-shadow-lg">
          {gameState === 'WAITING' && 'ESPERE...'}
          {gameState === 'READY' && 'CLIQUE!'}
          {gameState === 'TOO_EARLY' && 'MUITO CEDO!'}
          {gameState === 'RESULTS' && reactionTime ? `${reactionTime}ms` : null}
        </span>
      </motion.button>

      <div className="mt-8 flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={`h-4 w-4 rounded-full border-2 border-black ${i < attempts.length ? 'bg-black' : 'bg-gray-200'}`} />
        ))}
      </div>
    </div>
  );
}
