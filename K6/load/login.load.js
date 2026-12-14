import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

export const options = {
  stages: [
  { duration: '5s', target: 50 },
    { duration: '5s', target: 100 },
    { duration: '5s', target: 500 },
    { duration: '5s', target: 1000 },
    { duration: '5s', target: 2000 },
    { duration: '5s', target: 3000 },
    { duration: '5s', target: 4000 },
    { duration: '5s', target: 5000 },
    { duration: '5s', target: 6000 },
    { duration: '5s', target: 7000 },
    { duration: '5s', target: 8000 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['avg<5000'],
  },
};

export default function () {
  const user = users[(__VU - 1) % users.length];
  //const user = users[Math.floor(Math.random() * users.length)];

  const res = http.post(
    'https://backend-prepod.smaketsolutions.com/api/Account/validatelogin',
    JSON.stringify({
      Username: user.username,
      Password: user.password,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(res, {
    'login success': r => r.status === 200,
    'token returned': r => r.json('AccessToken') !== undefined,
  });
}
