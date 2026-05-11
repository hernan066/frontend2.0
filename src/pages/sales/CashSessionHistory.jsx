import { useState } from "react";
import {
  History,
  Search,
  Calendar,
  ChevronRight,
  TrendingUp,
  DollarSign,
  ClipboardList,
  AlertCircle,
  CheckCircle2,
  Clock,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format, subDays } from "date-fns";
import { es } from "date-fns/locale";

import { useGetSessionsHistoryQuery } from "@/api/apiCashierSession";
import { formatPrice } from "@/utils/formaPrice";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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

export default function CashSessionHistory() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
    end: format(new Date(), "yyyy-MM-dd"),
  });

  const { data: sessionData, isLoading } = useGetSessionsHistoryQuery({
    limit: 100,
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  const sessions = sessionData?.sessions || [];

  const filteredSessions = sessions.filter(
    (s) =>
      (s.user?.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.user?.lastName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (s.notes || "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalIn = filteredSessions.reduce(
    (acc, curr) => acc + (curr.systemTotals?.totalIn || 0),
    0,
  );

  const totalDifference = filteredSessions.reduce(
    (acc, curr) => acc + (curr.difference || 0),
    0,
  );

  const closedCount = filteredSessions.filter(
    (s) => s.status === "CLOSED",
  ).length;
  const openCount = filteredSessions.filter((s) => s.status === "OPEN").length;

  if (isLoading) return <DRLoading />;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 mb-2 font-black uppercase tracking-widest text-[10px]">
            Finanzas / Auditoría
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Historial de{" "}
            <span className="text-[#dba100]">Sesiones de Caja</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Seguimiento de turnos, arqueos y conciliaciones de efectivo.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl transition-all hover:border-[#dba100]/30 group">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center transition-colors group-hover:bg-emerald-500/20">
                <DollarSign className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Ingresos Totales (Caja)
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {formatPrice(totalIn)}
            </h3>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl transition-all hover:border-[#dba100]/30 group">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                  totalDifference < 0
                    ? "bg-red-500/10 group-hover:bg-red-500/20"
                    : "bg-blue-500/10 group-hover:bg-blue-500/20",
                )}
              >
                <TrendingUp
                  className={cn(
                    "w-5 h-5",
                    totalDifference < 0 ? "text-red-500" : "text-blue-500",
                  )}
                />
              </div>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Diferencia Acumulada
            </p>
            <h3
              className={cn(
                "text-2xl font-black mt-1",
                totalDifference < 0 ? "text-red-500" : "text-white",
              )}
            >
              {formatPrice(totalDifference)}
            </h3>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl transition-all hover:border-[#dba100]/30 group">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center transition-colors group-hover:bg-purple-500/20">
                <CheckCircle2 className="w-5 h-5 text-purple-500" />
              </div>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Turnos Cerrados
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {closedCount}{" "}
              <span className="text-xs text-zinc-500">sesiones</span>
            </h3>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl transition-all hover:border-[#dba100]/30 group">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center transition-colors group-hover:bg-amber-500/20">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Turnos en Curso
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {openCount} <span className="text-xs text-zinc-500">activos</span>
            </h3>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-[#0a0a0a] border-zinc-900 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-[#dba100] transition-colors" />
            <Input
              placeholder="Buscar por cajero o notas..."
              className="pl-10 bg-zinc-950 border-zinc-800 h-11"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-xl px-3 h-11">
              <Calendar className="w-4 h-4 text-zinc-500" />
              <input
                type="date"
                className="bg-transparent border-0 text-white text-xs font-bold focus:ring-0"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange({ ...dateRange, start: e.target.value })
                }
              />
              <span className="text-zinc-700">|</span>
              <input
                type="date"
                className="bg-transparent border-0 text-white text-xs font-bold focus:ring-0"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange({ ...dateRange, end: e.target.value })
                }
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-950/50">
            <TableRow className="border-zinc-900 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 pl-8">
                Apertura / Cierre
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12">
                Cajero
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right">
                Base Inicial
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right">
                Sistema (Venta)
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right">
                Declarado
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right">
                Estado
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right pr-8">
                Diferencia
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSessions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-48 text-center bg-zinc-900/10"
                >
                  <History className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                  <p className="text-zinc-500 font-bold uppercase tracking-widest text-sm">
                    No hay registros de caja
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filteredSessions.map((session) => (
                <TableRow
                  key={session._id}
                  className="border-zinc-900/50 hover:bg-zinc-900/10 transition-colors group cursor-pointer"
                  onClick={() =>
                    navigate(`/ventas/historial-cajas/${session._id}`)
                  }
                >
                  <TableCell className="pl-8 py-5">
                    <div className="text-xs font-black text-white">
                      {format(new Date(session.openedAt), "dd MMM, HH:mm", {
                        locale: es,
                      })}
                    </div>
                    {session.closedAt && (
                      <div className="text-[9px] text-zinc-500 font-bold uppercase mt-1">
                        Cerró:{" "}
                        {format(new Date(session.closedAt), "dd MMM, HH:mm", {
                          locale: es,
                        })}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-zinc-600" />
                      </div>
                      <span className="text-xs font-bold text-zinc-200">
                        {session.user?.name} {session.user?.lastName}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-xs font-bold text-zinc-400">
                    {formatPrice(session.initialCash)}
                  </TableCell>
                  <TableCell className="text-right text-sm font-black text-white">
                    {formatPrice(session.systemTotals?.balance || 0)}
                  </TableCell>
                  <TableCell className="text-right text-sm font-black text-zinc-300">
                    {session.declaredCash !== undefined
                      ? formatPrice(session.declaredCash)
                      : "---"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      className={cn(
                        "text-[9px] font-black uppercase px-2 py-0.5",
                        session.status === "OPEN"
                          ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                          : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                      )}
                    >
                      {session.status === "OPEN" ? "ABIERTA" : "CERRADA"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-8">
                    <div className="flex items-center justify-end gap-2">
                      {session.status === "CLOSED" && (
                        <span
                          className={cn(
                            "text-xs font-black",
                            (session.difference || 0) < 0
                              ? "text-red-500"
                              : (session.difference || 0) > 0
                                ? "text-blue-500"
                                : "text-emerald-500",
                          )}
                        >
                          {session.difference > 0 ? "+" : ""}
                          {formatPrice(session.difference || 0)}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-500 transition-colors" />
                    </div>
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
