import { check } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import { searchProducts } from '../common/proforma.api.js';

export let options = {
  vus: 1,
  iterations: 1,
};

export default function () {
  const tokens = loginAllUsers();

  let res = searchProducts(tokens[0]);

  check(res, {
    'Smoke OK': (r) => r.status === 200,
  });
}