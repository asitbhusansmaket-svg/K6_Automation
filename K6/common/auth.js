import http from 'k6/http';
import { SharedArray } from 'k6/data';

const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

export function loginAllUsers() {
  let tokens = [];

  for (const user of users) {
    const res = http.post(
      'https://backend-prepod.smaketsolutions.com/api/Account/validatelogin',
      JSON.stringify({
        Username: user.username,
        Password: user.password,
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (res.status === 200) {
      const token = res.json('AccessToken');
      if (token) {
        tokens.push(token);
      }
    }
  }

  if (tokens.length === 0) {
    throw new Error('❌ No AccessTokens created');
  }

  return tokens;
}
