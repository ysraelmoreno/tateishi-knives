-- SEO editável da faca (T26, SEO.md §5). NULL = usa o template (SEO.md §4.2) / a capa.
ALTER TABLE knives ADD COLUMN seo_title TEXT;
ALTER TABLE knives ADD COLUMN seo_description TEXT;
ALTER TABLE knives ADD COLUMN og_image TEXT;
