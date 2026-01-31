"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Purchase, PurchaseItem } from "@/types";

interface PurchaseDetailsModalProps {
  purchase: Purchase | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PurchaseDetailsModal({ purchase, isOpen, onClose }: PurchaseDetailsModalProps) {
  if (!purchase) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto print:p-0 print:max-w-none print:shadow-none print:border-none print:fixed print:inset-0 print:z-[9999] print:bg-white">
        <DialogHeader className="print:hidden">
          <div className="flex justify-between items-center">
            <DialogTitle>تفاصيل فاتورة الشراء</DialogTitle>
            <div className="flex gap-2">
              <Button onClick={handlePrint} variant="outline" size="sm">
                <Printer className="ml-2 h-4 w-4" />
                طباعة / تصدير PDF
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div id="purchase-invoice-content" className="p-4 space-y-6">
          {/* Header for Print */}
          <div className="hidden print:block text-center border-b pb-4 mb-6">
            <h1 className="text-3xl font-bold">HORAS FACTORY</h1>
            <p className="text-lg">فاتورة شراء خامات</p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-b pb-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground print:text-black font-semibold">رقم الفاتورة:</p>
              <p className="font-mono text-xs uppercase text-muted-foreground">{purchase.id}</p>
            </div>
            <div className="space-y-1 text-left">
              <p className="text-sm text-muted-foreground print:text-black font-semibold">الحالة:</p>
              <p className="font-bold">{purchase.status === "PAID" ? "مدفوعة" : purchase.status === "PARTIAL" ? "مدفوعة جزئياً" : "غير مدفوعة"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground print:text-black font-semibold">المورد:</p>
              <p className="font-bold print:text-lg">{purchase.supplier?.name}</p>
            </div>
            <div className="space-y-1 text-left">
              <p className="text-sm text-muted-foreground print:text-black font-semibold">التاريخ:</p>
              <p className="font-bold print:text-lg">{format(new Date(purchase.date), "PPP", { locale: ar })}</p>
            </div>
          </div>


          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm text-right">
              <thead className="bg-muted/50 print:bg-gray-100">
                <tr>
                  <th className="p-3 border-b">الخامة</th>
                  <th className="p-3 border-b text-center">الوزن (kg)</th>
                  <th className="p-3 border-b text-center">السعر</th>
                  <th className="p-3 border-b text-center">خصم</th>
                  <th className="p-3 border-b text-left">الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                {purchase.items?.map((item: PurchaseItem, idx: number) => {
                  const lineTotal = (item.qtyKg * item.pricePerKg) - (item.discount || 0);
                  return (
                    <tr key={idx} className="border-b last:border-0 print:border-gray-300">
                      <td className="p-3 font-medium">{item.rawMaterial?.name}</td>
                      <td className="p-3 text-center">{item.qtyKg}</td>
                      <td className="p-3 text-center">{item.pricePerKg?.toLocaleString()}</td>
                      <td className="p-3 text-center">{item.discount?.toLocaleString() || 0}</td>
                      <td className="p-3 text-left font-bold">{lineTotal.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-64 space-y-2 border rounded-lg p-4 bg-muted/20 print:bg-white print:border-gray-500">
              <div className="flex justify-between">
                <span className="text-muted-foreground print:text-black">الإجمالي:</span>
                <span className="font-bold">{purchase.total?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-green-600 print:text-black">
                <span>المدفوع:</span>
                <span className="font-bold">{purchase.paid?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-muted-foreground/30 pt-2 text-red-600 print:text-black mt-2">
                <span className="font-bold text-lg">المتبقي:</span>
                <span className="font-bold text-lg">{purchase.remaining?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* CSS for print mode */}
        <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            #purchase-invoice-content, #purchase-invoice-content * {
              visibility: visible;
            }
            #purchase-invoice-content {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
