export interface Item {
  id: string;
  name: string;
  vendor: string;
  quantity: number;
  image_url: string | null;
  category: string;
  sku: string | null;
  description: string | null;
  finish: string | null;
  notes: string | null;
  suggested_sell_price: number | null;
  created_at: string;
  updated_at: string;
}

export interface Vendor {
  id: string;
  name: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export type NewItemInput = {
  name: string;
  vendor: string;
  quantity: number;
  category: string;
  sku?: string;
  description?: string;
  finish?: string;
  notes?: string;
  image_url?: string;
  suggested_sell_price?: number;
};

export type SellAction =
  | { action: "delta"; amount: number }
  | { action: "set"; value: number };
