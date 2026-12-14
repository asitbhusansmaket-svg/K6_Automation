import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import {
  searchProducts,
  searchCustomers,
  createProforma,
} from '../common/proforma.api.js';

export let options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 20 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.02'],
  },
};

export function setup() {
  return loginAllUsers();
}

export default function (tokens) {
  const token = tokens[Math.floor(Math.random() * tokens.length)];

  // 1️⃣ Product Search
  let productRes = searchProducts(token);
  check(productRes, { 'Product OK': (r) => r.status === 200 });

  let product = productRes.json()[0];

  // 2️⃣ Customer Search
  let customerRes = searchCustomers(token);
  check(customerRes, { 'Customer OK': (r) => r.status === 200 });

  let customer = customerRes.json()[0];

  // 3️⃣ Create Proforma
  let payload = {
    IsTaxable: true,
    IsGstType: true,
    CustomerId: customer.Id,
    Sub_Total: 120,
    TotalAmount: 120,
    productDetails: [
      {
        BatchId: "B_No/203773/06/02/2026/209286",
        ProductID: product.ProductId,
        Quantity: 1,
        Rate: 120,
        Amount: 120,
      },
    ],
  };

  let createRes = createProforma(token, payload);

  check(createRes, {
    'Proforma Created': (r) => r.status === 200,
  });

  sleep(1);
}