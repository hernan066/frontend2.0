import React from "react";
import { useGetOrdersQuery } from "@/api/salesApi";
import { DRLoading } from "@/components/DRLoading";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { XCircle, User, Calendar, History } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function WarehouseCancelados() {
  const { data: ordersData, isLoading } = useGetOrdersQuery({
    status: "CANCELLED",
    limit: 50,
    active: false,
  });

  const orders = ordersData?.data?.orders || [];

  if (isLoading) return <DRLoading />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-900 pb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
            Ordenes <span className="text-rose-500">Canceladas</span>
          </h2>
          <p className="text-zinc-500 text-xs md:text-sm font-medium">
            Historial de pedidos que no deben ser preparados (Solo lectura)
          </p>
        </div>

        <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-black h-8 px-3 gap-2">
          <XCircle className="w-3 h-3" />
          {orders.length} CANCELADAS
        </Badge>
      </div>

      <div className="bg-[#0a0a0a] border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-zinc-950/50">
              <TableRow className="border-zinc-900 hover:bg-transparent">
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-6 py-4">
                  Orden
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                  Motivo de Cancelación
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                  Cancelado por
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                  Fecha
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right pr-6">
                  Estado Previo
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-60 text-center">
                    <div className="flex flex-col items-center justify-center text-zinc-600 gap-3">
                      <History className="w-10 h-10 opacity-20" />
                      <p className="text-xs font-black uppercase tracking-widest">
                        No hay registros recientes
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const getCancellationDetails = (order) => {
                    const cancelledAction = order.history?.find(
                      (h) =>
                        h.action === "CANCELLED" || h.action === "REJECTED",
                    );
                    return {
                      reason:
                        cancelledAction?.details ||
                        order.notes ||
                        "Sin motivo registrado",
                      user:
                        cancelledAction?.user?.name ||
                        cancelledAction?.user?.email ||
                        "Admin / Sistema",
                      date: cancelledAction?.timestamp || order.updatedAt,
                    };
                  };

                  const { reason, user, date } = getCancellationDetails(order);

                  return (
                    <TableRow
                      key={order._id}
                      className="border-zinc-900/50 group hover:bg-zinc-900/20 transition-colors"
                    >
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-white uppercase tracking-tight mb-0.5">
                            {order.code}
                          </span>
                          <span className="text-[10px] font-bold text-zinc-500 truncate max-w-[200px]">
                            {order.business?.legalName || order.customer?.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-rose-500/5 border border-rose-500/10">
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          </div>
                          <span className="text-[11px] font-bold text-zinc-300 italic truncate max-w-[250px]">
                            {reason}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-zinc-500">
                          <User className="w-3 h-3" />
                          <span className="text-[10px] font-black uppercase tracking-tight">
                            {user}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-zinc-500">
                          <Calendar className="w-3 h-3" />
                          <span className="text-[10px] font-black uppercase tracking-tight">
                            {date
                              ? format(new Date(date), "dd/MM/yyyy, HH:mm", {
                                  locale: es,
                                })
                              : "-"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Badge
                          variant="outline"
                          className="text-[8px] font-black uppercase px-2 py-0.5 border-zinc-800 text-zinc-600"
                        >
                          Pendiente
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
