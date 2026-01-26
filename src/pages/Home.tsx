import { useEffect, useState } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { PageContainer } from '../components/layout/PageContainer';
import { QuizCard } from '../components/home/QuizCard';
import { getQuizIds, QUIZ_REGISTRY } from '../data/quizzes';
import { usePageMeta, PAGE_META_DEFAULTS } from '../hooks/usePageMeta';
import type { Quiz } from '../data/types';

export function Home() {
  usePageMeta({
    title: PAGE_META_DEFAULTS.title,
    description: PAGE_META_DEFAULTS.description,
    url: PAGE_META_DEFAULTS.url,
  });

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    const ids = getQuizIds();
    Promise.all(ids.map((id) => QUIZ_REGISTRY[id]().then((m) => m.default))).then(setQuizzes);
  }, []);

  return (
    <PageContainer>
      <Header />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <h1 className="font-heading text-3xl md:text-4xl text-parchment text-center mb-2">
          WizQuiz
        </h1>
        <p className="text-parchment-dim text-center mb-10">
          Discover your place in the wizarding world
        </p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      </main>
      <Footer />
    </PageContainer>
  );
}
