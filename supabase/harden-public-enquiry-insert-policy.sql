-- Amanzi Africa: restrict public enquiry submissions to new, unlinked records.
-- The AFTER INSERT trigger assigns client_id after this policy check.
DROP POLICY IF EXISTS "Public can submit enquiries" ON public.public_enquiries;

CREATE POLICY "Public can submit enquiries"
ON public.public_enquiries
FOR INSERT
TO anon, authenticated
WITH CHECK (
  consent IS TRUE
  AND status = 'new'
  AND client_id IS NULL
  AND char_length(trim(full_name)) BETWEEN 2 AND 180
  AND char_length(trim(email)) BETWEEN 5 AND 254
  AND char_length(trim(phone)) BETWEEN 7 AND 50
);
