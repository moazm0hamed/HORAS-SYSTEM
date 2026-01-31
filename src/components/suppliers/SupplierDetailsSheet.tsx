"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle as CTitle } from "@/components/ui/card";
import { Phone, MapPin, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupplierDetails, Purchase, Payment } from "@/types";
import { useState } from "react";
import { PurchaseDetailsModal } from "@/components/purchases/PurchaseDetailsModal";

interface SupplierDetailsSheetProps {
  supplierId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function SupplierDetailsSheet({ supplierId, isOpen, onClose }: SupplierDetailsSheetProps) {
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const { data: supplier, isLoading } = useQuery<SupplierDetails>({
    queryKey: ["supplier", supplierId],
    queryFn: async () => {
        if (!supplierId) return null;
        const res = await fetch(`/api/suppliers/${supplierId}`);
        return res.json();
    },
    enabled: !!supplierId && isOpen
  });

  const handlePrint = () => {
      window.print();
  };

  const totalPurchases = supplier?.purchases?.reduce((acc: number, p: Purchase) => acc + p.total, 0) || 0;
  const totalRemaining = supplier?.purchases?.reduce((acc: number, p: Purchase) => acc + p.remaining, 0) || 0;
  const totalPaid = totalPurchases - totalRemaining;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-full sm:max-w-2xl overflow-y-auto print:max-w-none print:p-0 print:m-0">
        <div id="supplier-print-area">
          <SheetHeader className="print:hidden">
              <div className="flex justify-between items-center w-full">
                  <SheetTitle>سجل المورد</SheetTitle>
                  <Button variant="outline" size="sm" onClick={handlePrint} className="ml-4">
                      <Printer className="ml-2 h-4 w-4" />
                      طباعة السجل
                  </Button>
              </div>
          </SheetHeader>
          
          <div className="hidden print:block text-center mb-8 border-b pb-4 pt-4">
              <h1 className="text-3xl font-bold">سجل حساب مورد - HORAS FACTORY</h1>
              <p className="text-muted-foreground">{supplier?.name} - {new Date().toLocaleDateString("ar-EG")}</p>
          </div>

          {isLoading ? (
              <div className="p-8 text-center text-muted-foreground print:hidden">جاري التحميل...</div>
          ) : supplier ? (
              <div className="space-y-6 py-6 print:py-0">
                  {/* Info Card */}
                  <Card className="bg-muted/10">
                      <CardHeader className="pb-2">
                          <div className="flex justify-between">
                              <CTitle className="text-xl">{supplier.name}</CTitle>
                              <Badge variant={supplier.statusActive ? "default" : "secondary"}>
                                  {supplier.statusActive ? "نشط" : "غير نشط"}
                              </Badge>
                          </div>
                      </CardHeader>
                      <CardContent className="space-y-1">
                         {supplier.phone && (
                             <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                 <Phone className="h-4 w-4" />
                                 <span dir="ltr">{supplier.phone}</span>
                             </div>
                         )}
                         {supplier.address && (
                             <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                 <MapPin className="h-4 w-4" />
                                 <span>{supplier.address}</span>
                             </div>
                         )}
                      </CardContent>
                  </Card>

                  {/* KPIs */}
                  <div className="grid grid-cols-3 gap-4">
                       <Card>
                          <CardContent className="p-4 text-center">
                              <p className="text-xs text-muted-foreground mb-1">إجمالي المشتريات</p>
                              <p className="text-lg font-bold">{totalPurchases.toLocaleString()}</p>
                          </CardContent>
                       </Card>
                       <Card>
                          <CardContent className="p-4 text-center">
                              <p className="text-xs text-muted-foreground mb-1">المدفوع</p>
                              <p className="text-lg font-bold text-green-600">{totalPaid.toLocaleString()}</p>
                          </CardContent>
                       </Card>
                       <Card>
                          <CardContent className="p-4 text-center">
                              <p className="text-xs text-muted-foreground mb-1">متبقي له</p>
                              <p className={`text-lg font-bold ${totalRemaining > 0 ? "text-red-500" : "text-primary"}`}>
                                  {totalRemaining.toLocaleString()}
                              </p>
                          </CardContent>
                       </Card>
                  </div>
                  
                  {/* Purchases List */}
                  <div>
                     <h3 className="font-semibold mb-3 flex items-center gap-2">
                         <span>المشتريات الأخيرة</span>
                         <Badge variant="outline">{supplier.purchases?.length || 0}</Badge>
                     </h3>
                     <div className="space-y-3">
                        {supplier.purchases?.length === 0 && (
                            <div className="text-center text-muted-foreground py-4 border border-dashed rounded-lg">لا توجد مشتريات</div>
                        )}
                        {supplier.purchases?.map((purchase: Purchase) => (
                            <Card key={purchase.id} className="hover:bg-muted/5 transition-colors border-muted-foreground/10">
                                <CardContent className="p-3">
                                   <div className="flex justify-between items-center mb-2">
                                      <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm"># فاتورة شراء</span>
                                        <Button variant="ghost" className="h-6 text-[10px] px-2 py-0 border print:hidden" onClick={() => setSelectedPurchase(purchase)}>التفاصيل</Button>
                                      </div>
                                      <span className="text-xs text-muted-foreground">
                                          {new Date(purchase.date).toLocaleDateString("ar-EG")}
                                      </span>
                                   </div>
                                   <div className="flex justify-between items-end">
                                      <div className="text-sm">
                                          <div className="flex gap-2">
                                              <span className="text-muted-foreground">الإجمالي:</span>
                                              <span className="font-semibold">{purchase.total}</span>
                                          </div>
                                          <div className="flex gap-2">
                                              <span className="text-muted-foreground">المدفوع:</span>
                                              <span className="text-green-600">{purchase.paid}</span>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                          <p className="text-xs text-muted-foreground">متبقي</p>
                                          <p className={`font-bold ${purchase.remaining > 0 ? "text-red-500" : "text-gray-500"}`}>
                                              {purchase.remaining}
                                          </p>
                                      </div>
                                   </div>
                                </CardContent>
                            </Card>
                        ))}
                     </div>
                  </div>

                  {/* Payments List */}
                  <div>
                     <h3 className="font-semibold mb-3 flex items-center gap-2">
                         <span>مدفوعات للمورد</span>
                         <Badge variant="outline">{supplier.payments?.length || 0}</Badge>
                     </h3>
                     <div className="space-y-3">
                        {supplier.payments?.length === 0 && (
                            <div className="text-center text-muted-foreground py-4 border border-dashed rounded-lg">لا توجد مدفوعات</div>
                        )}
                        {supplier.payments?.map((payment: Payment) => (
                            <Card key={payment.id} className="border-green-100 bg-green-50/10">
                                <CardContent className="p-3 flex justify-between items-center">
                                   <div>
                                       <p className="font-bold text-green-700">{payment.amount.toLocaleString()} ج.م</p>
                                       <p className="text-xs text-muted-foreground">{new Date(payment.date).toLocaleDateString("ar-EG")}</p>
                                   </div>
                                   <Badge variant="outline" className="text-xs">{payment.method}</Badge>
                                </CardContent>
                            </Card>
                        ))}
                     </div>
                  </div>

              </div>
          ) : null}
          
          <PurchaseDetailsModal 
            purchase={selectedPurchase} 
            isOpen={!!selectedPurchase} 
            onClose={() => setSelectedPurchase(null)} 
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
