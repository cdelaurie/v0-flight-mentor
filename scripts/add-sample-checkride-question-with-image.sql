-- Add a sample checkride question with an image
-- This demonstrates how to add questions with images to the cache

-- Example: Add a sectional chart question for student pilots
INSERT INTO checkride_question_cache (
  question_text,
  correct_answer,
  explanation,
  question_type,
  topic,
  level,
  image_url,
  image_caption,
  times_used,
  last_used_at
) VALUES (
  'Looking at the sectional chart excerpt shown, what class of airspace surrounds the airport indicated by the blue circle, and what are the weather minimums for VFR flight in this airspace?',
  'Class D airspace. VFR weather minimums are 3 statute miles visibility, 500 feet below clouds, 1,000 feet above clouds, and 2,000 feet horizontal distance from clouds.',
  'Class D airspace is indicated by blue dashed lines on sectional charts and typically surrounds airports with an operating control tower. The standard VFR weather minimums for Class D airspace are the same as Class C and E below 10,000 feet MSL: 3 SM visibility and cloud clearances of 500 below, 1,000 above, and 2,000 horizontal.',
  'oral',
  'Airspace Classifications',
  'student-pilot',
  '/placeholder.svg?height=400&width=600',
  'Sectional chart excerpt showing Class D airspace',
  0,
  NOW()
);

-- You can add more questions with images here
-- For taxi diagrams (ATC practice), use similar structure with taxi diagram images
-- </CHANGE>
