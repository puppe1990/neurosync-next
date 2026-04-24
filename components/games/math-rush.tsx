'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { IconMap } from '@/components/icons';
import { audio } from '@/lib/audio';
import type { Difficulty } from '@/lib/game/types';

interface MathRushProps {
  difficulty: Difficulty;
  onFinish: (score: number, accuracy: number, timeSpent: number) => void;
  isDaily?: boolean;
  seed?: number;
}

export default function MathRush({ difficulty, onFinish, isDaily, seed }: MathRushProps) {
  const [question, setQuestion] = useState<{ text: string; answer: number } | null>(null);
  const [userInput, setUserInput] = useState('');
  const [solvedCount, setSolvedCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const seedRef = useRef(seed || 0);
  const [timeLeft, setTimeLeft] = useState(() => {
    if (isDaily) return 60;
    if (difficulty === 'EASY') return 45;
    if (difficulty === 'HARD') return 25;
    if (difficulty === 'CHAMPION') return 15;
    return 30;
  });
  const [startTime] = useState(Date.now());

  const seededRandom = useCallback(() => {
    if (!seed) return Math.random();
    seedRef.current = (seedRef.current * 9301 + 49297) % 233280;
    return seedRef.current / 233280;
  }, [seed]);

  const generateQuestion = useCallback(() => {
    const ops = ['+', '-'];
    const dynamicLevel = Math.floor(streak / 5) + Math.floor(solvedCount / 10);
    if (difficulty !== 'EASY' || dynamicLevel > 1) ops.push('*');

    const rng = seed ? seededRandom : Math.random;
    const op = ops[Math.floor(rng() * ops.length)];
    let a;
    let b;

    if (op === '*') {
      const baseMax = difficulty === 'CHAMPION' ? 15 : difficulty === 'HARD' ? 12 : 9;
      const dynamicMax = baseMax + dynamicLevel;
      a = Math.floor(rng() * dynamicMax) + 1;
      b = Math.floor(rng() * (difficulty === 'EASY' ? 5 + dynamicLevel : 10 + Math.floor(dynamicLevel / 2))) + 1;
    } else {
      const baseMax = difficulty === 'EASY' ? 20 : difficulty === 'NORMAL' ? 50 : 100;
      const dynamicMax = baseMax + dynamicLevel * 10;
      a = Math.floor(rng() * dynamicMax) + 1;
      b = Math.floor(rng() * dynamicMax) + 1;
      if (op === '-' && b > a) [a, b] = [b, a];
    }

    const text = `${a} ${op === '*' ? '×' : op} ${b}`;
    let answer = 0;
    if (op === '+') answer = a + b;
    if (op === '-') answer = a - b;
    if (op === '*') answer = a * b;

    setQuestion({ text, answer });
    setUserInput('');
  }, [difficulty, seed, seededRandom, solvedCount, streak]);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  useEffect(() => {
    if (timeLeft <= 0) {
      audio.playComplete();
      const timeSpent = Date.now() - startTime;
      const totalAttempted = solvedCount + mistakes;
      const accuracy = totalAttempted > 0 ? solvedCount / totalAttempted : 0;
      onFinish(solvedCount * 100, accuracy, timeSpent);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 5) audio.playTick();
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [mistakes, onFinish, solvedCount, startTime, timeLeft]);

  const handleInput = (value: string) => {
    if (!question) return;

    if (parseInt(value, 10) === question.answer) {
      audio.playCorrect();
      setSolvedCount((current) => current + 1);
      setStreak((current) => current + 1);
      generateQuestion();
      return;
    }

    setUserInput(value);
    if (
      value.length >= question.answer.toString().length ||
      (value.length > 0 && !question.answer.toString().startsWith(value) && value !== '-')
    ) {
      setTimeout(() => {
        if (parseInt(value, 10) !== question.answer) {
          audio.playWrong();
          setUserInput('');
          setMistakes((current) => current + 1);
          setStreak(0);
        }
      }, 150);
    }
  };

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center">
      <div className="mb-8 flex w-full items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="rounded-lg border-2 border-black bg-black px-4 py-2 text-white shadow-[4px_4px_0px_0px_rgba(37,99,235,1)]">
            <div className="flex items-center gap-2">
              <IconMap.Timer size={14} className="text-brand-gold" />
              <span className="text-xl font-black italic">{timeLeft}s</span>
            </div>
          </div>
          {isDaily ? (
            <div className="flex items-center gap-1 rounded border border-black bg-black px-2 py-0.5 text-[10px] font-black uppercase text-brand-orange">
              <IconMap.Zap size={10} />
              Daily Challenge
            </div>
          ) : null}
        </div>
        <div className="rounded-lg border-4 border-black bg-brand-green px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-2">
            <IconMap.Target size={14} className="text-black" />
            <span className="text-xl font-black">{solvedCount}</span>
          </div>
        </div>
      </div>

      <motion.div
        key={question?.text}
        initial={{ scale: 0.8, rotate: -2 }}
        animate={{ scale: 1, rotate: 0 }}
        className="relative mb-10 w-full overflow-hidden rounded-3xl border-4 border-black bg-white p-10 text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
      >
        <div className="absolute right-0 top-0 h-20 w-20 translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gold/20" />
        <span className="mb-2 block text-xs font-black uppercase italic tracking-[0.3em] text-gray-400">Mental Math</span>
        <h2 className="text-6xl font-black tracking-tighter text-gray-900">{question?.text}</h2>
      </motion.div>

      <div className="grid w-full grid-cols-3 gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, '-', 0, 'CLR'].map((buttonValue) => (
          <button
            key={buttonValue}
            onClick={() => {
              if (buttonValue === 'CLR') setUserInput('');
              else if (buttonValue === '-') setUserInput((prev) => (prev === '' ? '-' : prev));
              else handleInput(`${userInput}${buttonValue}`);
            }}
            className={`rounded-xl border-4 border-black p-4 text-2xl font-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-y-[2px] active:shadow-none ${
              buttonValue === 'CLR' ? 'bg-brand-red text-white' : 'bg-white hover:bg-brand-yellow'
            }`}
          >
            {buttonValue}
          </button>
        ))}
      </div>

      <div className="mt-8 flex h-16 items-center justify-center text-5xl font-black italic text-brand-blue drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        {userInput || '??'}
      </div>
    </div>
  );
}
