export type PuzzleCategory = 'Arithmetic' | 'Memory' | 'Logic' | 'Spatial' | 'Visual' | 'Reaction';
export type Difficulty = 'EASY' | 'NORMAL' | 'HARD' | 'CHAMPION';

export interface PuzzleResult {
  puzzleId: string;
  category: PuzzleCategory;
  difficulty: Difficulty;
  score: number;
  timeSpent: number;
  accuracy: number;
  timestamp: string;
}

export interface TutorialStep {
  text: string;
  target?: string;
}

export interface PuzzleConfig {
  id: string;
  slug: string;
  name: string;
  category: PuzzleCategory;
  description: string;
  icon: string;
  tutorial?: TutorialStep[];
}
