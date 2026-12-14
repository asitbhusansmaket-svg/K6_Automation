import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';
import { searchProduct, initiateTransfer, getTransfers } from '../common/stockTransfer.api.js';
import { buildPayload } from '../data/stockTransferData.js';

export let options = {
  vus: 10,
  duration: '2m',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.01'],
  },
};

let tokens = []; // global per VU

export default function () {

  // ✅ LOGIN ONLY ONCE PER VU
  if (tokens.length === 0) {
    tokens = loginAllUsers(); // now runs in VU context ✔
  }

  const token = tokens[__VU % tokens.length];

  // STEP 1: Search Product
  const searchRes = searchProduct(token);

  check(searchRes, {
    'search success': (r) => r.status === 200,
  });

  const body = JSON.parse(searchRes.body);

  if (!body || body.length === 0) {
    console.error('No product found');
    return;
  }

  const product = body[0];

  // STEP 2: Initiate Transfer
  const payload = buildPayload(product);

  const transferRes = initiateTransfer(payload, token);

  check(transferRes, {
    'transfer created': (r) => r.status === 200,
  });

  // STEP 3: Get List
  const listRes = getTransfers(token);

  check(listRes, {
    'list fetched': (r) => r.status === 200,
  });

  sleep(1);
}