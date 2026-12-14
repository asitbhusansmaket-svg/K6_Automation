import { loginAllUsers } from '../common/auth.js';
import { generateProduct } from '../data/product.config.js';
import {
  addProduct,
  addProductCost,
  addOrgProductCost
} from '../common/productManagement.api.js';
import { addOpeningStock } from '../common/inventory.api.js';

// 🔥 VUs = number of users
export const options = {
  vus: 100,          // MUST match users.json count
  iterations: 100  // 1 iteration per user
};

export function setup() {
  return loginAllUsers(); // returns all tokens
}

export default function (tokens) {
  // 🔥 each VU gets its own user
  const token = tokens[(__VU - 1) % tokens.length];

  const product = generateProduct();
  const productId = addProduct(token, product);

  addProductCost(token, productId, product);
  addOrgProductCost(token, productId, product);
  addOpeningStock(token, productId, product.openingStock);

  console.log(`VU ${__VU} created product ${productId}`);
}
