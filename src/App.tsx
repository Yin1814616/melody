import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth';
import Home from '@/pages/Home';
import ChapterSelect from '@/pages/ChapterSelect';
import Select from '@/pages/Select';
import Play from '@/pages/Play';
import Result from '@/pages/Result';
import Import from '@/pages/Import';
import Generate from '@/pages/Generate';
import Auth from '@/pages/Auth';
import Leaderboard from '@/pages/Leaderboard';
import LeaderboardOverview from '@/pages/LeaderboardOverview';
import Settings from '@/pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/" element={<Home />} />
          <Route path="/chapters" element={<ChapterSelect />} />
          <Route path="/select/:chapterId" element={<Select />} />
          <Route path="/play/:songId/:difficulty" element={<Play />} />
          <Route path="/result/:songId/:difficulty" element={<Result />} />
          <Route path="/leaderboard" element={<LeaderboardOverview />} />
          <Route path="/leaderboard/:songId/:difficulty" element={<Leaderboard />} />
          <Route path="/import" element={<Import />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
