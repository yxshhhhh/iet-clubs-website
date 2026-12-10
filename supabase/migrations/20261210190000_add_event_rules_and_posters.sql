ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS rules text,
ADD COLUMN IF NOT EXISTS poster_url text,
ADD COLUMN IF NOT EXISTS poster_path text;
