-- Articoli del blog: file JSON posts/<slug>.json in un bucket privato, letti e scritti solo dal server (service_role).
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('sito-blog', 'sito-blog', FALSE, 1048576, ARRAY['application/json'])
ON CONFLICT (id) DO NOTHING;
