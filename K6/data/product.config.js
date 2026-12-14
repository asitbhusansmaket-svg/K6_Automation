export function generateProduct() {
  const ts = Date.now();

  return {
    name: `Auto_Product_${ts}`,
    purchasePrice: 100,
    salesPrice: 120,
    openingStock: 1000, 

    CountryID: 13,
    MetricType: 13,
    IndsType: 1004,
    ProductCategoryId: 76,
    ProductSubCategoryId: 1082,
    ProductClassId: 44,
    ProductAttributeId: 11,
    Type: 1044,
    GstTypeId: 6
  };
}