import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

/*
================================================
LOAD USERS
================================================
*/
const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

/*
================================================
PERFORMANCE CONFIG
- 10 users
- EACH user creates 100 carts
================================================
*/
export const options = {
  scenarios: {
    per_user_cart_creation: {
      executor: 'per-vu-iterations',
      vus: 10,
      iterations: 10000,
      maxDuration: '10m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<3000'],
  },
};

/*
================================================
LOGIN ONCE PER USER
================================================
*/
export function setup() {
  const tokens = [];

  for (const user of users) {
    const res = http.post(
      'https://api-preprod.smaketsolutions.com/api/Account/validatelogin',
      JSON.stringify({
        Username: user.username,
        Password: user.password,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (res.status === 200 && res.json('AccessToken')) {
      tokens.push(res.json('AccessToken'));
    }
  }

  if (tokens.length < users.length) {
    throw new Error('❌ Some users failed to login');
  }

  return { tokens };
}

/*
================================================
CREATE CART (PER USER)
================================================
*/
export default function (data) {

  // Each VU sticks to ONE user/token
  const token = data.tokens[__VU - 1];

  // Guaranteed unique per user + iteration
  const unique = `${__VU}_${__ITER}_${Date.now()}`;

  const payload = {
    Cart_Prefix: 'TEST',
    CartNumber: `SB${unique}`,
    Machine_No: `SB${unique}`,
    QRCode_No: `QR${unique}`,
  };

  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/SaleOrderDetails/AddCartDetails',
    JSON.stringify(payload),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );

  check(res, {
    'cart created': r => r.status === 200,
    'CartId returned': r => r.json('CartId') !== undefined,
  });
}

/*
================================================
HTML REPORT (AUTOMATIC)
================================================
*/
export function handleSummary(data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

  return {
    [`reports/cart-peruser-${timestamp}.html`]: htmlReport(data),
    stdout: textSummary(data),
  };
}
