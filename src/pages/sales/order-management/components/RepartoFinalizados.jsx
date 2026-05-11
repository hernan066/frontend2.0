import React from "react";
import { useGetOrdersQuery } from "@/api/salesApi";
import { DRLoading } from "@/components/DRLoading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  Calendar,
  MapPin,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function RepartoFinalizados() {
  const { data: ordersData, isLoading } = useGetOrdersQuery({
    status: ["COMPLETED", "CANCELLED"],
    active: true,
    limit: 100,
  });

  const orders = ordersData?.data?.orders || [];

  if (isLoading) return <DRLoading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
            Historial de <span className="text-zinc-500">Reparto</span>
          </h2>
          <p className="text-zinc-500 text-xs md:text-sm font-medium">
            Pedidos finalizados o cancelados
          </p>
        </div>

        <Badge className="bg-zinc-900 border-zinc-800 text-zinc-400 font-black h-8 px-3 gap-2 flex-1 md:flex-none justify-center">
          <ClipboardList className="w-3 h-3 text-zinc-600" />
          {orders.length} FINALIZADOS
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full py-20 text-center flex flex-col items-center justify-center bg-zinc-900/20 rounded-3xl border border-dashed border-zinc-800">
            <ClipboardList className="w-12 h-12 text-zinc-800 mb-4" />
            <p className="text-zinc-600 font-black uppercase tracking-widest text-sm">
              No hay pedidos finalizados
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <Card
              key={order._id}
              className="bg-[#0a0a0a] border-zinc-900 shadow-2xl opacity-80"
            >
              <CardContent className="p-0">
                <div className="p-4 flex justify-between items-start gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-black text-zinc-400">
                        #{order.code}
                      </span>
                      <Badge
                        className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                          order.status === "COMPLETED"
                            ? "bg-green-500/10 text-green-500/70 border-green-500/20"
                            : "bg-red-500/10 text-red-500/70 border-red-500/20"
                        }`}
                      >
                        {order.status === "COMPLETED"
                          ? "Entregado"
                          : "Rechazado"}
                      </Badge>
                    </div>
                    <h3 className="text-xs font-bold text-zinc-500 truncate">
                      {order.business?.legalName || order.customer?.name}
                    </h3>
                  </div>
                  {order.status === "COMPLETED" ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500/50 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500/50 shrink-0" />
                  )}
                </div>

                <div className="px-4 pb-4 space-y-3">
                  <div className="flex items-center gap-2 text-zinc-600">
                    <Calendar className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase">
                      {order.updatedAt
                        ? format(new Date(order.updatedAt), "PPP", {
                            locale: es,
                          })
                        : "Fecha desconocida"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-zinc-600">
                    <MapPin className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase truncate">
                      {order.shippingAddress || "Dirección no especificada"}
                    </span>
                  </div>

                  {order.notes && (
                    <div className="bg-zinc-950/30 rounded-xl border border-zinc-900 p-3 italic text-zinc-600 text-[10px]">
                      "{order.notes}"
                    </div>
                  )}

                  <div className="pt-2 flex justify-between items-center border-t border-zinc-900/50">
                    <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">
                      Total
                    </span>
                    <span className="text-sm font-black text-zinc-400">
                      $
                      {new Intl.NumberFormat("es-AR").format(
                        order.totals.amount,
                      )}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
