import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ExternalLink, Pencil, Ban } from "lucide-react";

const OrderTable = ({
  filteredOrders,
  SOURCE_CONFIG,
  STATUS_CONFIG,
  LOGISTIC_STATUS_CONFIG,
  navigate,
  formatPrice,
  onMarkAsPreparing,
  onCancelOrder,
}) => {
  return (
    <div className="flex flex-col">
      <Table>
        <TableHeader className="bg-zinc-950">
          <TableRow className="border-zinc-900 hover:bg-transparent">
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6">
              Código / Fecha
            </TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6">
              Origen
            </TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6">
              Tipo
            </TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6">
              Cliente / Negocio
            </TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6 text-right">
              Monto
            </TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6">
              Estado
            </TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6 text-center">
              Logística
            </TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-10 px-6 text-right">
              Acciones
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredOrders?.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={8}
                className="h-32 text-center text-zinc-600 font-medium"
              >
                No se encontraron órdenes para este filtro.
              </TableCell>
            </TableRow>
          ) : (
            filteredOrders?.map((order) => {
              const source =
                SOURCE_CONFIG[order.orderGenerationType] ||
                SOURCE_CONFIG.DASHBOARD;
              const SourceIcon = source.icon;
              const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.OPEN;
              const logisticStatus =
                LOGISTIC_STATUS_CONFIG[order.logisticStatus] ||
                LOGISTIC_STATUS_CONFIG.UNASSIGNED;

              return (
                <TableRow
                  key={order._id}
                  className="border-zinc-900/50 hover:bg-zinc-900/20 transition-colors group"
                >
                  <TableCell className="px-6">
                    <div className="text-xs font-black text-white">
                      {order.code}
                    </div>
                    <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString()}{" "}
                      {new Date(order.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </TableCell>
                  <TableCell className="px-6">
                    <div className="flex items-center gap-2">
                      <div
                        className={`p-1.5 rounded-lg bg-${source.color}-500/10 border border-${source.color}-500/20 text-${source.color}-500 group-hover:border-${source.color}-500/40 transition-all`}
                      >
                        <SourceIcon className="w-3 h-3" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                        {source.label}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="px-6">
                    <div className="text-[9px] text-zinc-600 font-medium mt-1">
                      {order.orderType === "DELIVERY" ? "🚛 Envío" : "🏬 Local"}
                    </div>
                  </TableCell>
                  <TableCell className="px-6">
                    <div className="text-xs font-bold text-white">
                      {order.business?.legalName ||
                        order.customer?.legalName ||
                        "Venta TPV / Genérica"}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 text-right">
                    <div className="text-sm font-black text-white">
                      {formatPrice(order.totals?.amount || 0)}
                    </div>
                    <div className="text-[9px] text-zinc-600 font-bold">
                      {order.items?.length || 0} ítems
                    </div>
                  </TableCell>
                  <TableCell className="px-6">
                    <Badge
                      className={`px-2 py-0 text-[8px] font-black uppercase tracking-widest border-0 ${status.color}`}
                    >
                      {status.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 text-center">
                    {order.orderType === "DELIVERY" ? (
                      <Badge
                        className={`px-2 py-0 text-[8px] font-black uppercase tracking-widest border-0 ${logisticStatus.color}`}
                      >
                        {logisticStatus.label}
                      </Badge>
                    ) : (
                      <span className="text-[8px] font-black uppercase tracking-widest border-0 text-zinc-400">
                        N/A
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-xl"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="bg-[#0a0a0a] border-zinc-800 text-white min-w-48 shadow-2xl"
                        >
                          <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                            Acciones de Pedido
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-zinc-800" />
                          <DropdownMenuItem
                            className="text-xs font-bold hover:bg-zinc-900 cursor-pointer focus:bg-zinc-900 focus:text-[#dba100]"
                            onClick={() =>
                              navigate(`/ventas/detalle/${order._id}`)
                            }
                          >
                            <ExternalLink className="w-3 h-3 mr-2" /> Ver
                            Detalles
                          </DropdownMenuItem>

                          {order.status !== "COMPLETED" && (
                            <>
                              <DropdownMenuItem
                                className="text-xs font-bold hover:bg-zinc-900 cursor-pointer focus:bg-zinc-900 focus:text-[#dba100]"
                                onClick={() =>
                                  navigate(
                                    `/ventas/ordenes/editar/${order._id}`,
                                  )
                                }
                              >
                                <Pencil className="w-3 h-3 mr-2" /> Editar /
                                Asignar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-zinc-800" />
                              <DropdownMenuItem
                                className="text-xs font-bold text-rose-500 hover:bg-rose-500/10 cursor-pointer focus:bg-rose-500/10"
                                onClick={() => onCancelOrder(order._id)}
                              >
                                <Ban className="w-3 h-3 mr-2" /> Cancelar Pedido
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default OrderTable;
