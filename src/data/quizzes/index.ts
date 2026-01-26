import type { Quiz } from '../types';

const quizModules = import.meta.glob<{ default: Quiz }>('./*.json');

function quizIdFromPath(path: string): string {
  const match = path.match(/^\.\/(.+)\.json$/);
  return match ? match[1] : path;
}

export const QUIZ_REGISTRY: Record<string, () => Promise<{ default: Quiz }>> = Object.fromEntries(
  Object.entries(quizModules).map(([path, loader]) => [quizIdFromPath(path), loader])
);

export function getQuizIds(): string[] {
  return Object.keys(QUIZ_REGISTRY).sort();
}
