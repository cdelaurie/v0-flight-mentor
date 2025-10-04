-- Comprehensive Aircraft Types Data
-- Based on FAA aircraft type designators and common general aviation aircraft

INSERT INTO aircraft (make_model, aircraft_code, aircraft_type) VALUES
-- Cessna Single Engine
('Cessna 150', 'C150', 'Single Engine Land'),
('Cessna 152', 'C152', 'Single Engine Land'),
('Cessna 162 Skycatcher', 'C162', 'Single Engine Land'),
('Cessna 170', 'C170', 'Single Engine Land'),
('Cessna 172 Skyhawk', 'C172', 'Single Engine Land'),
('Cessna 175 Skylark', 'C175', 'Single Engine Land'),
('Cessna 177 Cardinal', 'C177', 'Single Engine Land'),
('Cessna 180 Skywagon', 'C180', 'Single Engine Land'),
('Cessna 182 Skylane', 'C182', 'Single Engine Land'),
('Cessna 185 Skywagon', 'C185', 'Single Engine Land'),
('Cessna 206 Stationair', 'C206', 'Single Engine Land'),
('Cessna 207 Skywagon', 'C207', 'Single Engine Land'),
('Cessna 208 Caravan', 'C208', 'Single Engine Land'),
('Cessna 210 Centurion', 'C210', 'Single Engine Land'),

-- Cessna Multi Engine
('Cessna 310', 'C310', 'Multi Engine Land'),
('Cessna 320 Skyknight', 'C320', 'Multi Engine Land'),
('Cessna 335', 'C335', 'Multi Engine Land'),
('Cessna 336 Skymaster', 'C336', 'Multi Engine Land'),
('Cessna 337 Super Skymaster', 'C337', 'Multi Engine Land'),
('Cessna 340', 'C340', 'Multi Engine Land'),
('Cessna 401', 'C401', 'Multi Engine Land'),
('Cessna 402', 'C402', 'Multi Engine Land'),
('Cessna 404 Titan', 'C404', 'Multi Engine Land'),
('Cessna 414 Chancellor', 'C414', 'Multi Engine Land'),
('Cessna 421 Golden Eagle', 'C421', 'Multi Engine Land'),
('Cessna 425 Corsair', 'C425', 'Multi Engine Land'),
('Cessna 441 Conquest II', 'C441', 'Multi Engine Land'),

-- Cessna Citation Jets
('Cessna Citation I', 'C500', 'Jet'),
('Cessna Citation II', 'C550', 'Jet'),
('Cessna Citation V', 'C560', 'Jet'),
('Cessna Citation Excel', 'C560XL', 'Jet'),
('Cessna Citation X', 'C750', 'Jet'),
('Cessna Citation Mustang', 'C510', 'Jet'),
('Cessna Citation CJ1', 'C525', 'Jet'),
('Cessna Citation CJ2', 'C525A', 'Jet'),
('Cessna Citation CJ3', 'C525B', 'Jet'),
('Cessna Citation CJ4', 'C525C', 'Jet'),
('Cessna Citation Latitude', 'C680A', 'Jet'),
('Cessna Citation Longitude', 'C700', 'Jet'),

-- Piper Single Engine
('Piper PA-18 Super Cub', 'PA18', 'Single Engine Land'),
('Piper PA-22 Tri-Pacer', 'PA22', 'Single Engine Land'),
('Piper PA-24 Comanche', 'PA24', 'Single Engine Land'),
('Piper PA-28 Cherokee', 'PA28', 'Single Engine Land'),
('Piper PA-28-140 Cherokee Cruiser', 'PA28', 'Single Engine Land'),
('Piper PA-28-151 Cherokee Warrior', 'PA28', 'Single Engine Land'),
('Piper PA-28-161 Warrior II', 'PA28', 'Single Engine Land'),
('Piper PA-28-180 Cherokee', 'PA28', 'Single Engine Land'),
('Piper PA-28-181 Archer II', 'PA28', 'Single Engine Land'),
('Piper PA-28-201 Cherokee Arrow', 'PA28', 'Single Engine Land'),
('Piper PA-28-235 Cherokee Pathfinder', 'PA28', 'Single Engine Land'),
('Piper PA-28-236 Dakota', 'PA28', 'Single Engine Land'),
('Piper PA-28R Arrow', 'PA28R', 'Single Engine Land'),
('Piper PA-32 Cherokee Six', 'PA32', 'Single Engine Land'),
('Piper PA-32-260 Cherokee Six', 'PA32', 'Single Engine Land'),
('Piper PA-32-300 Cherokee Six', 'PA32', 'Single Engine Land'),
('Piper PA-32R Saratoga', 'PA32R', 'Single Engine Land'),
('Piper PA-32RT Saratoga II TC', 'PA32RT', 'Single Engine Land'),
('Piper PA-34 Seneca', 'PA34', 'Multi Engine Land'),
('Piper PA-36 Pawnee Brave', 'PA36', 'Single Engine Land'),
('Piper PA-38 Tomahawk', 'PA38', 'Single Engine Land'),
('Piper PA-44 Seminole', 'PA44', 'Multi Engine Land'),
('Piper PA-46 Malibu', 'PA46', 'Single Engine Land'),
('Piper PA-46 Meridian', 'PA46', 'Single Engine Land'),

