import http from 'k6/http';
import { check } from 'k6';
import { loginAllUsers } from '../common/auth.js';

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<3000'],
  },
};

// 🔐 Login once (auth.js unchanged)
export function setup() {
  const tokens = loginAllUsers();
  return { token: tokens[0] };
}

export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${data.token}`,
  };

  /* -------------------------------------------------
     1️⃣ CREATE SALE
  ------------------------------------------------- */
  const createSalePayload = {
    CustmerId: 2551,
    IsTaxable: true,
    IsGstType: true,
    ServiceTypeDetails: [],
    ExchageproductDetails: [],
    TableNo: null,
    OrderDate: null,
    orderModifiedDate: null,
    TransactionId: '',
    RetailerUserId: '',
    Promocode: '',
    TransactionDate: '2026-02-10T18:17',
    BillingUserType: 2,
    placeofsupplyId: 29,
    Sub_Total: 240,
    TotalAmount: 240,
    Total_CGST: 0,
    Total_SGST: 0,
    Total_IGST: 0,
    Total_GST: 0,
    Total_NonGST_Tax: 0,
    Total_Cess: 0,

    productDetails: [
      {
        ProductID: 203773,
        ProductName: 'Auto_Product_1770373289841',
        Quantity: 2,
        Rate: 120,
        Amount: 240,
        PackedQty: 2,
        PackedSalePrice: 120,
        Base_Amount: 240,
        GstTypeId: 6,
        MetricUnitShortName: 'pcs',
        ProductImageUrl: 'assets/images/Product_placeholder.jpg',
        itemDiscounts: [],
        DiscountBreakdown: [],
        SerialNo: [],
        CustomFields: [],
        CustomFieldDetails: [],
        serialNoDetails: [],
        MultiDiscountOnSale: [],
        SerialnoId: []
      }
    ],

    IsInclusive: false,
    TotalExchangeAmount: 0,
    RoundUp: 0,
    DiscountOnTotal: 0,
    discountOnEachInPercent: 0,
    dicountOnEachIsChecked: false,
    TDS: 0,
    TCS: 0,
    ReverseTax: 0,
    flagRoundOff: true,
    ShipAddress: null
  };

  const createSaleRes = http.post(
    'https://backend-prepod.smaketsolutions.com/api/Billing/Create',
    JSON.stringify(createSalePayload),
    { headers }
  );

  check(createSaleRes, {
    'sale created': (r) => r.status === 200 || r.status === 201,
  });

  const transactionId =
    createSaleRes.json('TransactionId') ||
    createSaleRes.json('transactionId') ||
    createSaleRes.json('Data.TransactionId');

  if (!transactionId) {
    throw new Error('❌ TransactionId not returned from Create API');
  }

  /* -------------------------------------------------
     2️⃣ BILL PAYMENT
  ------------------------------------------------- */
  const paymentPayload = {
    Amount: 240,
    Cheque_Date: null,
    Method_Id: 1,
    Payment_date: '2026-02-10T18:17',
    Retailer_UserId: '',
    Transaction_Id: transactionId
  };

  const paymentRes = http.post(
    'https://backend-prepod.smaketsolutions.com/api/Billing/Bill_Payment',
    JSON.stringify(paymentPayload),
    { headers }
  );

  check(paymentRes, {
    'payment success': (r) => r.status === 200 || r.status === 201,
  });

  /* -------------------------------------------------
     3️⃣ GET SALES INVOICE BY TRANSACTION ID
  ------------------------------------------------- */
  const invoiceRes = http.get(
    `https://backend-prepod.smaketsolutions.com/api/Billing/GetSalesInvoiceDetailsByTransactionId?TransactionId=${transactionId}&RetailerUserId=&Distributor_UserId=`,
    { headers }
  );
  check(invoiceRes, {
    'invoice fetched': (r) => r.status === 200,
  });

  /* -------------------------------------------------
     4️⃣ GET SALES INVOICE LIST
  ------------------------------------------------- */
  const invoiceListRes = http.get(
    'https://backend-prepod.smaketsolutions.com/api/Billing/GetAllSalesInvoiceDetailsByOrg?sortOrder=desc&sortColumn=Transaction_Date&pageNo=1&rowCount=50',
    { headers }
  );

  check(invoiceListRes, {
    'invoice list fetched': (r) => r.status === 200,
  });
}
