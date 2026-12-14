// data/stockTransferData.js
export function buildPayload(product) {
  return {
    TransferDate: "2026-03-18",
    FromLocationId: 10335,
    ToLocationId: 10468,
    InitiatedByUserId: "22104D",
    Note: "Performance Test",
    Items: [
      {
        ProductId: product.ProductId,
        ProductName: product.ProductName,
        ProductCode: product.ProductCode,
        BatchNo: product.BatchId,
        Barcode: 0,
        Quantity: 1,
        PurchasePrice: product.PurchasePrice,
        PurchaseBasePrice: product.PurchaseBasePrice,
        SalePrice: product.Sale_Price,
        SaleBasePrice: product.Sale_BasePrice,
        MRP: product.MRP,
        Price: product.Sale_Price,
        BatchLotNo: "",
        IsBatchAvailable: false,
        MetricUnitShortName: product.MetricUnitShortName,
        AvailableStock: product.PurchaseDetail_Quantity,
        TotalPrice: product.PurchasePrice
      }
    ]
  };
}