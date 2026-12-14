/*export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '1m', target: 200 },
    { duration: '1m', target: 0 }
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

// STRESS TEST CONFIGURATION
export const options = {
  stages: [
    // Initial validation
    { duration: '1m', target: 10 },
    { duration: '2m', target: 10 },

     // Gradually increase load
    { duration: '1m', target: 20 },
    { duration: '2m', target: 20 },

    { duration: '1m', target: 50 },
    { duration: '2m', target: 50 },

    { duration: '1m', target: 100 },
    { duration: '2m', target: 100 },
    { duration: '2m', target: 0 }
  ],
  gracefulRampDown: '2m',
  gracefulStop: '2m',
};

// LOGIN ALL USERS BEFORE THE TEST
export function setup() {
  return loginAllUsers();
}

// MAIN STRESS TEST WORKFLOW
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
