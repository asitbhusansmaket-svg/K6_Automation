import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import { searchProducts } from '../common/quotation.api.js';

export let options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '30s', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '30s', target: 150 }, // 🔥 Peak load
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
  },
};

export function setup() {
  return loginAllUsers();
}

export default function (tokens) {
  const token = tokens[Math.floor(Math.random() * tokens.length)];

  let res = searchProducts(token);

  check(res, {
    'Stress API OK': (r) => r.status === 200,
  });

  sleep(0.5);
}