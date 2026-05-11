import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  Calendar,
  DollarSign,
  Info,
  User,
  Receipt,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Store,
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
import { DRLoading } from "@/components/DRLoading";

import { useGetBuyPaymentByIdQuery } from "@/api/buyApi";
import { formatPrice } from "@/utils/formaPrice";
import { dateToLocalDate } from "@/utils/dateFormat";

const paymentMethodIcons = {
  TRANSFER: "account_balance",
  CASH: "payments",
  CHECK: "receipt",
  CREDIT_CARD: "credit_card",
  DEBIT_CARD: "credit_card",
};

const paymentMethodLabels = {
  TRANSFER: "Transferencia Bancaria",
  CASH: "Efectivo",
  CHECK: "Cheque",
  CREDIT_CARD: "Tarjeta de Crédito",
  DEBIT_CARD: "Tarjeta de Débito",
};

export default function PaymentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: response, isLoading, isError } = useGetBuyPaymentByIdQuery(id);

  if (isLoading) return <DRLoading />;

  if (isError || !response) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Info className="h-12 w-12 text-zinc-500" />
        <h2 className="text-xl font-semibold text-white">Pago no encontrado</h2>
        <Button onClick={() => navigate("/compras")}>Volver a Compras</Button>
      </div>
    );
  }

  const payment = response.data || response;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto p-4 md:p-6">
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
            <span className="text-sm">Registro de Pago</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Detalle de Pago
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Payment Summary */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    Fecha
                  </p>
                  <div className="flex items-center text-white">
                    <Calendar className="h-4 w-4 mr-2 text-zinc-500" />
                    <span className="font-medium text-lg">
                      {dateToLocalDate(payment.date)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    Método
                  </p>
                  <div className="flex items-center text-white">
                    <CreditCard className="h-4 w-4 mr-2 text-zinc-500" />
                    <span className="font-medium text-lg">
                      {paymentMethodLabels[payment.paymentMethod] ||
                        payment.paymentMethod}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    Monto
                  </p>
                  <div className="text-green-500 font-bold text-3xl font-mono">
                    {formatPrice(payment.amount)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Associated Buy */}
          {payment.buy && (
            <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
              <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
                <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-zinc-500" /> Compra Aplicada
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-zinc-800">
                      <TableHead className="text-zinc-400">
                        Cód. Compra
                      </TableHead>
                      <TableHead className="text-zinc-400">
                        Doc. Externo
                      </TableHead>
                      <TableHead className="text-right text-zinc-400">
                        Estado
                      </TableHead>
                      <TableHead className="text-right text-zinc-400 font-bold">
                        Total Compra
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow
                      className="border-zinc-800 cursor-pointer hover:bg-zinc-900/50 transition-colors group"
                      onClick={() =>
                        navigate(
                          `/compras/detalle/${
                            payment.buy._id || payment.buy.id
                          }`
                        )
                      }
                    >
                      <TableCell className="text-blue-400 font-medium group-hover:text-blue-300 flex items-center gap-1">
                        {payment.buy.code}{" "}
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                      </TableCell>
                      <TableCell className="text-zinc-300">
                        {payment.buy.documentNumber || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={
                            payment.buy.status === "PAID"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {payment.buy.status === "PAID" ? "Pagado" : "Parcial"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-white font-bold font-mono">
                        {formatPrice(payment.buy.total)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
              <div className="p-4 bg-zinc-900 flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[10px] text-zinc-500"
                  asChild
                >
                  <Link
                    to={`/compras/detalle/${payment.buy._id || payment.buy.id}`}
                  >
                    VER DETALLE COMPLETO{" "}
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </Link>
                </Button>
              </div>
            </Card>
          )}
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
                {payment.supplier?.name || "N/A"}
              </p>
              <p className="text-zinc-500 text-sm leading-tight mb-4">
                {payment.supplier?.businessName}
              </p>

              <Separator className="bg-zinc-800 my-4" />

              <div className="space-y-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">
                    Referencia
                  </span>
                  <span className="text-sm text-zinc-200 font-mono">
                    {payment.reference || "Sin referencia"}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">
                    Registrado por
                  </span>
                  <div className="flex items-center text-zinc-200">
                    <User className="h-3 w-3 mr-2 text-zinc-500" />
                    <span className="text-sm">
                      {payment.createdBy
                        ? `${payment.createdBy.name} ${
                            payment.createdBy.lastName || ""
                          }`
                        : "N/A"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">
                    Fecha de Registro
                  </span>
                  <span className="text-xs text-zinc-400">
                    {dateToLocalDate(payment.createdAt || payment.date)}hs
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
