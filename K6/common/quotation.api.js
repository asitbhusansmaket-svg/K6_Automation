// common/quotation.api.js

import http from 'k6/http';
import { API, HEADERS } from './config.js';

// 🔥 DEBUG (remove later)
console.log('PRODUCT API:', API.QUOTATION_PRODUCT_SEARCH);

export function searchProducts(token) {
  return http.get(
    `${API.QUOTATION_PRODUCT_SEARCH}?searchText=&isTaxable=true&isGSTtype=true&IsRestrict=false&IsProforma=true&pageNo=1&rowCount=50`,
    {
      headers: {
        ...HEADERS,
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

export function searchCustomers(token) {
  return http.get(
    `${API.QUOTATION_CUSTOMER_SEARCH}?SearchText=&sortOrder=asc&sortColumn=FirstName`,
    {
      headers: {
        ...HEADERS,
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

export function createQuotation(token, payload) {
  return http.post(API.QUOTATION_CREATE, JSON.stringify(payload), {
    headers: {
      ...HEADERS,
      Authorization: `Bearer ${token}`,
    },
  });
}

export function getQuotation(token, invoiceId) {
  return http.get(
    `${API.QUOTATION_GET}?InvoiceId=${invoiceId}&sortOrder=desc&pageNo=1&rowCount=50`,
    {
      headers: {
        ...HEADERS,
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

export function getOrgDetails(token) {
  return http.get(API.QUOTATION_ORG, {
    headers: {
      ...HEADERS,
      Authorization: `Bearer ${token}`,
    },
  });
}