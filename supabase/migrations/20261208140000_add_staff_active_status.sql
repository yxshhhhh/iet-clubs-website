begin;

alter table public.staff_profiles
add column is_active boolean not null default true;

commit;