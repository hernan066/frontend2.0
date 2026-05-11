import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Settings,
  Calendar,
  DollarSign,
  Info,
  User,
  Receipt,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Store,
  AlertCircle,
  Lock,
  Package,
  FileText,
  Mail,
  Phone,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DRLoading } from "@/components/DRLoading";

import { useGetPurchaseAdjustmentByIdQuery } from "@/api/purchaseAdjustmentApi";
import { ADJUSTMENT_STATUS } from "@/data/buyStatus";
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";
import { dateToLocalDate } from "@/utils/dateFormat";

const getAdjustmentTypeConfig = (type) => {
  return (
    ADJUSTMENT_STATUS[type] || {
      label: type,
      color: "bg-zinc-800 text-zinc-400",
      variant: "outline",
    }
  );
};

export default function AdjustmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    data: response,
    isLoading,
    isError,
  } = useGetPurchaseAdjustmentByIdQuery(id);

  if (isLoading) return <DRLoading />;

  if (isError || !response) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Info className="h-12 w-12 text-zinc-500" />
        <h2 className="text-xl font-semibold text-white">
          Ajuste no encontrado
        </h2>
        <Button onClick={() => navigate("/compras")}>Volver a Compras</Button>
      </div>
    );
  }

  const adjustment = response.data || response;
  const relatedPurchase = adjustment.buyId;
  const relatedReceipt = adjustment.goodsReceipt;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto p-4 md:p-6 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-zinc-400">
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto hover:bg-transparent text-zinc-400 hover:text-white"
              onClick={() => navigate("/compras")}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Volver
            </Button>
            <span>/</span>
            <span className="text-sm">Detalle de Ajuste</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            {adjustment.code}
            <Badge
              variant={
                getAdjustmentTypeConfig(adjustment.type).variant || "default"
              }
              className={cn(
                "ml-2 capitalize",
                getAdjustmentTypeConfig(adjustment.type).color
              )}
            >
              {getAdjustmentTypeConfig(adjustment.type).label}
            </Badge>
          </h1>
        </div>
      </div>

      {/* Historical Notice */}
      <Alert className="bg-zinc-900 border-zinc-800">
        <Lock className="h-4 w-4 text-zinc-500" />
        <AlertDescription className="text-zinc-400 font-medium">
          Este ajuste es un documento histórico cerrado y no puede ser
          modificado.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Card */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    Fecha de Registro
                  </p>
                  <div className="flex items-center text-white">
                    <Calendar className="h-4 w-4 mr-2 text-zinc-500" />
                    <span className="font-medium text-lg">
                      {dateToLocalDate(adjustment.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    Tipo de Ajuste
                  </p>
                  <div className="flex items-center text-white">
                    <Settings className="h-4 w-4 mr-2 text-zinc-500" />
                    <span className="font-medium text-lg">
                      {getAdjustmentTypeLabel(adjustment.type)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    Monto del Ajuste
                  </p>
                  <div className="text-red-500 font-bold text-3xl font-mono">
                    -{formatPrice(adjustment.totalAmount)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Credit Info Alert */}
          <Alert className="bg-blue-500/10 border-blue-500/20 text-blue-400">
            <DollarSign className="h-4 w-4" />
            <AlertTitle className="text-xs font-bold uppercase tracking-wider">
              Crédito del Proveedor
            </AlertTitle>
            <AlertDescription className="text-sm">
              Este ajuste representa un crédito otorgado por el proveedor que
              reduce el saldo pendiente de la compra asociada.
            </AlertDescription>
          </Alert>

          {/* Items Table */}
          <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                <Package className="h-4 w-4 text-zinc-500" /> Ítems Ajustados
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-zinc-800">
                    <TableHead className="text-zinc-400">Descripción</TableHead>
                    <TableHead className="text-right text-zinc-400">
                      Cantidad
                    </TableHead>
                    <TableHead className="text-right text-zinc-400">
                      Monto Unit.
                    </TableHead>
                    <TableHead className="text-right text-zinc-400 font-bold">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adjustment.items?.map((item, index) => (
                    <TableRow key={index} className="border-zinc-800">
                      <TableCell className="text-zinc-200 font-medium">
                        {item.nameSnapshot || item.description || "N/A"}
                      </TableCell>
                      <TableCell className="text-right text-zinc-200 font-mono">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-right text-zinc-200 font-mono">
                        {formatPrice(item.unitAmount)}
                      </TableCell>
                      <TableCell className="text-right text-red-500 font-bold font-mono">
                        -{formatPrice(item.quantity * item.unitAmount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <div className="p-6 bg-zinc-900 border-t border-zinc-800 flex justify-end">
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-zinc-500 uppercase">
                  Total Ajuste
                </span>
                <span className="text-2xl font-bold text-red-500 font-mono">
                  -{formatPrice(adjustment.totalAmount)}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Supplier Info */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
                <Store className="h-4 w-4 text-zinc-500" /> Proveedor
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-white font-bold text-lg mb-1">
                {adjustment.supplier?.businessName ||
                  adjustment.supplier?.name ||
                  "N/A"}
              </p>
              <div className="space-y-3 mt-4">
                <div className="flex items-start gap-3 text-zinc-400">
                  <Mail className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span className="text-xs break-all">
                    {adjustment.supplier?.email || "-"}
                  </span>
                </div>
                <div className="flex items-start gap-3 text-zinc-400">
                  <Phone className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span className="text-xs">
                    {adjustment.supplier?.phone || "-"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Related Documents */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-zinc-500" /> Docs Relacionados
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {relatedPurchase && (
                <div
                  className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 cursor-pointer group transition-colors"
                  onClick={() =>
                    navigate(
                      `/compras/detalle/${
                        relatedPurchase._id || relatedPurchase.id
                      }`
                    )
                  }
                >
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">
                    Compra
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-blue-400 group-hover:text-blue-300 font-medium">
                      {relatedPurchase.code}
                    </span>
                    <ChevronRight className="h-4 w-4 text-zinc-700 group-hover:text-zinc-500" />
                  </div>
                </div>
              )}
              {relatedReceipt && (
                <div className="p-3 rounded-lg bg-zinc-900/40 border border-zinc-800/50">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">
                    Recepción
                  </p>
                  <span className="text-sm text-zinc-300 font-medium">
                    {relatedReceipt.code || relatedReceipt.receiptNumber}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Registration Details */}
          <Card className="bg-zinc-950 border-zinc-800 border-dashed">
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">
                  Registrado por
                </span>
                <div className="flex items-center text-zinc-300">
                  <User className="h-3 w-3 mr-2 text-zinc-500" />
                  <span className="text-xs font-medium">
                    {adjustment.createdBy?.name
                      ? `${adjustment.createdBy.name} ${
                          adjustment.createdBy.lastName || ""
                        }`
                      : "Sistema"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
