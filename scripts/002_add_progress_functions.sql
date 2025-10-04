-- Add functions for progress tracking and analytics

-- Function to update user progress after quiz completion
CREATE OR REPLACE FUNCTION update_user_progress(
  p_user_id UUID,
  p_module_type TEXT,
  p_questions_attempted INTEGER,
  p_questions_correct INTEGER,
  p_session_id UUID
)
RETURNS void
LANGUAGE plpgsql
SECURITY definer
AS $$
DECLARE
  current_score NUMERIC;
  new_average NUMERIC;
  new_best_score NUMERIC;
  current_streak INTEGER;
  new_streak INTEGER;
BEGIN
  -- Calculate current session score
  current_score := (p_questions_correct::NUMERIC / p_questions_attempted::NUMERIC) * 100;
  
  -- Get current progress data
  SELECT 
    COALESCE(average_score, 0),
    COALESCE(best_score, 0),
    COALESCE(current_streak, 0)
  INTO new_average, new_best_score, current_streak
  FROM user_progress 
  WHERE user_id = p_user_id AND module_type = p_module_type;
  
  -- Calculate new streak
  IF current_score >= 80 THEN
    new_streak := current_streak + 1;
  ELSE
    new_streak := 0;
  END IF;
  
  -- Update best score if current is better
  IF current_score > new_best_score THEN
    new_best_score := current_score;
  END IF;
  
  -- Insert or update user progress
  INSERT INTO user_progress (
    user_id, 
    module_type, 
    total_questions_attempted, 
    total_questions_correct,
    average_score,
    best_score,
    current_streak,
    longest_streak,
    last_activity,
    created_at,
    updated_at
  )
  VALUES (
    p_user_id,
    p_module_type,
    p_questions_attempted,
    p_questions_correct,
    current_score,
    new_best_score,
    new_streak,
    GREATEST(new_streak, COALESCE((SELECT longest_streak FROM user_progress WHERE user_id = p_user_id AND module_type = p_module_type), 0)),
    now(),
    now(),
    now()
  )
  ON CONFLICT (user_id, module_type)
  DO UPDATE SET
    total_questions_attempted = user_progress.total_questions_attempted + p_questions_attempted,
    total_questions_correct = user_progress.total_questions_correct + p_questions_correct,
    average_score = (
      (user_progress.average_score * (user_progress.total_questions_attempted - p_questions_attempted) + current_score * p_questions_attempted) 
      / user_progress.total_questions_attempted
    ),
    best_score = GREATEST(user_progress.best_score, current_score),
    current_streak = new_streak,
    longest_streak = GREATEST(user_progress.longest_streak, new_streak),
    last_activity = now(),
    updated_at = now();
    
  -- Insert training session record
  INSERT INTO training_sessions (
    id,
    user_id,
    module_type,
    session_start,
    session_end,
    questions_attempted,
    questions_correct,
    created_at
  )
  VALUES (
    p_session_id,
    p_user_id,
    p_module_type,
    now() - interval '5 minutes', -- Approximate session start
    now(),
    p_questions_attempted,
    p_questions_correct,
    now()
  )
  ON CONFLICT (id) DO NOTHING;
END;
$$;

-- Function to get user progress summary
CREATE OR REPLACE FUNCTION get_user_progress_summary(p_user_id UUID)
RETURNS TABLE (
  module_type TEXT,
  total_questions_attempted INTEGER,
  total_questions_correct INTEGER,
  average_score NUMERIC,
  best_score NUMERIC,
  current_streak INTEGER,
  longest_streak INTEGER,
  last_activity TIMESTAMP WITH TIME ZONE,
  sessions_count BIGINT
)
LANGUAGE plpgsql
SECURITY definer
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    up.module_type,
    up.total_questions_attempted,
    up.total_questions_correct,
    up.average_score,
    up.best_score,
    up.current_streak,
    up.longest_streak,
    up.last_activity,
    COUNT(ts.id) as sessions_count
  FROM user_progress up
  LEFT JOIN training_sessions ts ON up.user_id = ts.user_id AND up.module_type = ts.module_type
  WHERE up.user_id = p_user_id
  GROUP BY up.module_type, up.total_questions_attempted, up.total_questions_correct, 
           up.average_score, up.best_score, up.current_streak, up.longest_streak, up.last_activity
  ORDER BY up.last_activity DESC;
END;
$$;
