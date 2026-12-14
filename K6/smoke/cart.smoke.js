import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 1,
  iterations: 5,
};

export function setup() {
  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/Account/validatelogin',
    JSON.stringify({ Username: 'NoCounterSmaket', Password: 'NoCounterSmaket@123' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  return { token: res.json('AccessToken') };
}

export default function (data) {
  const id = `${__VU}_${__ITER}_${Date.now()}`;
  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/SaleOrderDetails/AddCartDetails',
    JSON.stringify({
      Cart_Prefix: 'SMOKE',
      CartNumber: `SB${id}`,
      Machine_No: `SB${id}`,
      QRCode_No: `QR${id}`,
    }),
    { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.token}` } }
  );

  check(res, { 'cart created': r => r.status === 200 });
}


// Verify login works

// Verify cart creation works

// No performance pressure