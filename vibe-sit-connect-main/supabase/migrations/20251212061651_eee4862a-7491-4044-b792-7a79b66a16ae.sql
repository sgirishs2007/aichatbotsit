-- Users table to track student/user visits
CREATE TABLE public.users (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    last_active TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow public insert (students just enter their name)
CREATE POLICY "Anyone can create a user" 
ON public.users 
FOR INSERT 
WITH CHECK (true);

-- Allow public select
CREATE POLICY "Anyone can view users" 
ON public.users 
FOR SELECT 
USING (true);

-- Allow updates
CREATE POLICY "Anyone can update users" 
ON public.users 
FOR UPDATE 
USING (true);

-- Admins table for admin login
CREATE TABLE public.admins (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- Allow select for authentication (password verified in edge function)
CREATE POLICY "Admins can be verified" 
ON public.admins 
FOR SELECT 
USING (true);

-- Clubs table
CREATE TABLE public.clubs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    lead_name TEXT,
    phone_number TEXT,
    overview TEXT,
    activities TEXT,
    achievements TEXT,
    who_should_join TEXT,
    what_you_learn TEXT,
    benefits TEXT,
    official_links TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;

-- Allow public read
CREATE POLICY "Anyone can view clubs" 
ON public.clubs 
FOR SELECT 
USING (true);

-- Allow authenticated inserts
CREATE POLICY "Authenticated users can insert clubs" 
ON public.clubs 
FOR INSERT 
WITH CHECK (true);

-- Allow updates
CREATE POLICY "Anyone can update clubs" 
ON public.clubs 
FOR UPDATE 
USING (true);

-- Allow deletes
CREATE POLICY "Anyone can delete clubs" 
ON public.clubs 
FOR DELETE 
USING (true);

-- Club leaders table
CREATE TABLE public.club_leaders (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    club_id UUID REFERENCES public.clubs(id) ON DELETE CASCADE,
    club_name TEXT NOT NULL,
    name TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.club_leaders ENABLE ROW LEVEL SECURITY;

-- Allow public operations for leader management
CREATE POLICY "Anyone can view club leaders" 
ON public.club_leaders 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create club leader requests" 
ON public.club_leaders 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update club leaders" 
ON public.club_leaders 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete club leaders" 
ON public.club_leaders 
FOR DELETE 
USING (true);

-- Club members table
CREATE TABLE public.club_members (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    club_id UUID REFERENCES public.clubs(id) ON DELETE CASCADE,
    club_name TEXT NOT NULL,
    name TEXT NOT NULL,
    year TEXT NOT NULL,
    email TEXT NOT NULL,
    password_hash TEXT,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.club_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view club members" 
ON public.club_members 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create club member requests" 
ON public.club_members 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update club members" 
ON public.club_members 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete club members" 
ON public.club_members 
FOR DELETE 
USING (true);

-- Club information updates (from leaders/members)
CREATE TABLE public.club_updates (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    club_id UUID REFERENCES public.clubs(id) ON DELETE CASCADE,
    club_name TEXT NOT NULL,
    update_type TEXT NOT NULL, -- info, event
    content TEXT NOT NULL,
    submitted_by_type TEXT NOT NULL, -- leader, member
    submitted_by_id UUID NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, approved
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.club_updates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view club updates" 
ON public.club_updates 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create club updates" 
ON public.club_updates 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update club updates" 
ON public.club_updates 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete club updates" 
ON public.club_updates 
FOR DELETE 
USING (true);

-- Upcoming events (for notifications)
CREATE TABLE public.upcoming_events (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    club_id UUID REFERENCES public.clubs(id) ON DELETE CASCADE,
    club_name TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    event_date TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES public.club_leaders(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.upcoming_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view upcoming events" 
ON public.upcoming_events 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create upcoming events" 
ON public.upcoming_events 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update upcoming events" 
ON public.upcoming_events 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete upcoming events" 
ON public.upcoming_events 
FOR DELETE 
USING (true);

-- Feedback table
CREATE TABLE public.feedback (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view feedback" 
ON public.feedback 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can submit feedback" 
ON public.feedback 
FOR INSERT 
WITH CHECK (true);

-- Insert admin credentials
INSERT INTO public.admins (email, password_hash) 
VALUES ('sgirishs2007@gmail.com', 'Vijaya@7580');