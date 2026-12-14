import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '30s', target: 200 },
    { duration: '30s', target: 500 },
    { duration: '30s', target: 0 },
  ],
};

export function setup() {
  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/Account/validatelogin',
    JSON.stringify({
      Username: 'NoCounterSmaket',
      Password: 'NoCounterSmaket@123',
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  return { token: res.json('AccessToken') };
}

export default function (data) {
  const id = `${__VU}_${__ITER}_${Date.now()}`;

  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/SaleOrderDetails/AddCartDetails',
    JSON.stringify({
      Cart_Prefix: 'STR',
      CartNumber: `S${id}`,
      Machine_No: `S${id}`,
      QRCode_No: `S${id}`,
    }),
    {
      headers: {
        Authorization: `Bearer ${data.token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  check(res, { 'response received': r => r.status !== 0 });
}


// Push beyond capacity

// Find bottlenecks

// Observe failures