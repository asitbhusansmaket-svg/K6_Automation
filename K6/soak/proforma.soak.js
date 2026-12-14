import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import { searchProducts } from '../common/proforma.api.js';

export let options = {
  vus: 10,
  duration: '15m',
};

export function setup() {
  return loginAllUsers();
}

export default function (tokens) {
  const token = tokens[Math.floor(Math.random() * tokens.length)];

  let res = searchProducts(token);

  check(res, {
    'Soak OK': (r) => r.status === 200,
  });

  sleep(1);
}