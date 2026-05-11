import React from "react";
import { useGetOrdersQuery } from "@/api/salesApi";
import { DRLoading } from "@/components/DRLoading";
import { Badge } from "@/components/ui/badge";
import { XCircle, History, User, AlertTriangle, ArrowLeft } from "lucide-react";

export default function AdminCancelados() {
  const { data, isLoading, isFetching } = useGetOrdersQuery({
    status: "CANCELLED",
    limit: 50, // Limit history as requested
  });

  if (isLoading || isFetching) return <DRLoading />;

  const orders = data?.data?.orders || [];

  const getCancellationDetails = (order) => {
    // Find the latest cancellation event
    const cancelledAction = order.history?.find(
      (h) => h.action === "CANCELLED" || h.action === "REJECTED",
    );
    return {
      reason:
        cancelledAction?.details || order.notes || "Sin motivo registrado",
      user:
        cancelledAction?.user?.name ||
        cancelledAction?.user?.email ||
        "Admin / Sistema",
      date: cancelledAction?.timestamp || order.updatedAt,
    };
  };

  return (
    <div className="space-y-4">
      {/* Table Header (Desktop) */}
      <div className="hidden lg:grid grid-cols-[120px_1fr_180px_160px_140px_1fr] gap-4 px-6 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-500">
        <div>Codigo</div>
        <div>Motivo</div>
        <div>Cancelado por</div>
        <div>Fecha</div>
        <div>Estado Previo</div>
        <div className="text-right">Obs.</div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {orders.length === 0 ? (
          <div className="bg-[#0a0a0a] border border-zinc-900 rounded-3xl p-20 flex flex-col items-center justify-center text-zinc-600">
            <XCircle className="w-12 h-12 mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest text-xs">
              No hay registros de cancelaciones recientes
            </p>
          </div>
        ) : (
          orders.map((order) => {
            const { reason, user, date } = getCancellationDetails(order);
            return (
              <div
                key={order._id}
                className="group bg-[#0c0c0d] border border-zinc-900/50 rounded-2xl md:rounded-3xl p-4 md:p-6 opacity-70 hover:opacity-100 transition-all grayscale-[0.5] hover:grayscale-0"
              >
                {/* Mobile View */}
                <div className="lg:hidden space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-black text-zinc-400 text-lg line-through decoration-rose-500/50">
                        {order.code}
                      </h3>
                      <p className="text-zinc-500 font-bold text-sm">
                        {order.business?.legalName ||
                          order.customer?.name ||
                          "Sin cliente"}
                      </p>
                    </div>
                    <Badge
                      variant="destructive"
                      className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-black text-[10px] px-3 py-1 rounded-lg uppercase"
                    >
                      Cancelado
                    </Badge>
                  </div>

                  <div className="bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-rose-200/70 leading-relaxed italic">
                      {reason}
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-zinc-500 font-black uppercase tracking-widest pt-2">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5" /> {user}
                    </div>
                    <div className="flex items-center gap-2">
                      <History className="w-3.5 h-3.5" />{" "}
                      {new Date(date).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Desktop View */}
                <div className="hidden lg:grid grid-cols-[120px_1fr_180px_160px_140px_1fr] gap-4 items-center">
                  <div className="font-black text-zinc-400 text-sm">
                    {order.code}
                  </div>
                  <div className="text-zinc-300 font-medium text-sm flex items-center gap-2">
                    <span className="italic truncate max-w-[300px]">
                      "{reason}"
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-500 text-xs font-bold">
                    <div className="w-7 h-7 bg-zinc-900/50 rounded-lg flex items-center justify-center border border-zinc-800">
                      <User className="w-3 h-3 text-zinc-600" />
                    </div>
                    <span className="truncate max-w-[150px]">{user}</span>
                  </div>
                  <div className="text-zinc-500 font-bold text-xs">
                    {new Date(date).toLocaleDateString()}
                  </div>
                  <div className="flex justify-start">
                    <Badge
                      variant="outline"
                      className="border-zinc-800 text-zinc-600 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest"
                    >
                      <ArrowLeft className="w-2.5 h-2.5 mr-1.5 opacity-30" />{" "}
                      Pendiente
                    </Badge>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-zinc-900 text-zinc-500 border-0 font-bold text-[9px] px-2 py-0.5 rounded-md uppercase">
                      Solo Lectura
                    </Badge>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
