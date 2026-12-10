
-- Create announcements table
CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  title text NOT NULL
    CHECK (char_length(trim(title)) BETWEEN 1 AND 150),

  content text NOT NULL
    CHECK (char_length(trim(content)) BETWEEN 1 AND 10000),

  category text NOT NULL
    CHECK (
      category IN ('event', 'club', 'college', 'important')
    ),

  club_slug text
    CHECK (
      club_slug IS NULL OR club_slug IN (
        'technical',
        'sports',
        'media',
        'literature',
        'cultural'
      )
    ),

  event_slug text,

  created_by uuid REFERENCES auth.users(id)
    ON DELETE SET NULL,

  approved_by uuid REFERENCES auth.users(id)
    ON DELETE SET NULL,

  status text NOT NULL DEFAULT 'pending'
    CHECK (
      status IN ('pending', 'published', 'archived')
    ),

  expires_at timestamptz,

  published_at timestamptz,

  archived_at timestamptz,

  created_at timestamptz NOT NULL DEFAULT now(),

  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT announcements_category_scope_check
    CHECK (
      (category = 'college' AND club_slug IS NULL)
      OR (category = 'club' AND club_slug IS NOT NULL)
      OR category IN ('event', 'important')
    )
);

-- Indexes for public feeds and staff management
CREATE INDEX announcements_status_created_idx
ON public.announcements (status, created_at DESC);

CREATE INDEX announcements_club_created_idx
ON public.announcements (club_slug, created_at DESC);

CREATE INDEX announcements_expiry_idx
ON public.announcements (expires_at)
WHERE status = 'published' AND expires_at IS NOT NULL;

CREATE INDEX announcements_event_idx
ON public.announcements (event_slug)
WHERE event_slug IS NOT NULL;

CREATE INDEX announcements_creator_idx
ON public.announcements (created_by);

-- Automatically update updated_at
CREATE OR REPLACE FUNCTION public.set_announcements_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER announcements_updated_at_trigger
BEFORE UPDATE ON public.announcements
FOR EACH ROW
EXECUTE FUNCTION public.set_announcements_updated_at();

-- Keep direct database access restricted.
-- Server APIs use the server-only Supabase admin client.
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Archive expired published announcements every five minutes.
SELECT cron.schedule(
  'archive-expired-announcements',
  '*/5 * * * *',
  $$
    UPDATE public.announcements
    SET
      status = 'archived',
      archived_at = now()
    WHERE
      status = 'published'
      AND expires_at IS NOT NULL
      AND expires_at <= now();
  $$
);
