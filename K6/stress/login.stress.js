import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

export const options = {
  stages: [
    { duration: '5s', target: 50 },
    { duration: '5s', target: 150 },
    { duration: '5s', target: 300 },
    { duration: '5s', target: 500 },
    { duration: '5s', target: 1000 },
    { duration: '5s', target: 1500 },
    { duration: '5s', target: 2000 },
    { duration: '5s', target: 2500 },
    { duration: '5s', target: 3000 },
    { duration: '5s', target: 3500 },
    { duration: '5s', target: 4000 },
    { duration: '5s', target: 4500 },
    { duration: '5s', target: 5000 },
    { duration: '5s', target: 0 },
  ],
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
    'response received': r => r.status !== 0,
  });
}
