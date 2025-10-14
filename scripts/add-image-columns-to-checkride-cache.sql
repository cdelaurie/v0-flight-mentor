-- Add image support columns to checkride_question_cache table
ALTER TABLE checkride_question_cache
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS image_caption TEXT;

-- Add comment explaining the columns
COMMENT ON COLUMN checkride_question_cache.image_url IS 'URL to reference image for the question (e.g., sectional chart, taxi diagram)';
COMMENT ON COLUMN checkride_question_cache.image_caption IS 'Caption or description for the reference image';
-- </CHANGE>
