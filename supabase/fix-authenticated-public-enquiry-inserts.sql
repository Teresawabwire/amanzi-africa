-- Amanzi Africa: allow enquiry submissions from authenticated browser sessions.
-- Run in the Supabase SQL Editor for project ycerajvpuvhesmoigmms.
-- This is an additive permissions fix for the existing public_enquiries table.
-- It does not grant authenticated users SELECT, UPDATE, or DELETE access.

grant insert on table public.public_enquiries to anon, authenticated;

drop policy if exists "Public can submit enquiries" on public.public_enquiries;
create policy "Public can submit enquiries"
on public.public_enquiries
for insert
to anon, authenticated
with check (
  consent = true
  and char_length(trim(full_name)) between 2 and 180
  and char_length(trim(email)) between 5 and 254
  and char_length(trim(phone)) between 7 and 50
);
