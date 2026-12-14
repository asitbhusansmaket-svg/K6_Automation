import http from 'k6/http';
import { check } from 'k6';

const BASE_URL = 'https://backend-prepod.smaketsolutions.com';

function randomTag() {
  return 'TAG-' + Math.random().toString(36).substring(2, 10).toUpperCase();
}

export function addOpeningStock(token, productId, openingStock) {

  const serials = [];
  for (let i = 0; i < openingStock; i++) {
    serials.push({
      ProdutSerialNo: '',
      ProductTagId: randomTag() // 🔥 REQUIRED
    });
  }

  const payload = {
    ProductID: productId,
    OpeningSt: openingStock,
    batchLotNoProd: [
      {
        BatchwiseOpStQty: openingStock,
        SerialNo: serials
      }
    ]
  };

  const res = http.post(
    `${BASE_URL}/api/InventoryManagement/add_OpeningStockProduct`,
    JSON.stringify(payload),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    }
  );

  check(res, {
    '✅ opening stock created': r => r.status >= 200 && r.status < 300
  });

  return serials.map(s => s.ProductTagId);
}
