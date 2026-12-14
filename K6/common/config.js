// common/config.js

export const BASE_URL = 'https://api-preprod.smaketsolutions.com';

export const HEADERS = {
  'Content-Type': 'application/json',
};

export const API = {
  // Existing (unchanged)
  SEARCH: `${BASE_URL}/api/stock-transfer/SearchBranchProductsDetails`,
  INITIATE: `${BASE_URL}/api/stock-transfer/initiate`,
  LIST: `${BASE_URL}/api/stock-transfer/GetAllStockTransfer`,

  // Quotation Module
  QUOTATION_PRODUCT_SEARCH: `${BASE_URL}/api/InventoryManagement/Search_InventoryBasicDetails`,
  QUOTATION_CUSTOMER_SEARCH: `${BASE_URL}/api/Account/GetCustomerByOrg`,
  QUOTATION_CREATE: `${BASE_URL}/api/Quotation/Create`,
  QUOTATION_GET: `${BASE_URL}/api/Quotation/Get`,
  QUOTATION_ORG: `${BASE_URL}/api/org/GetDetails`,


  //  NEW - PROFORMA INVOICE
  PROFORMA_PRODUCT_SEARCH: `${BASE_URL}/api/InventoryManagement/Search_InventoryBasicDetails`,
  PROFORMA_CUSTOMER_SEARCH: `${BASE_URL}/api/Account/GetCustomerByOrg`,
  PROFORMA_CREATE: `${BASE_URL}/api/ProformaInvoice/Create`,
};