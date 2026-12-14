export function randomString(length) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

export function randomNumber(length) {
  const numbers = "0123456789";
  let result = "";

  for (let i = 0; i < length; i++) {
    result += numbers.charAt(Math.floor(Math.random() * numbers.length));
  }

  return result;
}

export function generateBranchData() {

  const unique = `${__VU}-${__ITER}`;

  return {
    Id: 0,
    Address: {
      Address2: "RandomArea",
      CountryId: 101,
      StateId: 29,
      DistrictId: 466,
      Address1: "RandomStreet",
      City: 4431,
      Pin: "752015"
    },
    EmailId: `branch${unique}@test.com`,
    Phone: `9${randomNumber(9)}`,
    ContactPerson: "Test User",
    ParentId: 8935,
    Name: `Branch-${unique}`,
    ShortName: `BR${unique}`,
    FirstName: "Test",
    LastName: "User"
  };
}