// common/stockTransfer.api.js
import http from 'k6/http';
import { API } from './config.js';

export function searchProduct(token) {
  return http.get(
    `${API.SEARCH}?BranchId=10335&SearchText=B_No/203773/06/02/2026/209286&ProductId=203773&isBatchWise=false`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
}

export function initiateTransfer(payload, token) {
  return http.post(API.INITIATE, JSON.stringify(payload), {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
}

export function getTransfers(token) {
  return http.post(API.LIST, null, {
    headers: { Authorization: `Bearer ${token}` },
  });
}