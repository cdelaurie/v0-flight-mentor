-- Drop and recreate aircraft table with searchable codes
DROP TABLE IF EXISTS aircraft CASCADE;

CREATE TABLE aircraft (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  make_model TEXT NOT NULL,
  aircraft_code TEXT NOT NULL, -- Short code like C172, E175
  aircraft_type TEXT NOT NULL,
  status TEXT DEFAULT 'available',
  tail_number TEXT,
  hourly_rate NUMERIC(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert common training and commercial aircraft with searchable codes
INSERT INTO aircraft (make_model, aircraft_code, aircraft_type) VALUES
  ('Cessna 172 Skyhawk', 'C172', 'Single Engine'),
  ('Cessna 152', 'C152', 'Single Engine'),
  ('Cessna 182 Skylane', 'C182', 'Single Engine'),
  ('Cessna 206 Stationair', 'C206', 'Single Engine'),
  ('Piper PA-28 Cherokee', 'PA28', 'Single Engine'),
  ('Piper PA-44 Seminole', 'PA44', 'Multi Engine'),
  ('Cirrus SR20', 'SR20', 'Single Engine'),
  ('Cirrus SR22', 'SR22', 'Single Engine'),
  ('Diamond DA40', 'DA40', 'Single Engine'),
  ('Diamond DA42', 'DA42', 'Multi Engine'),
  ('Beechcraft Bonanza', 'BE36', 'Single Engine'),
  ('Beechcraft Baron', 'BE58', 'Multi Engine'),
  ('Boeing 737', 'B737', 'Jet'),
  ('Boeing 747', 'B747', 'Jet'),
  ('Boeing 777', 'B777', 'Jet'),
  ('Boeing 787', 'B787', 'Jet'),
  ('Airbus A320', 'A320', 'Jet'),
  ('Airbus A330', 'A330', 'Jet'),
  ('Airbus A350', 'A350', 'Jet'),
  ('Embraer 175', 'E175', 'Jet'),
  ('Embraer 190', 'E190', 'Jet'),
  ('Canadair CRJ-200', 'CRJ2', 'Jet'),
  ('Canadair CRJ-700', 'CRJ7', 'Jet'),
  ('Canadair CRJ-900', 'CRJ9', 'Jet');
