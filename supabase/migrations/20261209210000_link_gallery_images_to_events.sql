ALTER TABLE public.gallery_images
ADD COLUMN event_slug text;

ALTER TABLE public.gallery_images
ADD CONSTRAINT gallery_images_event_slug_fkey
FOREIGN KEY (event_slug)
REFERENCES public.events (slug)
ON UPDATE CASCADE
ON DELETE SET NULL;

CREATE INDEX gallery_images_event_created_idx
ON public.gallery_images (event_slug, created_at DESC)
WHERE event_slug IS NOT NULL;
