-- Add USN column to club_members table
ALTER TABLE public.club_members ADD COLUMN IF NOT EXISTS usn TEXT;