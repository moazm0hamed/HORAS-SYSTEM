export interface Customer {
  id: string;
  name: string;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
  statusActive: boolean;
  totalSales: number;
  totalPaid: number;
  totalRemaining: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
  statusActive: boolean;
  totalPurchases: number;
  totalPaid: number;
  totalRemaining: number;
}

export interface Product {
  id: string;
  name: string;
  bagWeightKg: number;
  sellPricePerBag: number;
  costPerBag: number;
  stockBags: number;
  minStockBags: number;
  statusActive: boolean;
}

export interface RawMaterial {
  id: string;
  name: string;
  stockKg: number;
  minStockKg: number;
  avgCostPerKg: number;
  statusActive: boolean;
}

export interface Sale {
  id: string;
  customerId: string;
  date: string;
  total: number;
  paid: number;
  remaining: number;
  status: "PAID" | "PARTIAL" | "DUE" | "CREDIT";
  customer: { name: string };
  items?: SaleItem[];
}

export interface SaleItem {
  id: string;
  productId: string;
  qtyBags: number;
  pricePerBag: number;
  discount: number;
  lineTotal: number;
  product: Product;
}

export interface Purchase {
  id: string;
  supplierId: string;
  date: string;
  total: number;
  paid: number;
  remaining: number;
  status: "PAID" | "PARTIAL" | "DUE";
  supplier: { name: string };
  items?: PurchaseItem[];
}

export interface PurchaseItem {
  id: string;
  rawMaterialId: string;
  qtyKg: number;
  pricePerKg: number;
  discount: number;
  lineTotal: number;
  rawMaterial: RawMaterial;
}

export interface Payment {
  id: string;
  type: "FROM_CUSTOMER" | "TO_SUPPLIER";
  amount: number;
  method: "CASH" | "VODAFONE_CASH" | "BANK";
  date: string;
  note?: string | null;
  customer?: { name: string };
  supplier?: { name: string };
}

export interface ProductionBatch {
  id: string;
  shift: "DAY" | "NIGHT";
  operatorName: string;
  assistantName: string;
  productId: string;
  rawMaterialId: string;
  producedBags: number;
  consumedKg: number;
  wasteKg: number;
  date: string;
  product: { name: string };
  rawMaterial: { name: string };
}

export interface CustomerReturn {
  id: string;
  productId: string;
  customerId: string;
  qtyBags: number;
  reason?: string | null;
  date: string;
  product: { name: string };
  customer: { name: string };
}


export interface Expense {
  id: string;
  category: string;
  amount: number;
  date: string;
  description?: string | null;
}

export interface CustomerDetails extends Customer {
  sales: Sale[];
  payments: Payment[];
}

export interface SupplierDetails extends Supplier {
  purchases: Purchase[];
  payments: Payment[];
}
