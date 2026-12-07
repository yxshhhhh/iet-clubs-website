begin;

alter table public.staff_profiles
drop constraint staff_profiles_role_check;

alter table public.staff_profiles
add constraint staff_profiles_role_check
check (
  role = any (
    array[
      'admin'::text,
      'mentor'::text,
      'secretary'::text
    ]
  )
);

commit;