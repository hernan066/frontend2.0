import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  User,
  Package,
  Truck,
  DollarSign,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Printer,
  MoreVertical,
  Building2,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { useGetSaleByIdQuery } from "@/api/salesApi";
import { formatPrice } from "@/utils/formaPrice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DRLoading } from "@/components/DRLoading";
import { cn } from "@/lib/utils";

export default function SaleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: saleData, isLoading, isError } = useGetSaleByIdQuery(id);
  const sale = saleData?.data?.sale;

  if (isLoading) return <DRLoading />;
  if (isError || !sale)
    return (
      <div className="p-8 text-center text-white">
        Venta no encontrada o error al cargar.
      </div>
    );

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 mb-2">
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto hover:bg-transparent text-zinc-500 hover:text-[#dba100] transition-colors"
              onClick={() => navigate("/ventas/historial")}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Volver al Historial
            </Button>
            <span className="text-[10px] font-black uppercase tracking-widest">
              / Detalle de Venta
            </span>
          </div>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-black text-white tracking-tight">
              Venta{" "}
              <span className="text-[#dba100]">
                #{sale.code || (typeof sale._id === 'string' ? sale._id.slice(-8) : '---')}
              </span>
            </h1>
            <div className="flex gap-2">
              <Badge
                className={cn(
                  "px-3 py-1 font-black uppercase tracking-widest text-[10px] bg-emerald-500/10 text-emerald-500",
                )}
              >
                <CheckCircle2 className="w-3 h-3 mr-1.5" />
                {sale.isLegacy ? (sale.status || "COMPLETADA") : "COMPLETADA"}
              </Badge>
              {sale.isLegacy && (
                <Badge variant="outline" className="px-3 py-1 font-black uppercase tracking-widest text-[10px] border-zinc-800 text-zinc-500">
                  LEGACY
                </Badge>
              )}
            </div>
          </div>
          <p className="text-zinc-500 text-sm font-medium mt-1">
            Procesada el{" "}
            {format(new Date(sale.saleDate), "PPP 'a las' HH:mm", {
              locale: es,
            })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="border-zinc-800 text-zinc-400 font-bold hover:bg-zinc-950"
          >
            <Printer className="w-4 h-4 mr-2" /> Imprimir Comprobante
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Items Table */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
            <CardHeader className="border-b border-zinc-900 bg-zinc-950/20">
              <CardTitle className="text-zinc-100 text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <Package className="h-5 w-5 text-[#dba100]" /> Detalle de
                Productos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-zinc-950/50">
                  <TableRow className="border-zinc-900 hover:bg-transparent">
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-6">
                      Producto
                    </TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">
                      Cantidad
                    </TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">
                      Precio Unit.
                    </TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right pr-6">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sale.items.map((item, idx) => (
                    <TableRow
                      key={idx}
                      className="border-zinc-900/50 hover:bg-zinc-900/20 transition-colors"
                    >
                      <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                          {item.img ? (
                            <img
                              src={item.img}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover bg-zinc-900"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center">
                              <Package className="w-5 h-5 text-zinc-700" />
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-zinc-200">
                              {item.name}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-zinc-300">
                        {item.quantity} unid.
                      </TableCell>
                      <TableCell className="text-center font-bold text-zinc-300">
                        {formatPrice(item.unitPrice)}
                      </TableCell>
                      <TableCell className="text-right pr-6 font-black text-[#dba100]">
                        {formatPrice(item.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <Separator className="bg-zinc-900" />
            <div className="p-6 bg-zinc-950/20">
              <div className="grid grid-cols-2 gap-4 items-start">
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                    Información Financiera
                  </p>
                  <div className="flex items-center gap-2 text-emerald-500">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs font-black">
                      Utilidad: {formatPrice(sale.totals.profit)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <div className="flex justify-between w-full max-w-[240px] text-xs">
                    <span className="text-zinc-500 font-black uppercase tracking-widest">
                      Subtotal Neto
                    </span>
                    <span className="text-white font-bold">
                      {formatPrice(sale.totals.amount)}
                    </span>
                  </div>
                  <Separator className="bg-zinc-900 my-2 w-full max-w-[240px]" />
                  <div className="flex justify-between w-full max-w-[240px] items-center">
                    <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                      Total Facturado
                    </span>
                    <span className="text-2xl font-black text-[#dba100]">
                      {formatPrice(sale.totals.amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Payment Details */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#dba100]" /> Resumen de
                Cobro
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900">
                  <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-1">
                    Efectivo
                  </p>
                  <p className="text-lg font-black text-white">
                    {formatPrice(sale.payment?.cash || 0)}
                  </p>
                </div>
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900">
                  <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-1">
                    Transferencia
                  </p>
                  <p className="text-lg font-black text-white">
                    {formatPrice(sale.payment?.transfer || 0)}
                  </p>
                </div>
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 border-l-rose-500/50">
                  <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mb-1">
                    Saldo Deuda
                  </p>
                  <p className="text-lg font-black text-rose-500">
                    {formatPrice(sale.payment?.debt || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Customer Card */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <User className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <User className="h-4 w-4 text-[#dba100]" /> Cliente Relacionado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-xl font-black text-white leading-tight">
                  {sale.business?.legalName ||
                    sale.customer?.legalName ||
                    "Consumidor Final"}
                </h3>
              </div>

              <Separator className="bg-zinc-900" />

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-zinc-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-0.5">
                      Negocio / Origen
                    </p>
                    <p className="text-xs text-zinc-400 font-medium">
                      {sale.business?.alias || "Venta Directa"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-zinc-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-0.5">
                      Orden de Origen
                    </p>
                    <p className="text-xs text-zinc-400 font-medium">
                      {sale.isLegacy ? (
                        <span className="text-zinc-600 italic">No disponible para registros legados</span>
                      ) : sale.order ? (
                        <span
                          onClick={() =>
                            navigate(
                              `/ventas/detalle/${sale.order?._id || sale.order}`,
                            )
                          }
                          className="text-[#dba100] cursor-pointer hover:underline"
                        >
                          Ver Orden Original
                        </span>
                      ) : (
                        "Sin orden vinculada"
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User / Attribution */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <User className="h-4 w-4 text-[#dba100]" /> Atribución
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Operador
                </span>
                <span className="text-xs font-bold text-white">
                  {sale.user?.name || "Sistema"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Canal de Origen
                </span>
                <Badge
                  variant="outline"
                  className="text-[9px] font-black border-zinc-800 text-zinc-400"
                >
                  {sale.order?.orderGenerationType || "TPV"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
