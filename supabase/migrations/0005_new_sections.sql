-- ==============================================================================
-- UNRAM Office of International Affairs (OIA) CMS
-- Migration: 0005_new_sections.sql
-- Description: Strictly additive update to public.save_site_section() extending
--              the allowlist with 'quickLinks', 'audiences', and 'navigation'.
--              Preserves SECURITY DEFINER, search_path = '', admin auth check,
--              optimistic version concurrency, and site_content_history trigger.
--              Does NOT modify any other tables, triggers, or policies.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.save_site_section(
  section text,
  value jsonb,
  expected_version integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_current RECORD;
  v_new_version integer;
  v_new_updated_at timestamptz := now();
  v_allowed_sections text[] := ARRAY[
    'hero',
    'about',
    'admissionSteps',
    'stats',
    'services',
    'faq',
    'contact',
    'guides',
    'partners',
    'quickLinks',
    'audiences',
    'navigation'
  ];
BEGIN
  -- Verify admin authorization
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya akun admin yang dapat menyimpan perubahan.'
      USING ERRCODE = '42501';
  END IF;

  -- Validate allowlist
  IF NOT (section = ANY(v_allowed_sections)) THEN
    RAISE EXCEPTION 'Seksi tidak valid: "%". Seksi harus terdaftar dalam allowlist resmi.', section
      USING ERRCODE = '22023';
  END IF;

  -- Lock row for concurrency check
  SELECT * INTO v_current
  FROM public.site_content
  WHERE id = 'main'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Baris konten utama tidak ditemukan.'
      USING ERRCODE = 'P0002';
  END IF;

  -- Optimistic concurrency check
  IF expected_version IS NOT NULL AND v_current.version <> expected_version THEN
    RAISE EXCEPTION 'version_conflict: Konten telah diperbarui oleh pengguna lain (versi server: %, versi Anda: %).', v_current.version, expected_version
      USING ERRCODE = 'P0004';
  END IF;

  v_new_version := v_current.version + 1;

  -- Set transaction context for history trigger
  PERFORM set_config('unram.current_section', section, true);

  -- Update only the target section
  UPDATE public.site_content
  SET
    content = jsonb_set(COALESCE(content, '{}'::jsonb), ARRAY[section], value, true),
    version = v_new_version,
    updated_at = v_new_updated_at,
    updated_by = auth.uid()
  WHERE id = 'main';

  RETURN jsonb_build_object(
    'success', true,
    'version', v_new_version,
    'updated_at', v_new_updated_at,
    'section', section
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.save_site_section(text, jsonb, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_site_section(text, jsonb, integer) TO authenticated;
