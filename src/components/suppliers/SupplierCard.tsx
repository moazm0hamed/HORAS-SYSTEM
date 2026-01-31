import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Phone, MapPin, Trash2 } from "lucide-react";
import { Supplier } from "@/types";

interface SupplierCardProps {
  supplier: Supplier; 
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function SupplierCard({ supplier, onView, onEdit, onDelete }: SupplierCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow relative overflow-hidden group border-muted-foreground/20">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-bold">{supplier.name}</CardTitle>
            <div className="flex gap-1">
              <Badge variant={supplier.statusActive ? "default" : "secondary"}>
                  {supplier.statusActive ? "نشط" : "غير نشط"}
              </Badge>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-50 transition-colors" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
        </div>
        <div className="flex flex-col gap-1 mt-1">
          {supplier.phone && (
            <div className="flex items-center text-sm text-muted-foreground gap-2">
              <Phone className="h-3 w-3" />
              <span dir="ltr">{supplier.phone}</span>
            </div>
          )}
          {supplier.address && (
            <div className="flex items-center text-sm text-muted-foreground gap-2">
              <MapPin className="h-3 w-3" />
              <span className="truncate max-w-[200px]">{supplier.address}</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-2">
         <div className="grid grid-cols-3 gap-2 text-center text-sm border-t pt-3 mt-2">
             <div className="flex flex-col gap-1">
                <p className="text-[10px] text-muted-foreground">المشتريات</p>
                <p className="font-bold text-sm">{supplier.totalPurchases?.toLocaleString() ?? 0}</p>
             </div>
             <div className="flex flex-col gap-1">
                <p className="text-[10px] text-muted-foreground">المدفوع</p>
                <p className="font-bold text-sm text-green-600">{supplier.totalPaid?.toLocaleString() ?? 0}</p>
             </div>
             <div className="flex flex-col gap-1">
                <p className="text-[10px] text-muted-foreground">متبقي له</p>
                <p className={`font-bold text-sm ${supplier.totalRemaining > 0 ? "text-red-500" : "text-gray-500"}`}>
                   {supplier.totalRemaining?.toLocaleString() ?? 0}
                </p>
             </div>
         </div>
      </CardContent>
      <CardFooter className="flex gap-2 pt-2">
         <Button variant="default" size="sm" className="flex-1" onClick={onView}>سجل</Button>
         <Button variant="outline" size="sm" className="flex-1" onClick={onEdit}>تعديل</Button>
      </CardFooter>
    </Card>
  );
}
