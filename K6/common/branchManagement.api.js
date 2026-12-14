import http from "k6/http";
import { check } from "k6";

const BASE_URL = "https://api-preprod.smaketsolutions.com";

export function createBranch(token, payload) {

  const url = `${BASE_URL}/api/org/CreateBranch?token=${token}`;

  const res = http.post(
    url,
    JSON.stringify(payload),
    {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "Token": token
      }
    }
  );

  console.log(`STATUS: ${res.status}`);
  console.log(`BODY: ${res.body}`);

  check(res, {
    "CreateBranch success": (r) => r.status === 200
  });

  return res;
}