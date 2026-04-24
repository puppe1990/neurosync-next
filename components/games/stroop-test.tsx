'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconMap } from '@/components/icons';
import { audio } from '@/lib/audio';
import type { Difficulty } from '@/lib/game/types';

interface StroopTestProps {
  difficulty: Difficulty;
  onFinish: (score: number, accuracy: number, timeSpent: number) => void;
}

const COLORS = [
  { name: 'VERMELHO', hex: '#f87171', id: 'red' },
  { name: 'AZUL', hex: '#2563eb', id: 'blue' },
  { name: 'VERDE', hex: '#4ade80', id: 'green' },
  { name: 'AMARELO', hex: '#facc15', id: 'yellow' },
  { name: 'LARANJA', hex: '#f97316', id: 'orange' },
];

export default function StroopTest({ difficulty, onFinish }: StroopTestProps) {
  const [currentChallenge, setCurrentChallenge] = useState<{ text: string; colorHex: string; correctId: string } | null>(null);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(
    difficulty === 'EASY' ? 45 : difficulty === 'HARD' ? 25 : difficulty === 'CHAMPION' ? 15 : 30,
  );
  const [startTime] = useState(Date.now());
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const generateChallenge = useCallback(() => {
    let textIdx;
    let colorIdx;
    const performanceFactor = Math.min(0.8, score / 1500);
    const baseCongruentChance = difficulty === 'EASY' ? 0.6 : difficulty === 'NORMAL' ? 0.3 : 0.1;
    const congruentChance = baseCongruentChance * (1 - performanceFactor);

    if (Math.random() < congruentChance) {
      textIdx = colorIdx = Math.floor(Math.random() * COLORS.length);
    } else {
      textIdx = Math.floor(Math.random() * COLORS.length);
      colorIdx = Math.floor(Math.random() * COLORS.length);
      if (textIdx === colorIdx) colorIdx = (colorIdx + 1) % COLORS.length;
    }

    setCurrentChallenge({
      text: COLORS[textIdx].name,
      colorHex: COLORS[colorIdx].hex,
      correctId: COLORS[colorIdx].id,
    });
    setFeedback(null);
  }, [difficulty, score]);

  useEffect(() => {
    generateChallenge();
  }, [generateChallenge]);

  useEffect(() => {
    if (timeLeft <= 0) {
      audio.playComplete();
      const totalAttempted = score / 10 + mistakes;
      const accuracy = totalAttempted > 0 ? score / 10 / totalAttempted : 0;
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

  const handleSelection = (selectedId: string) => {
    if (!currentChallenge || feedback) return;

    if (selectedId === currentChallenge.correctId) {
      audio.playCorrect();
      setScore((current) => current + 10);
      setFeedback('correct');
      setTimeout(generateChallenge, 150);
      return;
    }

    audio.playWrong();
    setMistakes((current) => current + 1);
    setFeedback('wrong');
    setTimeout(generateChallenge, 800);
  };

  const correctColorName = COLORS.find((color) => color.id === currentChallenge?.correctId)?.name;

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
          <span className="text-2xl font-black text-brand-orange">{score}</span>
        </div>
      </div>

      <div className="mb-6 flex h-10 w-full items-center justify-center border-b-4 border-black text-center text-sm font-black uppercase italic tracking-widest text-gray-900">
        QUAL A COR DA FONTE?
      </div>

      <motion.div
        key={currentChallenge?.text}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{
          scale: feedback === 'wrong' ? 1.05 : 1,
          opacity: 1,
          x: feedback === 'wrong' ? [0, -10, 10, -10, 10, 0] : 0,
          backgroundColor: feedback === 'wrong' ? '#fee2e2' : '#ffffff',
        }}
        className="relative mb-10 w-full overflow-hidden rounded-3xl border-4 border-black bg-white p-12 text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
      >
        <AnimatePresence>
          {feedback === 'wrong' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex items-center justify-center bg-brand-red text-white"
            >
              <div className="text-center">
                <p className="mb-1 text-xs font-black uppercase tracking-widest">Deveria ser:</p>
                <p className="text-3xl font-black">{correctColorName}</p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <h2 className="text-5xl font-black uppercase tracking-tighter" style={{ color: currentChallenge?.colorHex }}>
          {currentChallenge?.text}
        </h2>
      </motion.div>

      <div className="grid w-full grid-cols-2 gap-4">
        {COLORS.map((color) => (
          <button
            key={color.id}
            onClick={() => handleSelection(color.id)}
            disabled={feedback === 'wrong'}
            className={`rounded-xl border-4 border-black p-4 text-xs font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed ${
              feedback === 'wrong' && color.id === currentChallenge?.correctId
                ? 'translate-y-[-4px] bg-brand-green shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            {color.name}
          </button>
        ))}
      </div>
    </div>
  );
}
