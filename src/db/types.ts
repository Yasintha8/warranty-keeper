import type { SQLiteDatabase } from 'expo-sqlite';

export type Db = Pick<SQLiteDatabase, 'execAsync' | 'runAsync' | 'getAllAsync' | 'getFirstAsync' | 'withTransactionAsync'>;

export type ProductRow = {
  id: number; name: string; brand: string; shop: string; price_cents: number | null;
  purchase_date: string; warranty_months: number; expiry_date: string; notes: string;
  created_at: string; updated_at: string;
};
export type ProductData = Omit<ProductRow, 'id' | 'created_at' | 'updated_at'>;
