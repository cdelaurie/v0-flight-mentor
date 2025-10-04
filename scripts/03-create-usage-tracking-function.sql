-- Create a function to automatically create usage records
CREATE OR REPLACE FUNCTION get_or_create_usage_record(p_user_id UUID, p_date DATE)
RETURNS checkride_usage AS $$
DECLARE
  v_usage checkride_usage;
BEGIN
  -- Try to get existing record
  SELECT * INTO v_usage
  FROM checkride_usage
  WHERE user_id = p_user_id AND usage_date = p_date;
  
  -- If not found, create it
  IF NOT FOUND THEN
    INSERT INTO checkride_usage (user_id, usage_date, hints_used, answers_revealed)
    VALUES (p_user_id, p_date, 0, 0)
    RETURNING * INTO v_usage;
  END IF;
  
  RETURN v_usage;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
