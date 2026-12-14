import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import { searchProducts } from '../common/proforma.api.js';

export let options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '30s', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '30s', target: 150 },
    { duration: '30s', target: 0 },
  ],
};

export function setup() {
  return loginAllUsers();
}

export default function (tokens) {
  const token = tokens[Math.floor(Math.random() * tokens.length)];

  let res = searchProducts(token);

  check(res, {
    'Stress OK': (r) => r.status === 200,
  });

  sleep(0.5);
}