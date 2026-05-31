-- ============================================================
-- NURSING SIMULATION PLATFORM - SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  student_id TEXT UNIQUE NOT NULL,
  university TEXT NOT NULL CHECK (university IN ('University of Ghana', 'Central University')),
  year_group TEXT NOT NULL CHECK (year_group IN ('3rd Year', '4th Year')),
  gender TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
  age INTEGER,
  group_type TEXT CHECK (group_type IN ('DSBL', 'Traditional')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pre-test responses
CREATE TABLE IF NOT EXISTS pre_test_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  critical_thinking_scores JSONB NOT NULL,
  confidence_scores JSONB NOT NULL,
  competence_scores JSONB NOT NULL,
  total_ct_score DECIMAL(5,2),
  total_conf_score DECIMAL(5,2),
  total_comp_score DECIMAL(5,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Post-test responses
CREATE TABLE IF NOT EXISTS post_test_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  critical_thinking_scores JSONB NOT NULL,
  confidence_scores JSONB NOT NULL,
  competence_scores JSONB NOT NULL,
  total_ct_score DECIMAL(5,2),
  total_conf_score DECIMAL(5,2),
  total_comp_score DECIMAL(5,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Simulation attempts
CREATE TABLE IF NOT EXISTS simulation_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  procedure_id TEXT NOT NULL,
  procedure_name TEXT NOT NULL,
  score INTEGER DEFAULT 0,
  max_score INTEGER DEFAULT 10,
  decisions JSONB,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reflections
CREATE TABLE IF NOT EXISTS reflections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  procedure_id TEXT NOT NULL,
  what_went_well TEXT,
  what_would_change TEXT,
  confidence_rating INTEGER CHECK (confidence_rating BETWEEN 1 AND 5),
  key_learning TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- Enable Row Level Security (RLS) - optional for now
-- ============================================================
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE pre_test_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_test_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulation_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (no auth)
CREATE POLICY "Allow all" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON pre_test_responses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON post_test_responses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON simulation_attempts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON reflections FOR ALL USING (true) WITH CHECK (true);
