import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import { searchProducts } from '../common/quotation.api.js';

export let options = {
  vus: 10,
  duration: '15m', // can increase to 1h+
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.02'],
  },
};

export function setup() {
  return loginAllUsers();
}

export default function (tokens) {
  const token = tokens[Math.floor(Math.random() * tokens.length)];

  let res = searchProducts(token);

  check(res, {
    'Soak API OK': (r) => r.status === 200,
  });

  sleep(1);
}