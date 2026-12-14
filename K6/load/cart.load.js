import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

export const options = {
  vus: 10,
  iterations: 100, // change to 1000 later
};

export function setup() {
  const tokens = [];

  for (const user of users) {
    const res = http.post(
      'https://api-preprod.smaketsolutions.com/api/Account/validatelogin',
      JSON.stringify({
        Username: user.username,
        Password: user.password,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (res.status === 200 && res.json('AccessToken')) {
      tokens.push(res.json('AccessToken'));
    }
  }

  return { tokens };
}

export default function (data) {

  const token = data.tokens[(__VU - 1) % data.tokens.length];

  // 🔥 GUARANTEED UNIQUE VALUES
  const unique = `${Date.now()}_${__VU}_${__ITER}`;

  const payload = {
    Cart_Prefix: 'TEST',
    CartNumber: `SB${unique}`,
    Machine_No: `SB${unique}`,
    QRCode_No: `QR${unique}`,
  };

  const res = http.post(
    'https://api-preprod.smaketsolutions.com/api/SaleOrderDetails/AddCartDetails',
    JSON.stringify(payload),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );

  check(res, {
    'cart created': r => r.status === 200,
    'CartId returned': r => r.json('CartId') !== undefined,
  });
}
