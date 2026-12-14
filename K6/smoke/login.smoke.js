import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

export const options = {
  vus: 1,
  duration: '30s',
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
    'login status 200': r => r.status === 200,
    'AccessToken exists': r => r.json('AccessToken') !== undefined,
  });
}
