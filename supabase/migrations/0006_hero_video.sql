-- ============================================================================
-- Migration 0006: Allow MP4 & WebM Video Uploads in site-media Bucket
-- Strictly additive UPDATE: extends allowed_mime_types without modifying
-- file_size_limit (10 MB) or any RLS storage policies.
-- Run manually in Supabase Dashboard -> SQL Editor.
-- ============================================================================

UPDATE storage.buckets
SET allowed_mime_types = ARRAY(
  SELECT DISTINCT mime
  FROM unnest(
    COALESCE(allowed_mime_types, ARRAY[]::text[]) || ARRAY['video/mp4', 'video/webm']
  ) AS mime
)
WHERE id = 'site-media';
