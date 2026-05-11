import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Banknote,
  TrendingUp,
  TrendingDown,
  Printer,
  ChevronRight,
  Info,
  CheckCircle2,
  AlertCircle,
  FileText,
  History,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { useGetSessionByIdQuery } from "@/api/apiCashierSession";
import { formatPrice } from "@/utils/formaPrice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DRLoading } from "@/components/DRLoading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export default function SessionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: sessionData, isLoading, error } = useGetSessionByIdQuery(id);

  if (isLoading) return <DRLoading />;

  if (error || !sessionData?.session) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <h2 className="text-xl font-bold text-white">Sesión no encontrada</h2>
        <Button
          variant="outline"
          onClick={() => navigate("/ventas/historial-cajas")}
        >
          Volver al historial
        </Button>
      </div>
    );
  }

  const session = sessionData.session;
  const stats = session.liveStats || {
    systemTotals: {
      balance: 0,
      totalSales: 0,
      initialCash: 0,
      totalExpenses: 0,
    },
    methodBreakdown: {},
    metadata: { ticketCount: 0, customerCount: 0 },
  };

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div className="flex items-start gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/ventas/historial-cajas")}
            className="rounded-xl bg-zinc-950 border-zinc-800 hover:bg-zinc-900"
          >
            <ArrowLeft className="w-5 h-5 text-zinc-400" />
          </Button>
          <div>
            <div className="flex items-center gap-2 text-zinc-500 mb-1 font-black uppercase tracking-widest text-[10px]">
              Historial de Caja / Detalle
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
              Cierre de Sesión{" "}
              <span className="text-[#dba100]">
                #{session._id.slice(-6).toUpperCase()}
              </span>
              <Badge
                className={cn(
                  "ml-2 text-[10px] font-black uppercase px-3 py-1",
                  session.status === "OPEN"
                    ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                    : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                )}
              >
                {session.status === "OPEN" ? "ABIERTA" : "CERRADA"}
              </Badge>
            </h1>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="bg-zinc-950 border-zinc-800 h-11 px-6 font-bold flex gap-2"
          >
            <Printer className="w-4 h-4" /> Imprimir Z
          </Button>
          <Button className="bg-[#dba100] hover:bg-[#dba100]/90 text-black h-11 px-6 font-bold flex gap-2">
            <TrendingUp className="w-4 h-4" /> Conciliar
          </Button>
        </div>
      </div>

      {/* Basic Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#0a0a0a] border-zinc-900 hover:border-[#dba100]/30 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-zinc-900 flex items-center justify-center">
                <User className="w-6 h-6 text-zinc-500" />
              </div>
              <div>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none">
                  Cajero Responsable
                </p>
                <p className="text-lg font-black text-white mt-1 uppercase">
                  {session.user?.name} {session.user?.lastName}
                </p>
                <p className="text-[10px] text-zinc-600 font-bold">
                  {session.user?.email}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 hover:border-[#dba100]/30 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-zinc-900 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-zinc-500" />
              </div>
              <div>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none">
                  Apertura de Turno
                </p>
                <p className="text-lg font-black text-white mt-1">
                  {format(new Date(session.openedAt), "dd MMMM, HH:mm", {
                    locale: es,
                  })}
                </p>
                <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                  Base Inicial: {formatPrice(session.initialCash)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 hover:border-[#dba100]/30 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-zinc-900 flex items-center justify-center">
                <Clock className="w-6 h-6 text-zinc-500" />
              </div>
              <div>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none">
                  Cierre de Turno
                </p>
                <p className="text-lg font-black text-white mt-1">
                  {session.closedAt
                    ? format(new Date(session.closedAt), "dd MMMM, HH:mm", {
                        locale: es,
                      })
                    : "En curso..."}
                </p>
                <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                  Duración:{" "}
                  {session.closedAt
                    ? `${Math.floor((new Date(session.closedAt) - new Date(session.openedAt)) / (1000 * 60 * 60))}h ${Math.floor(((new Date(session.closedAt) - new Date(session.openedAt)) / (1000 * 60)) % 60)}m`
                    : "Activo"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Metrics and Methods */}
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-zinc-950 border-zinc-900 overflow-hidden group">
              <CardContent className="p-8 relative">
                <div className="relative z-10">
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
                    Total Ventas (Sistema)
                  </p>
                  <h3 className="text-4xl font-black text-white tracking-tighter">
                    {formatPrice(stats.systemTotals.totalSales)}
                  </h3>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex items-center gap-1 text-emerald-500 text-[10px] font-bold">
                      <FileText className="w-3 h-3" />{" "}
                      {stats.metadata.ticketCount} tickets
                    </div>
                    <span className="text-zinc-700">|</span>
                    <div className="flex items-center gap-1 text-blue-500 text-[10px] font-bold">
                      <User className="w-3 h-3" />{" "}
                      {stats.metadata.customerCount} clientes
                    </div>
                  </div>
                </div>
                <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                  <TrendingUp className="w-32 h-32 text-white" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-950 border-zinc-900 overflow-hidden group">
              <CardContent className="p-8 relative">
                <div className="relative z-10">
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
                    Efectivo Esperado (Arqueo)
                  </p>
                  <h3 className="text-4xl font-black text-[#dba100] tracking-tighter">
                    {formatPrice(stats.systemTotals.balance)}
                  </h3>
                  <p className="text-[10px] text-zinc-500 font-bold mt-4 uppercase">
                    Base {formatPrice(session.initialCash)} + Ventas{" "}
                    {formatPrice(stats.systemTotals.totalSales)}
                  </p>
                </div>
                <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                  <Banknote className="w-32 h-32 text-[#dba100]" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-[#0a0a0a] border-zinc-900">
            <CardHeader className="border-b border-zinc-900 flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-zinc-400">
                Desglose por Métodos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-zinc-900">
                {Object.entries(stats.methodBreakdown).map(
                  ([method, amount]) => (
                    <div
                      key={method}
                      className="p-6 flex items-center justify-between hover:bg-zinc-900/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-center">
                          {method === "CASH" ? (
                            <Banknote className="w-6 h-6 text-emerald-500/70" />
                          ) : (
                            <CheckCircle2 className="w-6 h-6 text-blue-500/70" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-black text-white uppercase">
                            {method === "CASH"
                              ? "Efectivo"
                              : method === "TRANSFER"
                                ? "Digital / Transf."
                                : method}
                          </p>
                          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                            Verificado por sistema
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-white">
                          {formatPrice(amount)}
                        </p>
                        <Badge
                          variant="outline"
                          className="text-[8px] font-black bg-emerald-500/5 text-emerald-500 border-emerald-500/20 px-2 py-0"
                        >
                          100% LISTO
                        </Badge>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Audit and Notes */}
        <div className="space-y-6">
          <Card className="bg-[#0a0a0a] border-zinc-900">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-zinc-400">
                Resultado del Arqueo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                  Declarado por Cajero
                </p>
                <p className="text-3xl font-black text-white">
                  {session.declaredCash !== undefined
                    ? formatPrice(session.declaredCash)
                    : "---"}
                </p>
              </div>

              <div
                className={cn(
                  "p-6 rounded-2xl border-2 flex items-center justify-between",
                  session.status === "OPEN"
                    ? "bg-zinc-900 border-zinc-800"
                    : (session.difference || 0) === 0
                      ? "bg-emerald-500/5 border-emerald-500/20"
                      : "bg-red-500/5 border-red-500/20",
                )}
              >
                <div>
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">
                    Diferencia Final
                  </p>
                  <p
                    className={cn(
                      "text-2xl font-black",
                      session.status === "OPEN"
                        ? "text-zinc-600"
                        : (session.difference || 0) < 0
                          ? "text-red-500"
                          : (session.difference || 0) > 0
                            ? "text-blue-500"
                            : "text-emerald-500",
                    )}
                  >
                    {session.status === "OPEN"
                      ? "PENDIENTE"
                      : (session.difference > 0 ? "+" : "") +
                        formatPrice(session.difference || 0)}
                  </p>
                </div>
                {session.status === "CLOSED" && (
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      (session.difference || 0) === 0
                        ? "bg-emerald-500 text-black"
                        : "bg-red-500 text-white",
                    )}
                  >
                    {(session.difference || 0) === 0 ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <TrendingDown className="w-6 h-6" />
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-4 border-t border-zinc-900">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
                    <Info className="w-5 h-5 text-zinc-500" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      Observaciones
                    </h4>
                    <p className="text-xs text-zinc-500 mt-1 italic">
                      {session.notes || "Sin observaciones registradas."}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0a0a0a] border-zinc-900">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-zinc-400">
                Log de Auditoría
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-zinc-900">
                {session.auditLog?.map((log, i) => (
                  <div
                    key={i}
                    className="px-6 py-4 flex items-center justify-between group hover:bg-zinc-950 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full",
                          log.action === "OPEN"
                            ? "bg-blue-500"
                            : log.action === "CLOSE"
                              ? "bg-red-500"
                              : "bg-zinc-500",
                        )}
                      />
                      <div>
                        <p className="text-xs font-black text-white uppercase">
                          {log.action === "OPEN"
                            ? "Apertura"
                            : log.action === "CLOSE"
                              ? "Cierre"
                              : log.action}
                        </p>
                        <p className="text-[9px] text-zinc-600 font-bold uppercase">
                          {format(new Date(log.timestamp), "HH:mm:ss")}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-[8px] font-bold text-zinc-700 bg-zinc-950 pl-0 border-zinc-900 pr-2"
                    >
                      <User className="w-3 h-3 mr-1" /> CAJERO
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden mt-8">
        <CardHeader className="border-b border-zinc-900 bg-zinc-950/50 py-4">
          <CardTitle className="text-sm font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
            <History className="w-4 h-4" /> Detalle de Transacciones
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader className="bg-zinc-950/50">
            <TableRow className="border-zinc-900 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 pl-8">
                Hora
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10">
                Tipo / Ref
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10">
                Cliente
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10">
                Método
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 text-right pr-8">
                Monto
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.transactions?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-32 text-center text-zinc-600"
                >
                  No se registraron transacciones en esta sesión.
                </TableCell>
              </TableRow>
            ) : (
              stats.transactions?.map((tx) => (
                <TableRow
                  key={tx._id}
                  className="border-zinc-900/50 hover:bg-zinc-900/10 transition-colors group cursor-pointer"
                  onClick={() =>
                    tx.sale && navigate(`/ventas/historial/${tx.sale._id}`)
                  }
                >
                  <TableCell className="pl-8 py-3 text-xs font-medium text-zinc-400">
                    {format(new Date(tx.date || tx.createdAt), "HH:mm:ss")}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span
                        className={cn(
                          "text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded w-fit mb-1",
                          ["EXPENSE", "REFUND"].includes(tx.flowType)
                            ? "bg-red-500/10 text-red-500"
                            : "bg-emerald-500/10 text-emerald-500",
                        )}
                      >
                        {tx.flowType === "ORDER_PAYMENT"
                          ? "VENTA"
                          : tx.flowType === "DEBT_PAYMENT"
                            ? "PAGO CTA CORRIENTE"
                            : tx.flowType === "EXPENSE"
                              ? "GASTO"
                              : tx.flowType}
                      </span>
                      <span className="text-xs font-bold text-white">
                        {tx.sale?.code || tx.order?.orderNumber || "---"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-zinc-300 font-medium">
                    {tx.customer
                      ? `${tx.customer.name} ${tx.customer.lastName || ""}`
                      : "Consumidor Final"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="text-[8px] font-black uppercase border-zinc-800 text-zinc-500"
                    >
                      {tx.method}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-8">
                    <span
                      className={cn(
                        "text-sm font-black",
                        ["EXPENSE", "REFUND"].includes(tx.flowType)
                          ? "text-red-500"
                          : "text-white",
                      )}
                    >
                      {["EXPENSE", "REFUND"].includes(tx.flowType) ? "-" : ""}
                      {formatPrice(tx.amount)}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
