import http from 'k6/http';
import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';

export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '30s', target: 50 },
    //{ duration: '30s', target: 100 },
    //{ duration: '30s', target: 150 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.20'],
    http_req_duration: ['p(95)<6000'],
  },
};

export function setup() {
  const tokens = loginAllUsers();
  return { tokens };
}

export default function (data) {
  const token = data.tokens[__VU % data.tokens.length];

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const res = http.post(
    'https://backend-prepod.smaketsolutions.com/api/Billing/Create',
    JSON.stringify({
      CustmerId: 2551,
      IsTaxable: true,
      IsGstType: true,
      BillingUserType: 2,
      placeofsupplyId: 29,
      Sub_Total: 240,
      TotalAmount: 240,
      productDetails: [
        { ProductID: 203773, Quantity: 1, Rate: 120, Amount: 120 }
      ]
    }),
    { headers }
  );

  check(res, { 'sale attempted': (r) => r.status >= 200 });

  sleep(1);
}
