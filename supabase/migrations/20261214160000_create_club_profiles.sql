
-- Public, editable content for each IET club.
-- Staff permissions remain managed by staff_profiles.

CREATE TABLE public.club_profiles (
  club_slug text PRIMARY KEY
    CHECK (
      club_slug IN (
        'technical',
        'sports',
        'media',
        'literature',
        'cultural'
      )
    ),

  -- Club information
  about text,
  mission text,
  activities text,

  -- Faculty mentor
  mentor_name text,
  mentor_designation text,
  mentor_bio text,
  mentor_photo_path text,

  -- Club secretary
  secretary_name text,
  secretary_designation text,
  secretary_bio text,
  secretary_photo_path text,

  -- Audit information
  updated_by uuid REFERENCES auth.users(id)
    ON DELETE SET NULL,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Keep profile timestamps current.
CREATE OR REPLACE FUNCTION public.set_club_profiles_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER club_profiles_updated_at_trigger
BEFORE UPDATE ON public.club_profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_club_profiles_updated_at();

-- Direct database access stays restricted.
-- Protected changes will go through server-side APIs.
ALTER TABLE public.club_profiles ENABLE ROW LEVEL SECURITY;

-- Create an initially empty profile for each club.
INSERT INTO public.club_profiles (club_slug)
VALUES
  ('technical'),
  ('sports'),
  ('media'),
  ('literature'),
  ('cultural')
ON CONFLICT (club_slug) DO NOTHING;
