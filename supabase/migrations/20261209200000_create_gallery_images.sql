CREATE TABLE public.gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_slug text NOT NULL CHECK (
    club_slug IN (
      'technical',
      'sports',
      'media',
      'literature',
      'cultural'
    )
  ),
  storage_path text NOT NULL UNIQUE,
  caption text NOT NULL DEFAULT '',
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX gallery_images_club_created_idx
ON public.gallery_images (club_slug, created_at DESC);

ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
