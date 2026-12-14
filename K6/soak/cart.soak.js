import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 20,
  duration: '1h',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<3000'],
  },
};

// 🔑 Login once
export function setup() {
  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/Account/validatelogin',
    JSON.stringify({
      Username: 'NoCounterSmaket',
      Password: 'NoCounterSmaket@123',
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(res, { 'login ok': r => r.status === 200 });

  return {
    token: res.json('AccessToken'),
  };
}

// ♻️ Long-running cart creation
export default function (data) {
  const unique = `${__VU}_${Date.now()}`;

  const payload = {
    Cart_Prefix: 'SOAK',
    CartNumber: `SOAK_${unique}`,
    Machine_No: `SOAK_${unique}`,
    QRCode_No: `SOAK_${unique}`,
  };

  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/SaleOrderDetails/AddCartDetails',
    JSON.stringify(payload),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${data.token}`,
      },
    }
  );

  check(res, {
    'cart created': r => r.status === 200,
  });
}


// Memory leaks

// DB saturation

// Token expiry issues