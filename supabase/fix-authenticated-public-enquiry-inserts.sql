-- Amanzi Africa: safely allow authenticated visitors to submit enquiries.
-- Run in the Supabase SQL Editor for project ycerajvpuvhesmoigmms.
-- Does not drop or replace the existing anonymous insert policy.
-- Does not grant authenticated users read, update, or delete access.

grant insert on table public.public_enquiries to authenticated;

drop policy if exists "Authenticated visitors can submit enquiries" on public.public_enquiries;
create policy "Authenticated visitors can submit enquiries"
on public.public_enquiries
for insert
to authenticated
with check (
  consent = true
  and char_length(trim(full_name)) between 2 and 180
  and char_length(trim(email)) between 5 and 254
  and char_length(trim(phone)) between 7 and 50
);