-- Piper Multi Engine
('Piper PA-23 Apache', 'PA23', 'Multi Engine Land'),
('Piper PA-23 Aztec', 'PA23', 'Multi Engine Land'),
('Piper PA-30 Twin Comanche', 'PA30', 'Multi Engine Land'),
('Piper PA-31 Navajo', 'PA31', 'Multi Engine Land'),
('Piper PA-31-310 Navajo', 'PA31', 'Multi Engine Land'),
('Piper PA-31-350 Chieftain', 'PA31', 'Multi Engine Land'),
('Piper PA-42 Cheyenne', 'PA42', 'Multi Engine Land'),

-- Beechcraft Single Engine
('Beechcraft Bonanza 33', 'BE33', 'Single Engine Land'),
('Beechcraft Bonanza 35', 'BE35', 'Single Engine Land'),
('Beechcraft Bonanza 36', 'BE36', 'Single Engine Land'),
('Beechcraft Bonanza A36', 'BE36', 'Single Engine Land'),
('Beechcraft Bonanza G36', 'BE36', 'Single Engine Land'),
('Beechcraft Musketeer', 'BE19', 'Single Engine Land'),
('Beechcraft Sierra', 'BE24', 'Single Engine Land'),
('Beechcraft Sundowner', 'BE23', 'Single Engine Land'),
('Beechcraft Skipper', 'BE77', 'Single Engine Land'),

-- Beechcraft Multi Engine
('Beechcraft Baron 55', 'BE55', 'Multi Engine Land'),
('Beechcraft Baron 58', 'BE58', 'Multi Engine Land'),
('Beechcraft Baron 58P', 'BE58P', 'Multi Engine Land'),
('Beechcraft Travel Air', 'BE95', 'Multi Engine Land'),
('Beechcraft Duke', 'BE60', 'Multi Engine Land'),
('Beechcraft Queen Air', 'BE65', 'Multi Engine Land'),
('Beechcraft King Air 90', 'BE90', 'Multi Engine Land'),
('Beechcraft King Air 100', 'BE100', 'Multi Engine Land'),
('Beechcraft King Air 200', 'BE200', 'Multi Engine Land'),
('Beechcraft King Air 300', 'BE300', 'Multi Engine Land'),
('Beechcraft King Air 350', 'BE350', 'Multi Engine Land'),
('Beechcraft 1900', 'BE1900', 'Multi Engine Land'),

-- Cirrus Aircraft
('Cirrus SR20', 'SR20', 'Single Engine Land'),
('Cirrus SR22', 'SR22', 'Single Engine Land'),
('Cirrus SR22T', 'SR22', 'Single Engine Land'),
('Cirrus SF50 Vision Jet', 'SF50', 'Jet'),

-- Diamond Aircraft
('Diamond DA20 Katana', 'DA20', 'Single Engine Land'),
('Diamond DA40 Diamond Star', 'DA40', 'Single Engine Land'),
('Diamond DA42 Twin Star', 'DA42', 'Multi Engine Land'),
('Diamond DA50', 'DA50', 'Single Engine Land'),
('Diamond DA62', 'DA62', 'Multi Engine Land'),

-- Mooney Aircraft
('Mooney M20', 'M20', 'Single Engine Land'),
('Mooney M20C', 'M20', 'Single Engine Land'),
('Mooney M20E', 'M20', 'Single Engine Land'),
('Mooney M20F', 'M20', 'Single Engine Land'),
('Mooney M20J', 'M20', 'Single Engine Land'),
('Mooney M20K', 'M20', 'Single Engine Land'),
('Mooney M20M', 'M20', 'Single Engine Land'),
('Mooney M20R Ovation', 'M20', 'Single Engine Land'),
('Mooney M20S Eagle', 'M20', 'Single Engine Land'),
('Mooney M20T Acclaim', 'M20', 'Single Engine Land'),

