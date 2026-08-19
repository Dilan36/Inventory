-- Adds a human-readable "name" field, shown as the card's main heading
-- instead of the SKU (which moves to the detail view only).

alter table items add column if not exists name text not null default '';
