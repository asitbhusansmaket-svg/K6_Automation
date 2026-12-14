import http from 'k6/http';
import { check } from 'k6';

http.setResponseCallback(http.expectedStatuses({ min: 200, max: 299 }));

const BASE_URL = 'https://backend-prepod.smaketsolutions.com';

/* ---------- PRODUCT ---------- */
export function addProduct(token, p) {
  const res = http.post(
    `${BASE_URL}/api/product/addproduct`,
    JSON.stringify({
      IsPackaged: 0,
      Name: p.name,
      MetricId: 0,
      CountryID: p.CountryID,
      MetricType: p.MetricType,
      IndsType: p.IndsType,
      ProductCategoryId: p.ProductCategoryId,
      ProductSubCategoryId: p.ProductSubCategoryId,
      ProductClassId: p.ProductClassId,
      ProductAttributeId: p.ProductAttributeId,
      Type: p.Type,
      Metricavlunit: 1,
      NoofunitperPacket: 1
    }),
    { headers: auth(token) }
  );

  check(res, { '✅ product created': r => r.status >= 200 && r.status < 300 });

  // Backend returns: "203759"
  const productId = Number(String(res.body).replace(/"/g, ''));

  if (!productId || isNaN(productId)) {
    throw new Error(`ProductId extraction failed: ${res.body}`);
  }

  return productId;
}

/* ---------- PRODUCT COST ---------- */
export function addProductCost(token, productId, p) {
  const res = http.post(
    `${BASE_URL}/api/ProductCost/add`,
    JSON.stringify({
      CountryId: p.CountryID,
      PurchaseCost: p.purchasePrice,
      SellPrice: p.salesPrice,
      BasePrice: p.purchasePrice,
      ActualBasePrice: p.purchasePrice,
      GstTypeId: p.GstTypeId,
      SellBasePrice: p.salesPrice,
      Maximumsellingprice: p.salesPrice,
      PurchaseCostPerUnit: p.purchasePrice,
      ProductId: productId,
      ActualSellPrice: p.salesPrice
    }),
    { headers: auth(token) }
  );

  check(res, { '✅ product cost added': r => r.status >= 200 && r.status < 300 });
}

/* ---------- ORG PRODUCT COST ---------- */
export function addOrgProductCost(token, productId, p) {
  const res = http.post(
    `${BASE_URL}/api/OrganizationProductCostItem/add`,
    JSON.stringify({
      CountryId: p.CountryID,
      PurchaseCost: p.purchasePrice,
      SellPrice: p.salesPrice,
      BasePrice: p.purchasePrice,
      ActualBasePrice: p.purchasePrice,
      GstTypeId: p.GstTypeId,
      SellBasePrice: p.salesPrice,
      MinimumProfitlossPercentage: 20,
      Minimumsellingprice: p.salesPrice,
      Maximumsellingprice: p.salesPrice,
      PurchaseCostPerUnit: p.purchasePrice,
      ProductId: productId,
      ActualSellPrice: p.salesPrice
    }),
    { headers: auth(token) }
  );

  check(res, { '✅ org product cost added': r => r.status >= 200 && r.status < 300 });
}

function auth(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };
}
