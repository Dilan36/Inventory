-- Allow duplicate SKUs across items.

alter table items drop constraint if exists items_sku_key;
