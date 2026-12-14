import { loginAllUsers } from "../common/auth.js";
import { createBranch } from "../common/branchManagement.api.js";
import { sleep } from "k6";
import { SharedArray } from "k6/data";

const usersData = new SharedArray("usersData", () =>
  JSON.parse(open("../data/users.json"))
);

export const options = {
  stages: [
    { duration: "10m", target: 20 },  // ramp-up
    { duration: "1h", target: 20 },   // long run
    { duration: "10m", target: 0 }
  ]
};

export function setup() {
  const tokens = loginAllUsers();
  return { tokens };
}

export default function (data) {

  const index = Math.floor(Math.random() * data.tokens.length);

  const token = data.tokens[index];
  const username = usersData[index].username;

  const id = `${__VU}_${__ITER}_${Date.now()}`;

  const payload = {
    Id: 0,
    Address: {
      Address2: "SoakArea",
      CountryId: 101,
      StateId: 29,
      DistrictId: 466,
      Address1: "SoakStreet",
      City: 4431,
      Pin: "752015"
    },
    EmailId: `branch${id}@test.com`,
    Phone: `9${Math.floor(100000000 + Math.random() * 900000000)}`,
    ContactPerson: username,
    ParentId: 8935,
    Name: `Branch-${username}-${id}`,
    ShortName: `BR${id}`,
    FirstName: username,
    LastName: "User"
  };

  const res = createBranch(token, payload);

  console.log(`SOAK → USER: ${username} → BRANCH ID: ${res.body}`);

  sleep(1);
}