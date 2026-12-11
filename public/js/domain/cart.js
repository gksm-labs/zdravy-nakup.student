import { BASKET_SIZE } from "../config.js";

export function getCartItems(cartIds, items) {
  return cartIds.map((id) => items.find((item) => item.id === id));
}

export function getCartTotal(cartItems) {
  return cartItems.reduce((total, item) => total + item.price, 0);
}

export function getRawPoints(cartItems) {
  return cartItems.reduce((total, item) => total + item.pts, 0);
}

export function toggleCartItem(cartIds, itemId, validIds) {
  if (!validIds.includes(itemId)) return { cart: [...cartIds], status: "unknown" };
  if (cartIds.includes(itemId)) {
    return { cart: cartIds.filter((id) => id !== itemId), status: "removed" };
  }
  if (cartIds.length >= BASKET_SIZE) return { cart: [...cartIds], status: "full" };
  return { cart: [...cartIds, itemId], status: "added" };
}
