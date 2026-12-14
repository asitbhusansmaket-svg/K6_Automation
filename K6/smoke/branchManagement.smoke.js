import { loginAllUsers } from "../common/auth.js";
import { createBranch } from "../common/branchManagement.api.js";
import { sleep } from "k6";
import { SharedArray } from "k6/data";

// 🔴 Load users again (for username mapping)
const usersData = new SharedArray("usersData", () =>
  JSON.parse(open("../data/users.json"))
);

export const options = {
  vus: 4,
  iterations: 4
};

export function setup() {
  const tokens = loginAllUsers();
  return { tokens };
}

export default function (data) {

  // ✅ Pick token
  const token =
    data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // ✅ Pick corresponding username (same index logic)
  const index = Math.floor(Math.random() * usersData.length);
  const username = usersData[index].username;

  console.log(`👤 USER: ${username}`);

  const id = `${__VU}_${__ITER}_${Date.now()}`;

  const payload = {
    Id: 0,
    Address: {
      Address2: "TestArea",
      CountryId: 101,
      StateId: 29,
      DistrictId: 466,
      Address1: "TestStreet",
      City: 4431,
      Pin: "752015"
    },
    EmailId: `branch${id}@test.com`,
    Phone: `9${Math.floor(100000000 + Math.random() * 900000000)}`,

    ContactPerson: username,   // ✅ TRACK USER
    ParentId: 8935,

    Name: `Branch-${username}-${id}`, // ✅ TRACEABLE

    ShortName: `BR${id}`,
    FirstName: username,
    LastName: "User"
  };

  const res = createBranch(token, payload);

  console.log(`🚀 USER: ${username} → BRANCH ID: ${res.body}`);

  sleep(1);
}