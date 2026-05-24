import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from '@/pages/Home';
import ChapterSelect from '@/pages/ChapterSelect';
import Select from '@/pages/Select';
import Play from '@/pages/Play';
import Result from '@/pages/Result';
import Import from '@/pages/Import';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chapters" element={<ChapterSelect />} />
        <Route path="/select/:chapterId" element={<Select />} />
        <Route path="/play/:songId/:difficulty" element={<Play />} />
        <Route path="/result/:songId/:difficulty" element={<Result />} />
        <Route path="/import" element={<Import />} />
      </Routes>
    </Router>
  );
}
