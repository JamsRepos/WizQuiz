import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { QuizPage } from './pages/QuizPage';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/quiz/:quizId/result/:resultKey/:level" element={<QuizPage />} />
        <Route path="/quiz/:quizId/result/:resultKey" element={<QuizPage />} />
        <Route path="/quiz/:quizId" element={<QuizPage />} />
      </Routes>
    </BrowserRouter>
  );
}
