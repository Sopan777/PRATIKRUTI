import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Landing } from './pages/Landing';
import { Quiz } from './pages/Quiz';
import { Result } from './pages/Result';

const Admin = lazy(() => import('./pages/Admin').then(m => ({ default: m.Admin })));

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/result" element={<Result />} />
        <Route 
          path="/admin" 
          element={
            <Suspense fallback={<div className="min-h-screen bg-sandal flex items-center justify-center">Loading...</div>}>
              <Admin />
            </Suspense>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