-- Grumman/American General
('Grumman AA-1 Yankee', 'AA1', 'Single Engine Land'),
('Grumman AA-5 Traveler', 'AA5', 'Single Engine Land'),
('Grumman AA-5A Cheetah', 'AA5', 'Single Engine Land'),
('Grumman AA-5B Tiger', 'AA5', 'Single Engine Land'),
('Grumman AG-5B Tiger', 'AG5B', 'Single Engine Land'),

-- Tecnam
('Tecnam P92 Echo', 'P92', 'Single Engine Land'),
('Tecnam P2002 Sierra', 'P2002', 'Single Engine Land'),
('Tecnam P2006T', 'P2006T', 'Multi Engine Land'),
('Tecnam P2008', 'P2008', 'Single Engine Land'),
('Tecnam P2010', 'P2010', 'Single Engine Land'),

-- Socata/Daher
('Socata TB-9 Tampico', 'TB9', 'Single Engine Land'),
('Socata TB-10 Tobago', 'TB10', 'Single Engine Land'),
('Socata TB-20 Trinidad', 'TB20', 'Single Engine Land'),
('Socata TB-21 Trinidad TC', 'TB21', 'Single Engine Land'),
('Daher TBM 700', 'TBM700', 'Single Engine Land'),
('Daher TBM 850', 'TBM850', 'Single Engine Land'),
('Daher TBM 900', 'TBM900', 'Single Engine Land'),
('Daher TBM 940', 'TBM940', 'Single Engine Land'),

-- Pilatus
('Pilatus PC-6 Porter', 'PC6', 'Single Engine Land'),
('Pilatus PC-12', 'PC12', 'Single Engine Land'),
('Pilatus PC-24', 'PC24', 'Jet'),

-- Commercial Jets - Boeing
('Boeing 737-700', 'B737', 'Jet'),
('Boeing 737-800', 'B738', 'Jet'),
('Boeing 737-900', 'B739', 'Jet'),
('Boeing 737 MAX 8', 'B38M', 'Jet'),
('Boeing 737 MAX 9', 'B39M', 'Jet'),
('Boeing 747-400', 'B744', 'Jet'),
('Boeing 747-8', 'B748', 'Jet'),
('Boeing 757-200', 'B752', 'Jet'),
('Boeing 757-300', 'B753', 'Jet'),
('Boeing 767-300', 'B763', 'Jet'),
('Boeing 767-400', 'B764', 'Jet'),
('Boeing 777-200', 'B772', 'Jet'),
('Boeing 777-300', 'B773', 'Jet'),
('Boeing 777-300ER', 'B77W', 'Jet'),
('Boeing 787-8 Dreamliner', 'B788', 'Jet'),
('Boeing 787-9 Dreamliner', 'B789', 'Jet'),
('Boeing 787-10 Dreamliner', 'B78X', 'Jet'),

-- Commercial Jets - Airbus
('Airbus A220-100', 'A221', 'Jet'),
('Airbus A220-300', 'A223', 'Jet'),
('Airbus A319', 'A319', 'Jet'),
('Airbus A320', 'A320', 'Jet'),
('Airbus A321', 'A321', 'Jet'),
('Airbus A321neo', 'A21N', 'Jet'),
('Airbus A330-200', 'A332', 'Jet'),
('Airbus A330-300', 'A333', 'Jet'),
('Airbus A330-900neo', 'A339', 'Jet'),
('Airbus A350-900', 'A359', 'Jet'),
('Airbus A350-1000', 'A35K', 'Jet'),
('Airbus A380-800', 'A388', 'Jet'),

-- Regional Jets - Embraer
('Embraer ERJ-145', 'E145', 'Jet'),
('Embraer ERJ-170', 'E170', 'Jet'),
('Embraer ERJ-175', 'E175', 'Jet'),
('Embraer ERJ-190', 'E190', 'Jet'),
('Embraer E195-E2', 'E295', 'Jet'),

-- Regional Jets - Bombardier/Canadair
('Bombardier CRJ-200', 'CRJ2', 'Jet'),
('Bombardier CRJ-700', 'CRJ7', 'Jet'),
('Bombardier CRJ-900', 'CRJ9', 'Jet'),
('Bombardier Dash 8-100', 'DH8A', 'Multi Engine Land'),
('Bombardier Dash 8-300', 'DH8C', 'Multi Engine Land'),
('Bombardier Dash 8-400', 'DH8D', 'Multi Engine Land'),

