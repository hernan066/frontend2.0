import React from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Ban } from "lucide-react";

const OrderCard = ({
  order,
  SOURCE_CONFIG,
  STATUS_CONFIG,
  LOGISTIC_STATUS_CONFIG,
  navigate,
  formatPrice,
  onMarkAsPreparing,
  onCancelOrder,
}) => {
  const source =
    SOURCE_CONFIG[order.orderGenerationType] || SOURCE_CONFIG.DASHBOARD;
  const SourceIcon = source.icon;
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.OPEN;
  const logisticStatus =
    LOGISTIC_STATUS_CONFIG[order.logisticStatus] ||
    LOGISTIC_STATUS_CONFIG.UNASSIGNED;

  return (
    <Card
      key={order._id}
      className="bg-zinc-950 border-zinc-900 overflow-hidden hover:border-[#dba100]/30 transition-all group"
    >
      <CardHeader className="p-4 border-b border-zinc-900/50 flex flex-row items-center justify-between space-y-0">
        <div>
          <div className="text-xs font-black text-white">{order.code}</div>
          <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
            {new Date(order.createdAt).toLocaleDateString()}{" "}
            {new Date(order.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>
        <div
          className={`p-2 rounded-lg bg-${source.color}-500/10 border border-${source.color}-500/20 text-${source.color}-500`}
        >
          <SourceIcon className="w-4 h-4" />
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.15em] mb-1">
            Cliente / Negocio
          </div>
          <div className="text-sm font-bold text-white truncate">
            {order.business?.legalName ||
              order.customer?.legalName ||
              "Venta TPV / Genérica"}
          </div>
          <div className="text-[10px] text-zinc-600 font-medium mt-1">
            {order.orderType === "DELIVERY"
              ? "🚛 Envío a domicilio"
              : "🏬 Retiro en local"}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.15em] mb-2">
            Productos ({order.items?.length || 0})
          </div>
          <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-2 custom-scrollbar">
            {order.items?.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center text-[11px] py-1 border-b border-zinc-900/30 font-medium"
              >
                <span className="text-zinc-300 truncate mr-2">
                  {item.name || "Producto"}
                </span>
                <span className="text-white font-black shrink-0">
                  x{item.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <div>
            <div className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.15em]">
              Total
            </div>
            <div className="text-lg font-black text-[#dba100]">
              {formatPrice(order.totals?.amount || 0)}
            </div>
          </div>
          <div className="text-right flex flex-col items-end gap-1.5">
            <Badge
              className={`px-2 py-0.5 text-[7px] font-black uppercase tracking-widest border-0 ${status.color}`}
            >
              {status.label}
            </Badge>
            {order.orderType === "DELIVERY" && (
              <Badge
                className={`px-2 py-0.5 text-[7px] font-black uppercase tracking-widest border-0 ${logisticStatus.color}`}
              >
                {logisticStatus.label}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          {order.status === "CONFIRMED" && (
            <Button
              className="flex-1 h-8 text-[10px] font-black uppercase tracking-widest bg-purple-600 hover:bg-purple-700 text-white transition-all shadow-lg shadow-purple-500/20"
              onClick={() => onMarkAsPreparing(order._id)}
            >
              Preparar Orden
            </Button>
          )}
          <Button
            variant="outline"
            className="flex-1 h-8 text-[10px] font-black uppercase tracking-widest border-zinc-800 bg-zinc-900/50 hover:bg-[#dba100] hover:text-black transition-all"
            onClick={() => navigate(`/ventas/detalle/${order._id}`)}
          >
            Ver Detalle
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0 border-zinc-800 bg-zinc-900/50 hover:border-[#dba100] hover:text-[#dba100]"
            onClick={() => navigate(`/ventas/ordenes/editar/${order._id}`)}
          >
            <Pencil className="w-3 h-3" />
          </Button>
          {order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
            <Button
              variant="outline"
              className="h-8 w-8 p-0 border-zinc-800 bg-zinc-900/50 hover:border-rose-500 hover:text-rose-500"
              onClick={() => onCancelOrder(order._id)}
            >
              <Ban className="w-3 h-3" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderCard;
