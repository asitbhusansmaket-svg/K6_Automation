import http from 'k6/http';
import { API, HEADERS } from './config.js';

// Product Search
export function searchProducts(token) {
  return http.get(
    `${API.PROFORMA_PRODUCT_SEARCH}?searchText=&isTaxable=true&isGSTtype=true&IsRestrict=false&IsProforma=true&IsBrandName=false&pageNo=1&rowCount=50`,
    {
      headers: {
        ...HEADERS,
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

// Customer Search
export function searchCustomers(token) {
  return http.get(
    `${API.PROFORMA_CUSTOMER_SEARCH}?SearchText=&sortOrder=asc&sortColumn=FirstName`,
    {
      headers: {
        ...HEADERS,
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

// Create Proforma Invoice
export function createProforma(token, payload) {
  return http.post(API.PROFORMA_CREATE, JSON.stringify(payload), {
    headers: {
      ...HEADERS,
      Authorization: `Bearer ${token}`,
    },
  });
}