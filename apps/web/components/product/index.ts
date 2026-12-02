import type { Product } from '@/types';

export interface ProductCardContract {
  product: Product;
  priorityImage?: boolean;
  listName?: string;
}

export interface ProductFilterContract {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  inStockOnly?: boolean;
}
