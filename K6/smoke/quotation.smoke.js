// smoke/quotation.smoke.js

import { check } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import { searchProducts } from '../common/quotation.api.js';

export let options = {
  vus: 1,
  iterations: 1,
};

export default function () {
  const tokens = loginAllUsers();

  const res = searchProducts(tokens[0]);

  check(res, {
    'Smoke OK': (r) => r.status === 200,
  });
}