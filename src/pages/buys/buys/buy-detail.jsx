import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Package,
  Wallet,
  Lock,
  Info,
  Calendar,
  DollarSign,
  AlertCircle,
  Truck,
  CreditCard,
  Settings,
  User,
  ExternalLink,
  ChevronRight,
  Store,
  Mail,
  Phone,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
import { ScrollArea } from "@/components/ui/scroll-area";

import { useGetBuyByIdQuery } from "@/api/buyApi";
import { BUY_STATUS } from "@/data/buyStatus";
import { formatPrice as originalFormatPrice } from "@/utils/formaPrice";
import { dateToLocalDate, formatDateOnly } from "@/utils/dateFormat";

const formatPrice = (value) => originalFormatPrice(value || 0);

const getStatusConfig = (status) => {
  return (
    BUY_STATUS[status] || {
      label: status,
      color: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
      variant: "outline",
    }
  );
};

const getMethodLabel = (method) => {
  const methods = {
    TRANSFER: "Transferencia",
    CASH: "Efectivo",
    CHECK: "Cheque",
    CREDIT_CARD: "T. Crédito",
    DEBIT_CARD: "T. Débito",
  };
  return methods[method] || method;
};

const getAdjustmentLabel = (type) => {
  const types = {
    shortage: "Faltante",
    damage: "Daño",
    price: "Dif. Precio",
    bonus: "Bonificación",
  };
  return types[type] || type;
};

