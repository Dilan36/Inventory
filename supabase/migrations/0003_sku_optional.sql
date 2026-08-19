-- SKU is no longer required when adding an item. The unique constraint stays
-- (Postgres allows any number of NULLs in a unique column, so this doesn't
-- block multiple items from having no SKU).

alter table items alter column sku drop not null;
