-- Vendor/category filter and autocomplete lists are now derived live from
-- items.vendor / items.category on the client, instead of separate lookup
-- tables that could drift out of sync with manual edits (e.g. via the
-- Supabase Table Editor bypassing the app's upsert-on-create logic).

drop table if exists vendors;
drop table if exists categories;
