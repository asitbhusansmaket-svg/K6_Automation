import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

export const options = {
  scenarios: {
    cart_load_test: {
      executor: 'per-vu-iterations',
      vus: 50,          // 50 concurrent workers
      iterations: 100,  // carts per user
      maxDuration: '5m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<3000'],
  },
};

// LOGIN ALL USERS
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

  if (tokens.length === 0) {
    throw new Error('❌ No users logged in');
  }

  return { tokens };
}

//CART CREATION
export default function (data) {
  // Rotate users across VUs
  const token = data.tokens[(__VU - 1) % data.tokens.length];

  const id = `${__VU}_${__ITER}_${Date.now()}`;

  const payload = {
    Cart_Prefix: 'LOAD',
    CartNumber: `SB${id}`,
    Machine_No: `SB${id}`,
    QRCode_No: `QR${id}`,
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

// HTML REPORT
export function handleSummary(data) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  return {
    [`reports/cart-multiuser-${ts}.html`]: htmlReport(data),
    stdout: textSummary(data),
  };
}


// Goal:

// Normal business traffic

// Expected concurrency

// SLA validation

// Example:

// 50 users

// Each creates carts

// Peak but stable