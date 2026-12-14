import http from 'k6/http';
import { SharedArray } from 'k6/data';
import { loginAllUsers } from '../common/auth.js';

// Predefined customers (20)
const customers = new SharedArray('customers', () =>
  JSON.parse(open('../data/customers.json'))
);

// 🔐 LOGIN ONCE (auth.js untouched)
export function setup() {
  const tokens = loginAllUsers();
  return { tokens };
}

export const options = {
  stages: [
    { duration: '30s', target: 5 },
    { duration: '1m', target: 10 },
    { duration: '1m', target: 10 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function (data) {
  // Round-robin token usage
  const token = data.tokens[__VU % data.tokens.length];

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // Create all 20 customers per iteration
  for (let i = 0; i < customers.length; i++) {
    http.post(
      'https://backend-prepod.smaketsolutions.com/api/Account/AddCustomer',
      JSON.stringify(customers[i]),
      { headers }
    );
  }
}
