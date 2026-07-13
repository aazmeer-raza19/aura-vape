export const DEFAULT_STOCK = 100;
export const MAX_CART_QUANTITY = 99;

export function getAvailableStock(stock?: number | null) {
  if (stock === undefined || stock === null) return 0;
  return Math.max(0, stock);
}

export function getCartStockLimit(stock?: number | null) {
  const available = getAvailableStock(stock);
  if (available <= 0) return 0;
  return Math.min(available, MAX_CART_QUANTITY);
}

export function isInStock(stock?: number | null) {
  return getAvailableStock(stock) > 0;
}

export function clampCartQuantity(quantity: number, stock?: number | null) {
  const limit = getCartStockLimit(stock);
  if (limit <= 0) return 0;
  return Math.min(Math.max(1, quantity), limit);
}
