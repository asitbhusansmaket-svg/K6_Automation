/*export const options = {
  stages: [
    { duration: '10m', target: 10 },
    { duration: '2h', target: 10 },
    { duration: '10m', target: 0 }
  ]
};
*/


import { loginAllUsers } from '../common/auth.js';

import { generateProduct } from '../data/product.config.js';

import {
  addProduct,
  addProductCost,
  addOrgProductCost
} from '../common/productManagement.api.js';

import { addOpeningStock } from '../common/inventory.api.js';

// SOAK TEST CONFIGURATION
export const options = {
  stages: [
    { duration: '10m', target: 10 },
    { duration: '2h', target: 10 },
    { duration: '10m', target: 0 }
  ]
};

// LOGIN ALL USERS BEFORE THE TEST
export function setup() {
  return loginAllUsers();
}

// MAIN SOAK TEST WORKFLOW
export default function (tokens) {

  // Assign token to the current VU
  const token = tokens[(__VU - 1) % tokens.length];

  // Generate product test data
  const product = generateProduct();

  // 1. Create Product
  const productId = addProduct(token, product);

  // 2. Add Product Cost
  addProductCost(token, productId, product);

  // 3. Add Organization Product Cost
  addOrgProductCost(token, productId, product);

  // 4. Add Opening Stock
  addOpeningStock(
    token,
    productId,
    product.openingStock
  );

  // Print result in terminal
  console.log(
    `VU ${__VU} created product ${productId}`
  );
}