export default function BuyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: buy, isLoading, isError } = useGetBuyByIdQuery(id);

  if (isLoading) return <DRLoading />;

  if (isError || !buy) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h2 className="text-xl font-semibold text-white">
          Compra no encontrada
        </h2>
        <Button onClick={() => navigate("/compras")}>Volver a Compras</Button>
      </div>
    );
  }

  const paidAmount = buy.payments?.reduce((acc, p) => acc + p.amount, 0) || 0;
  const balanceDue = buy.total - paidAmount;
  const adjustmentsList = buy.adjustments || [];
  const totalAdjustments = adjustmentsList.reduce(
    (sum, adj) => sum + adj.totalAmount,
    0
  );
  const adjustedBalance = balanceDue + totalAdjustments;

  const statusConfig = getStatusConfig(buy.status);

  // Calculate total received quantity per item
  const getReceivedQuantity = (productId) => {
    return (
      buy.receipts?.reduce((total, receipt) => {
        const item = receipt.items?.find(
          (i) => (i.product?._id || i.product) === (productId?._id || productId)
        );
        return total + (item?.quantityReceived || 0);
      }, 0) || 0
    );
  };

  const hasReceipts = buy.receipts?.length > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500  mx-auto  pb-20">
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
            <span className="text-sm">Detalle de Compra</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            {buy.code}
            <Badge className={statusConfig.color + " ml-2"}>
              {statusConfig.label}
            </Badge>
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {buy.receiptStatus !== "complete" && (
            <Button variant="outline" asChild>
              <Link to={`/compras/recepciones/nueva/${buy._id}`}>
                <Truck className="mr-2 h-4 w-4 text-zinc-400" /> Registrar
                Recepción
              </Link>
            </Button>
          )}
          {balanceDue > 0 && (
            <Button className="bg-green-600 hover:bg-green-700" asChild>
              <Link to={`/compras/pagos/registrar-pago/${buy._id}`}>
                <Wallet className="mr-2 h-4 w-4" /> Registrar Pago
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Frozen Notice */}
      <Alert className="bg-zinc-900 border-zinc-800">
        <Lock className="h-4 w-4 text-zinc-500" />
        <AlertTitle className="text-zinc-200">
          Documento Cerrado e Inmutable
        </AlertTitle>
        <AlertDescription className="text-zinc-400">
          Esta compra ha sido validada y sus costos están congelados para
          garantizar la integridad contable.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary KPI Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-zinc-950 border-zinc-800">
              <CardContent className="p-4">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Fecha
                </p>
                <div className="flex items-center text-zinc-200">
                  <Calendar className="h-3 w-3 mr-2 text-zinc-500" />
                  <span className="text-sm font-medium">
                    {formatDateOnly(buy.date)}
                  </span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-zinc-950 border-zinc-800">
              <CardContent className="p-4">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Total
                </p>
                <div className="flex items-center text-zinc-200">
                  <DollarSign className="h-3 w-3 mr-1 text-zinc-500" />
                  <span className="text-sm font-bold">
                    {formatPrice(buy.total)}
                  </span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-zinc-950 border-zinc-800">
              <CardContent className="p-4">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Pagado
                </p>
                <div className="flex items-center text-green-500">
                  <span className="text-sm font-bold">
                    {formatPrice(paidAmount)}
                  </span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-zinc-950 border-zinc-800">
              <CardContent className="p-4">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Saldo Real
                </p>
                <div
                  className={`text-sm font-bold ${
                    adjustedBalance > 0 ? "text-red-500" : "text-green-500"
                  }`}
                >
                  {formatPrice(Math.max(0, adjustedBalance))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Items Table */}
          <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-lg font-medium text-white">
                Ítems Comprados
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-zinc-800">
                    <TableHead className="text-zinc-400">Producto</TableHead>
                    <TableHead className="text-right text-zinc-400">
                      Comprado
                    </TableHead>
                    {hasReceipts && (
                      <TableHead className="text-right text-zinc-400">
                        Recibido
                      </TableHead>
                    )}
                    <TableHead className="text-right text-zinc-400">
                      Costo Unit.
                    </TableHead>
                    <TableHead className="text-right text-zinc-400 font-bold">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {buy.items?.map((item, index) => (
                    <TableRow key={index} className="border-zinc-800">
                      <TableCell className="text-zinc-200 font-medium">
                        {item.nameSnapshot || "N/A"}
                      </TableCell>
                      <TableCell className="text-right text-zinc-200 font-mono">
                        {item.quantity}
                      </TableCell>
                      {hasReceipts && (
                        <TableCell className="text-right">
                          <div className="flex flex-col items-end">
                            <span
                              className={`font-bold font-mono ${
                                getReceivedQuantity(item.product) ===
                                item.quantity
                                  ? "text-green-500"
                                  : "text-red-500"
                              }`}
                            >
                              {getReceivedQuantity(item.product)}
                            </span>
                            <span className="text-[10px] text-zinc-500 uppercase">
                              de {item.quantity}
                            </span>
                          </div>
                        </TableCell>
                      )}
                      <TableCell className="text-right text-zinc-200 font-mono">
                        {formatPrice(item.unitCost)}
                      </TableCell>
                      <TableCell className="text-right text-zinc-200 font-bold font-mono">
                        {formatPrice(item.quantity * item.unitCost)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <div className="p-6 bg-zinc-900 text-zinc-300">
              <div className="flex flex-col gap-2 max-w-xs ml-auto">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500">Total Compra</span>
                  <span className="font-mono">{formatPrice(buy.total)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500">Pagado</span>
                  <span className="text-green-500 font-mono">
                    {formatPrice(paidAmount)}
                  </span>
                </div>
                {totalAdjustments !== 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-500">Ajustes Automáticos</span>
                    <span className="text-red-500 font-mono">
                      -{formatPrice(Math.abs(totalAdjustments))}
                    </span>
                  </div>
                )}
                <Separator className="my-1 bg-zinc-800" />
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">Saldo Pendiente</span>
                  <span
                    className={`text-lg font-bold font-mono ${
                      adjustedBalance > 0 ? "text-red-500" : "text-green-500"
                    }`}
                  >
                    {formatPrice(Math.max(0, adjustedBalance))}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Payments Section */}
          <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
            <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
              <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                <Wallet className="h-4 w-4 text-zinc-500" /> Pagos Asociados
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {buy.payments?.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-zinc-800">
                      <TableHead className="text-zinc-400 text-xs">
                        Fecha
                      </TableHead>
                      <TableHead className="text-zinc-400 text-xs">
                        Referencia
                      </TableHead>
                      <TableHead className="text-zinc-400 text-xs">
                        Método
                      </TableHead>
                      <TableHead className="text-right text-zinc-400 text-xs text-green-500 font-bold">
                        Monto
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {buy.payments.map((p, i) => (
                      <TableRow key={i} className="border-zinc-800">
                        <TableCell className="text-zinc-300 text-sm whitespace-nowrap">
                          {dateToLocalDate(p.date)}
                        </TableCell>
                        <TableCell className="text-zinc-300 text-sm font-medium">
                          {p.reference || "-"}
                        </TableCell>
                        <TableCell className="text-zinc-300 text-sm">
                          {getMethodLabel(p.paymentMethod)}
                        </TableCell>
                        <TableCell className="text-right text-green-500 font-bold font-mono">
                          {formatPrice(p.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="p-8 text-center bg-zinc-900/10">
                  <Wallet className="h-8 w-8 text-zinc-700 mx-auto mb-2" />
                  <p className="text-zinc-500 text-sm">
                    No hay pagos registrados
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Supplier Info */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <Truck className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">
                    Proveedor
                  </p>
                  <h3 className="text-white font-bold leading-none">
                    {buy.supplier?.name || "N/A"}
                  </h3>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500">Razón Social</span>
                  <span className="text-zinc-200">
                    {buy.supplier?.businessName || "-"}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500">Forma Envío</span>
                  <Badge variant="outline" className="text-[10px] py-0">
                    {buy.shippingMethod || "Estándar"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Receipts Section */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="p-6 pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
                  <Package className="h-4 w-4 text-zinc-500" /> Recepciones
                </CardTitle>
                <Badge
                  variant={
                    buy.receiptStatus === "complete" ? "default" : "secondary"
                  }
                  className="text-[10px] py-0"
                >
                  {buy.receiptStatus === "complete" ? "Completa" : "Parcial"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-2">
              <ScrollArea className="h-[200px]">
                {buy.receipts?.length > 0 ? (
                  <div className="space-y-4 pr-3">
                    {buy.receipts.map((r, i) => (
                      <div
                        key={i}
                        className="group p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">
                            {r.code}
                          </span>
                          <span className="text-[10px] text-zinc-500">
                            {formatDateOnly(r.date)}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-500 truncate">
                          {r.generalObservations || "Sin observaciones"}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 text-center">
                    <Package className="h-6 w-6 text-zinc-800 mb-2" />
                    <p className="text-[10px] text-zinc-600">
                      Ninguna mercadería recibida aún
                    </p>
                  </div>
                )}
              </ScrollArea>
              {buy.receiptStatus !== "complete" && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-4 text-[10px] h-8 text-blue-400 hover:text-blue-300"
                  asChild
                >
                  <Link to={`/compras/recepciones/nueva/${buy._id}`}>
                    <Plus className="mr-1 h-3 w-3" /> Registrar Nueva
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Adjustments Section */}
          {adjustmentsList.length > 0 && (
            <Card className="bg-zinc-950 border-zinc-800 border-l-4 border-l-red-500">
              <CardHeader className="p-6 pb-2">
                <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
                  <Settings className="h-4 w-4 text-red-500" /> Ajustes
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-2">
                <div className="space-y-3">
                  {adjustmentsList.map((a, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center text-xs"
                    >
                      <div className="flex flex-col">
                        <span className="text-zinc-200 font-medium">
                          {a.code}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {getAdjustmentLabel(a.type)}
                        </span>
                      </div>
                      <span className="text-red-500 font-bold font-mono">
                        -{formatPrice(a.totalAmount)}
                      </span>
                    </div>
                  ))}
                  <Separator className="bg-zinc-800" />
                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className="text-zinc-500 font-bold uppercase">
                      Total Ajustes
                    </span>
                    <span className="text-red-500 font-bold font-mono">
                      -{formatPrice(totalAdjustments)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Document Details Card */}
          <Card className="bg-zinc-950 border-zinc-800 border-dashed">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 text-zinc-500 mt-0.5" />
                <div className="flex flex-col">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase">
                    Registrado por
                  </p>
                  <p className="text-xs text-zinc-300">
                    {buy.createdBy?.name} {buy.createdBy?.lastName}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ExternalLink className="h-4 w-4 text-zinc-500 mt-0.5" />
                <div className="flex flex-col">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase">
                    Documento Externo
                  </p>
                  <p className="text-xs text-zinc-300 font-mono">
                    {buy.documentNumber || "No registrado"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
