"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle as CTitle } from "@/components/ui/card";
import { Phone, MapPin, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomerDetails, Sale, Payment } from "@/types";
import { useState } from "react";
import { SaleDetailsModal } from "@/components/sales/SaleDetailsModal";

interface CustomerDetailsSheetProps {
  customerId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CustomerDetailsSheet({ customerId, isOpen, onClose }: CustomerDetailsSheetProps) {
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const { data: customer, isLoading } = useQuery<CustomerDetails>({
    queryKey: ["customer", customerId],
    queryFn: async () => {
        if (!customerId) return null;
        const res = await fetch(`/api/customers/${customerId}`);
        return res.json();
    },
    enabled: !!customerId && isOpen
  });

  const handlePrint = () => {
      window.print();
  };

  // Calculate totals
  const totalSales = customer?.sales?.reduce((acc: number, s: Sale) => acc + s.total, 0) || 0;
  const totalRemaining = customer?.sales?.reduce((acc: number, s: Sale) => acc + s.remaining, 0) || 0;
  const totalPaid = totalSales - totalRemaining;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-full sm:max-w-2xl overflow-y-auto print:max-w-none print:p-0 print:m-0">
        <div id="customer-print-area">
          <SheetHeader className="print:hidden">
              <div className="flex justify-between items-center w-full">
                  <SheetTitle>سجل العميل</SheetTitle>
                  <Button variant="outline" size="sm" onClick={handlePrint} className="ml-4">
                      <Printer className="ml-2 h-4 w-4" />
                      طباعة السجل
                  </Button>
              </div>
          </SheetHeader>
          
          <div className="hidden print:block text-center mb-8 border-b pb-4 pt-4">
              <h1 className="text-3xl font-bold">سجل حساب عميل - HORAS FACTORY</h1>
              <p className="text-muted-foreground">{customer?.name} - {new Date().toLocaleDateString("ar-EG")}</p>
          </div>

          {isLoading ? (
              <div className="p-8 text-center text-muted-foreground print:hidden">جاري التحميل...</div>
          ) : customer ? (
              <div className="space-y-6 py-6 print:py-0">
                  {/* Info Card */}
                  <Card className="bg-muted/10">
                      <CardHeader className="pb-2">
                          <div className="flex justify-between">
                              <CTitle className="text-xl">{customer.name}</CTitle>
                              <Badge variant={customer.statusActive ? "default" : "secondary"}>
                                  {customer.statusActive ? "نشط" : "غير نشط"}
                              </Badge>
                          </div>
                      </CardHeader>
                      <CardContent className="space-y-1">
                         {customer.phone && (
                             <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                 <Phone className="h-4 w-4" />
                                 <span dir="ltr">{customer.phone}</span>
                             </div>
                         )}
                         {customer.address && (
                             <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                 <MapPin className="h-4 w-4" />
                                 <span>{customer.address}</span>
                             </div>
                         )}
                      </CardContent>
                  </Card>

                  {/* KPIs */}
                  <div className="grid grid-cols-3 gap-4">
                       <Card>
                          <CardContent className="p-4 text-center">
                              <p className="text-xs text-muted-foreground mb-1">إجمالي المبيعات</p>
                              <p className="text-lg font-bold">{totalSales.toLocaleString()}</p>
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
                              <p className="text-xs text-muted-foreground mb-1">المتبقي</p>
                              <p className={`text-lg font-bold ${totalRemaining > 0 ? "text-red-500" : "text-primary"}`}>
                                  {totalRemaining.toLocaleString()}
                              </p>
                          </CardContent>
                       </Card>
                  </div>
                  
                  {/* Sales List */}
                  <div>
                     <h3 className="font-semibold mb-3 flex items-center gap-2">
                         <span>المبيعات الأخيرة</span>
                         <Badge variant="outline">{customer.sales?.length || 0}</Badge>
                     </h3>
                     <div className="space-y-3">
                        {customer.sales?.length === 0 && (
                            <div className="text-center text-muted-foreground py-4 border border-dashed rounded-lg">لا توجد مبيعات</div>
                        )}
                        {customer.sales?.map((sale: Sale) => (
                            <Card key={sale.id} className="hover:bg-muted/5 transition-colors border-muted-foreground/10">
                                <CardContent className="p-3">
                                   <div className="flex justify-between items-center mb-2">
                                      <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm"># فاتورة</span>
                                        <Button variant="ghost" className="h-6 text-[10px] px-2 py-0 border print:hidden" onClick={() => setSelectedSale(sale)}>التفاصيل</Button>
                                      </div>
                                      <span className="text-xs text-muted-foreground">
                                          {new Date(sale.date).toLocaleDateString("ar-EG")}
                                      </span>
                                   </div>
                                   <div className="flex justify-between items-end">
                                      <div className="text-sm">
                                          <div className="flex gap-2">
                                              <span className="text-muted-foreground">الإجمالي:</span>
                                              <span className="font-semibold">{sale.total}</span>
                                          </div>
                                          <div className="flex gap-2">
                                              <span className="text-muted-foreground">المدفوع:</span>
                                              <span className="text-green-600">{sale.paid}</span>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                          <p className="text-xs text-muted-foreground">متبقي</p>
                                          <p className={`font-bold ${sale.remaining > 0 ? "text-red-500" : "text-gray-500"}`}>
                                              {sale.remaining}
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
                         <span>المدفوعات</span>
                         <Badge variant="outline">{customer.payments?.length || 0}</Badge>
                     </h3>
                     <div className="space-y-3">
                        {customer.payments?.length === 0 && (
                            <div className="text-center text-muted-foreground py-4 border border-dashed rounded-lg">لا توجد مدفوعات</div>
                        )}
                        {customer.payments?.map((payment: Payment) => (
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
          
          <SaleDetailsModal 
            sale={selectedSale} 
            isOpen={!!selectedSale} 
            onClose={() => setSelectedSale(null)} 
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
