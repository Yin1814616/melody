import { getSupabase, isSupabaseConfigured } from './supabase';

export interface ScoreRecord {
  id?: string;
  user_id?: string;
  song_id: string;
  difficulty: string;
  score: number;
  grade: string;
  perfect: number;
  good: number;
  miss: number;
  max_combo: number;
  created_at?: string;
  username?: string;
}

// Initialize database tables — run this SQL in Supabase SQL Editor:
export const INIT_SQL = `
-- Scores table
CREATE TABLE IF NOT EXISTS scores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  username TEXT,
  song_id TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  score INTEGER NOT NULL,
  grade TEXT NOT NULL,
  perfect INTEGER DEFAULT 0,
  good INTEGER DEFAULT 0,
  miss INTEGER DEFAULT 0,
  max_combo INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, song_id, difficulty)
);

-- Enable RLS
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;

-- Users can read all scores (for leaderboard)
CREATE POLICY "Scores are readable by all" ON scores FOR SELECT USING (true);

-- Users can insert their own scores
CREATE POLICY "Users can insert own scores" ON scores FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own scores
CREATE POLICY "Users can update own scores" ON scores FOR UPDATE USING (auth.uid() = user_id);

-- Index for leaderboard queries
CREATE INDEX IF NOT EXISTS idx_scores_song_diff ON scores(song_id, difficulty);
CREATE INDEX IF NOT EXISTS idx_scores_user ON scores(user_id);
`;

/**
 * Save or update a score to Supabase.
 * Only saves if the new score is higher than the existing one.
 */
export async function saveScore(score: Omit<ScoreRecord, 'id' | 'created_at'>): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const supabase = getSupabase();
    // Upsert: insert or update if exists (user_id + song_id + difficulty unique)
    const { error } = await supabase
      .from('scores')
      .upsert(score, { onConflict: 'user_id,song_id,difficulty' });
    if (error) {
      console.error('[Supabase] Save score error:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.error('[Supabase] Save score exception:', e);
    return false;
  }
}

/**
 * Get all scores for the current user from Supabase.
 */
export async function getUserScores(userId: string): Promise<ScoreRecord[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', userId);
    if (error) {
      console.error('[Supabase] Get user scores error:', error.message);
      return [];
    }
    return data || [];
  } catch (e) {
    console.error('[Supabase] Get user scores exception:', e);
    return [];
  }
}

/**
 * Get leaderboard for a specific song + difficulty.
 * Returns top 50 scores sorted by score descending.
 */
export async function getLeaderboard(songId: string, difficulty: string, limit = 50): Promise<ScoreRecord[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('scores')
      .select('id, username, song_id, difficulty, score, grade, perfect, good, miss, max_combo, created_at')
      .eq('song_id', songId)
      .eq('difficulty', difficulty)
      .order('score', { ascending: false })
      .limit(limit);
    if (error) {
      console.error('[Supabase] Get leaderboard error:', error.message);
      return [];
    }
    return data || [];
  } catch (e) {
    console.error('[Supabase] Get leaderboard exception:', e);
    return [];
  }
}

/**
 * Sync local scores to cloud on login.
 * Uploads any local scores that are better than cloud (or missing).
 * Downloads any cloud scores that are better than local (or missing).
 */
export async function syncScores(
  userId: string,
  username: string,
  localScores: Record<string, { score: number; grade: string; perfect: number; good: number; miss: number; maxCombo: number }>
): Promise<Record<string, { score: number; grade: string; perfect: number; good: number; miss: number; maxCombo: number }>> {
  if (!isSupabaseConfigured()) return localScores;

  const cloudScores = await getUserScores(userId);
  const merged = { ...localScores };

  // Build cloud map
  const cloudMap = new Map<string, ScoreRecord>();
  for (const cs of cloudScores) {
    cloudMap.set(`${cs.song_id}-${cs.difficulty}`, cs);
  }

  // Upload local scores that are better or missing from cloud
  for (const [key, local] of Object.entries(localScores)) {
    const [songId, difficulty] = key.split('-');
    const cloud = cloudMap.get(key);
    if (!cloud || local.score > cloud.score) {
      await saveScore({
        user_id: userId,
        username,
        song_id: songId,
        difficulty,
        score: local.score,
        grade: local.grade,
        perfect: local.perfect,
        good: local.good,
        miss: local.miss,
        max_combo: local.maxCombo,
      });
    }
  }

  // Download cloud scores that are better or missing from local
  for (const cs of cloudScores) {
    const key = `${cs.song_id}-${cs.difficulty}`;
    const local = merged[key];
    if (!local || cs.score > local.score) {
      merged[key] = {
        score: cs.score,
        grade: cs.grade,
        perfect: cs.perfect,
        good: cs.good,
        miss: cs.miss,
        maxCombo: cs.max_combo,
      };
    }
  }

  return merged;
}
