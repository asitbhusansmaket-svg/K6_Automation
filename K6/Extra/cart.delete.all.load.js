import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { loginAllUsers } from '../common/auth.js';

// ==============================
// Load users from users.json
// ==============================
const users = new SharedArray('users', () =>
  JSON.parse(open('../data/users.json'))
);

// ==============================
// k6 Options
// ==============================
export const options = {
  scenarios: {
    delete_carts_per_user: {
      executor: 'per-vu-iterations',
      vus: users.length,      // 🔥 1 VU per user
      iterations: 1,          // each user runs once
      maxDuration: '10m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<3000'],
  },
};

// ==============================
// Main Test Logic
// ==============================
export default function () {
  // Map VU → user
  const userIndex = (__VU - 1) % users.length;
  const user = users[userIndex];

  // Login as this user
  const tokens = loginAllUsers();
  const token = tokens[userIndex];

  const rowCount = 1000;   // carts per page
  let pageNo = 1;
  let totalDeleted = 0;

  console.log(`🚀 Starting cart cleanup for user: ${user.username}`);

  while (true) {
    // ------------------------------
    // Fetch carts (pagination)
    // ------------------------------
    const listRes = http.get(
      `https://api-preprod.smaketsolutions.com/api/SaleOrderDetails/GetAllCartDetailsByOrg` +
      `?sortOrder=desc&pageNo=${pageNo}&rowCount=${rowCount}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    check(listRes, {
      'cart list fetched': r => r.status === 200,
    });

    const carts = listRes.json();

    // ------------------------------
    // Stop if no carts left
    // ------------------------------
    if (!Array.isArray(carts) || carts.length === 0) {
      console.log(`✅ ${user.username} → total carts deleted: ${totalDeleted}`);
      break;
    }

    console.log(
      `📄 ${user.username} → page ${pageNo}, carts found: ${carts.length}`
    );

    // ------------------------------
    // Delete carts for this page
    // ------------------------------
    carts.forEach(cart => {
      const delRes = http.post(
        `https://api-preprod.smaketsolutions.com/api/SaleOrderDetails/DeleteCart` +
        `?CartId=${cart.CartId}&IsActive=1&IsDelete=1`,
        null,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      check(delRes, {
        'cart deleted': r => r.status === 200,
      });

      totalDeleted++;
    });

    pageNo++;       // next page
    sleep(0.2);     // small pause to protect backend
  }
}
