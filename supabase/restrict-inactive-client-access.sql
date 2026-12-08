-- Amanzi Africa: inactive clients must not retain access to client data or documents.
DROP POLICY IF EXISTS "Clients view own document records" ON public.client_documents;
CREATE POLICY "Clients view own document records"
ON public.client_documents
FOR SELECT TO authenticated
USING (
  (SELECT private.is_admin())
  OR EXISTS (
    SELECT 1 FROM public.clients c
    WHERE c.id = client_documents.client_id
      AND c.user_id = (SELECT auth.uid())
      AND c.client_status IS DISTINCT FROM 'inactive'
  )
);

DROP POLICY IF EXISTS "Admins and clients insert document records" ON public.client_documents;
CREATE POLICY "Admins and clients insert document records"
ON public.client_documents
FOR INSERT TO authenticated
WITH CHECK (
  (SELECT private.is_admin())
  OR (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = client_documents.client_id
        AND c.user_id = (SELECT auth.uid())
        AND c.client_status IS DISTINCT FROM 'inactive'
    )
    AND (
      engagement_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.engagements e
        WHERE e.id = client_documents.engagement_id
          AND e.client_id = client_documents.client_id
      )
    )
  )
);

DROP POLICY IF EXISTS "Clients view own engagements" ON public.engagements;
CREATE POLICY "Clients view own engagements"
ON public.engagements
FOR SELECT TO authenticated
USING (
  (SELECT private.is_admin())
  OR EXISTS (
    SELECT 1 FROM public.clients c
    WHERE c.id = engagements.client_id
      AND c.user_id = (SELECT auth.uid())
      AND c.client_status IS DISTINCT FROM 'inactive'
  )
);

DROP POLICY IF EXISTS "Clients view selected services" ON public.engagement_services;
CREATE POLICY "Clients view selected services"
ON public.engagement_services
FOR SELECT TO authenticated
USING (
  (SELECT private.is_admin())
  OR EXISTS (
    SELECT 1
    FROM public.engagements e
    JOIN public.clients c ON c.id = e.client_id
    WHERE e.id = engagement_services.engagement_id
      AND c.user_id = (SELECT auth.uid())
      AND c.client_status IS DISTINCT FROM 'inactive'
  )
);

DROP POLICY IF EXISTS "Clients view own payment records" ON public.payment_schedule;
CREATE POLICY "Clients view own payment records"
ON public.payment_schedule
FOR SELECT TO authenticated
USING (
  (SELECT private.is_admin())
  OR EXISTS (
    SELECT 1
    FROM public.engagements e
    JOIN public.clients c ON c.id = e.client_id
    WHERE e.id = payment_schedule.engagement_id
      AND c.user_id = (SELECT auth.uid())
      AND c.client_status IS DISTINCT FROM 'inactive'
  )
);

DROP POLICY IF EXISTS "Clients upload to own document folder" ON storage.objects;
CREATE POLICY "Clients upload to own document folder"
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'client-documents'
  AND (storage.foldername(name))[1] IN (
    SELECT c.id::text
    FROM public.clients c
    WHERE c.user_id = (SELECT auth.uid())
      AND c.client_status IS DISTINCT FROM 'inactive'
  )
);

DROP POLICY IF EXISTS "Clients view own document storage" ON storage.objects;
CREATE POLICY "Clients view own document storage"
ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'client-documents'
  AND (
    (SELECT private.is_admin())
    OR (storage.foldername(name))[1] IN (
      SELECT c.id::text
      FROM public.clients c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.client_status IS DISTINCT FROM 'inactive'
    )
  )
);
