'use client';

import { useState } from 'react';
import GridMemory from './grid-memory';
import MathRush from './math-rush';
import NeuralReact from './neural-react';
import PatternPursuit from './pattern-pursuit';
import ShapeStack from './shape-stack';
import StroopTest from './stroop-test';
import type { Difficulty, PuzzleCategory, PuzzleResult } from '@/lib/game/types';
import TutorialOverlay from './tutorial-overlay';

const GAME_COMPONENTS = {
  'math-rush': MathRush,
  'grid-memory': GridMemory,
  'stroop-test': StroopTest,
  'shape-stack': ShapeStack,
  'pattern-pursuit': PatternPursuit,
  'neural-react': NeuralReact,
} as const;

export function GameRunner({
  gameSlug,
  category,
  difficulty = 'NORMAL',
  tutorial,
}: {
  gameSlug: keyof typeof GAME_COMPONENTS;
  category: PuzzleCategory;
  difficulty?: Difficulty;
  tutorial?: { text: string }[];
}) {
  const [result, setResult] = useState<PuzzleResult | null>(null);
  const [showTutorial, setShowTutorial] = useState(Boolean(tutorial?.length));
  const GameComponent = GAME_COMPONENTS[gameSlug];
  const [startedAt] = useState(() => new Date().toISOString());

  async function submitAttempt(input: {
    gameSlug: string;
    difficulty: 'EASY' | 'NORMAL' | 'HARD' | 'CHAMPION';
    score: number;
    accuracy: number;
    timeSpentMs: number;
    startedAt: string;
    completedAt: string;
  }) {
    const response = await fetch('/api/game-attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error('Failed to persist attempt');
    }
  }

  if (result) {
    return (
      <section className="stats-card">
        <span className="section-kicker">Resultado</span>
        <h2>Rodada concluída</h2>
        <p>
          Pontos: <strong>{result.score}</strong> | Precisão: <strong>{Math.round(result.accuracy * 100)}%</strong>
        </p>
      </section>
    );
  }

  return (
    <>
      {showTutorial && tutorial?.length ? (
        <TutorialOverlay steps={tutorial} onClose={() => setShowTutorial(false)} />
      ) : null}

      <GameComponent
        difficulty={difficulty}
        onFinish={async (score: number, accuracy: number, timeSpent: number) => {
          const normalizedAccuracy = accuracy > 1 ? accuracy / 100 : accuracy;
          const completedAt = new Date().toISOString();

          await submitAttempt({
            gameSlug,
            difficulty,
            score,
            accuracy: normalizedAccuracy,
            timeSpentMs: timeSpent,
            startedAt,
            completedAt,
          });

          setResult({
            puzzleId: gameSlug,
            category,
            difficulty,
            score,
            timeSpent,
            accuracy: normalizedAccuracy,
            timestamp: completedAt,
          });
        }}
      />
    </>
  );
}