-- Business Jets - Gulfstream
('Gulfstream G150', 'G150', 'Jet'),
('Gulfstream G280', 'G280', 'Jet'),
('Gulfstream G450', 'G450', 'Jet'),
('Gulfstream G500', 'G500', 'Jet'),
('Gulfstream G550', 'G550', 'Jet'),
('Gulfstream G600', 'G600', 'Jet'),
('Gulfstream G650', 'G650', 'Jet'),
('Gulfstream G700', 'G700', 'Jet'),

-- Business Jets - Dassault
('Dassault Falcon 50', 'F50', 'Jet'),
('Dassault Falcon 900', 'F900', 'Jet'),
('Dassault Falcon 2000', 'F2TH', 'Jet'),
('Dassault Falcon 7X', 'F7X', 'Jet'),
('Dassault Falcon 8X', 'F8X', 'Jet'),

-- Business Jets - Bombardier
('Bombardier Learjet 35', 'LJ35', 'Jet'),
('Bombardier Learjet 45', 'LJ45', 'Jet'),
('Bombardier Learjet 60', 'LJ60', 'Jet'),
('Bombardier Learjet 75', 'LJ75', 'Jet'),
('Bombardier Challenger 300', 'CL30', 'Jet'),
('Bombardier Challenger 350', 'CL35', 'Jet'),
('Bombardier Challenger 605', 'CL60', 'Jet'),
('Bombardier Global 5000', 'GL5T', 'Jet'),
('Bombardier Global 6000', 'GL6T', 'Jet'),
('Bombardier Global 7500', 'GL7T', 'Jet'),

-- Business Jets - Embraer
('Embraer Phenom 100', 'E50P', 'Jet'),
('Embraer Phenom 300', 'E55P', 'Jet'),
('Embraer Praetor 500', 'E50P', 'Jet'),
('Embraer Praetor 600', 'E55P', 'Jet'),
('Embraer Legacy 450', 'E545', 'Jet'),
('Embraer Legacy 500', 'E550', 'Jet'),
('Embraer Legacy 600', 'E35L', 'Jet'),

-- Business Jets - HondaJet
('Honda HA-420 HondaJet', 'HA20', 'Jet'),

-- Light Sport Aircraft
('Flight Design CTLS', 'CTLS', 'Single Engine Land'),
('Evektor SportStar', 'EVSS', 'Single Engine Land'),
('Remos GX', 'REMOS', 'Single Engine Land'),
('Pipistrel Alpha', 'ALPHA', 'Single Engine Land'),
('Pipistrel Virus', 'VIRUS', 'Single Engine Land'),
('Icon A5', 'ICON', 'Single Engine Sea'),

-- Experimental/Homebuilt
('Van''s RV-4', 'RV4', 'Single Engine Land'),
('Van''s RV-6', 'RV6', 'Single Engine Land'),
('Van''s RV-7', 'RV7', 'Single Engine Land'),
('Van''s RV-8', 'RV8', 'Single Engine Land'),
('Van''s RV-9', 'RV9', 'Single Engine Land'),
('Van''s RV-10', 'RV10', 'Single Engine Land'),
('Van''s RV-12', 'RV12', 'Single Engine Land'),
('Van''s RV-14', 'RV14', 'Single Engine Land'),
('Lancair 320', 'L320', 'Single Engine Land'),
('Lancair 360', 'L360', 'Single Engine Land'),
('Lancair IV', 'L4', 'Single Engine Land'),
('Glasair Sportsman', 'GLAS', 'Single Engine Land'),
('Velocity', 'VELO', 'Single Engine Land'),
('Sonex', 'SONEX', 'Single Engine Land'),
('Zenith CH 601', 'CH601', 'Single Engine Land'),
('Zenith CH 650', 'CH650', 'Single Engine Land'),
('Zenith CH 750', 'CH750', 'Single Engine Land'),

-- Vintage/Classic Aircraft
('Aeronca 7AC Champ', '7AC', 'Single Engine Land'),
('Aeronca 11AC Chief', '11AC', 'Single Engine Land'),
('Taylorcraft BC-12D', 'BC12', 'Single Engine Land'),
('Luscombe 8A', 'L8', 'Single Engine Land'),
('Stinson 108', 'S108', 'Single Engine Land'),
('Beech Staggerwing', 'D17', 'Single Engine Land'),
('North American T-6 Texan', 'T6', 'Single Engine Land'),
('North American P-51 Mustang', 'P51', 'Single Engine Land'),
('Douglas DC-3', 'DC3', 'Multi Engine Land'),
('Lockheed L-1011 TriStar', 'L1011', 'Jet')

ON CONFLICT (make_model) DO UPDATE SET
  aircraft_code = EXCLUDED.aircraft_code,
  aircraft_type = EXCLUDED.aircraft_type,
  updated_at = NOW();
