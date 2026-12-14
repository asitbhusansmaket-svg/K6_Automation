import http from 'k6/http';
import { check, sleep } from 'k6';
import { loginAllUsers } from '../common/auth.js';

export const options = {
  vus: 5,
  duration: '1m',
};

export function setup() {
  const tokens = loginAllUsers();
  return { tokens };
}

export default function (data) {

  const token = data.tokens[(__VU - 1) % data.tokens.length];

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // 1. CREATE SALE - Same payload as Smoke script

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

  const res = http.post(
    'https://backend-prepod.smaketsolutions.com/api/Billing/Create',
    JSON.stringify(createSalePayload),
    { headers }
  );

  check(res, {
    'invoice created': (r) => r.status === 200 || r.status === 201,
  });

  if (res.status !== 200 && res.status !== 201) {
    console.log('ERROR STATUS:', res.status);
    console.log('ERROR BODY:', res.body);
  }

  sleep(1);
}
