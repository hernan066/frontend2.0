import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  Send,
  CheckCircle,
  XCircle,
  ArrowRight,
  Calendar,
  History,
  MessageSquare,
  Phone,
  Mail,
  MapPin,
  List,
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

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DRLoading } from "@/components/DRLoading";

import {
  useGetPurchaseOrderByIdQuery,
  useChangePurchaseOrderStatusMutation,
  useCancelPurchaseOrderMutation,
} from "@/api/purchaseOrderApi";

import { ORDER_STATUS } from "@/data/buyStatus";
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";
import { formatDateOnly, dateToLocalDate } from "@/utils/dateFormat";

export default function OrderBuyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: orderResponse,
    isLoading,
    isError,
  } = useGetPurchaseOrderByIdQuery(id);

  const [changeStatus] = useChangePurchaseOrderStatusMutation();
  const [cancelOrder] = useCancelPurchaseOrderMutation();

  if (isLoading) return <DRLoading />;

  if (isError || !orderResponse) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <XCircle className="h-12 w-12 text-red-500" />
        <h2 className="text-xl font-semibold text-white">
          Error al cargar la orden
        </h2>
        <Button onClick={() => navigate("/compras")}>Volver a Compras</Button>
      </div>
    );
  }

  const order = orderResponse.data;
  const status = ORDER_STATUS[order.status] || {
    label: order.status,
    color: "secondary",
    actions: {},
  };

  const handleAction = async (actionType) => {
    let title, text, icon, confirmText, newStatus;

    switch (actionType) {
      case "SUBMIT":
        title = "Enviar orden para aprobación";
        text = "La orden será enviada para su revisión.";
        icon = "info";
        confirmText = "Enviar";
        newStatus = "SUBMITTED";
        break;
      case "APPROVE":
        title = "¿Aprobar esta orden?";
        text = `Se aprobará la orden ${order.code}`;
        icon = "warning";
        confirmText = "Aprobar";
        newStatus = "APPROVED";
        break;
      case "CANCEL":
        title = "Cancelar orden";
        text = "La orden será cancelada definitivamente.";
        icon = "warning";
        confirmText = "Cancelar Orden";
        newStatus = "CANCELLED";
        break;
      case "CONVERT":
        title = "¿Convertir en Compra?";
        text = "Se procederá a registrar la compra definitiva.";
        icon = "info";
        confirmText = "Convertir";
        newStatus = "EXECUTED";
        break;
    }

    const result = await Swal.fire({
      title,
      text,
      icon,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: "Volver",
      background: "#18181b",
      color: "#fff",
      confirmButtonColor: actionType === "CANCEL" ? "#ef4444" : "#3b82f6",
    });

    if (result.isConfirmed) {
      try {
        if (actionType === "CANCEL") {
          await cancelOrder(order._id).unwrap();
        } else {
          await changeStatus({ id: order._id, status: newStatus }).unwrap();
        }

        Swal.fire({
          title: "Éxito",
          text: "Operación realizada correctamente",
          icon: "success",
          background: "#18181b",
          color: "#fff",
        });

        if (actionType === "CONVERT") {
          navigate(`/compras/nueva?fromOrder=${order._id}`);
        }
      } catch (error) {
        Swal.fire({
          title: "Error",
          text: error?.data?.message || "Ocurrió un error inesperado",
          icon: "error",
          background: "#18181b",
          color: "#fff",
        });
      }
    }
  };

  const totalAmount = order.items.reduce(
    (acc, item) => acc + item.quantityOrdered * item.estimatedUnitCost,
    0
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500  mx-auto ">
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
            <span className="text-sm">Detalle de Orden de Compra</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            {order.code}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {status.actions?.submit && (
            <Button
              onClick={() => handleAction("SUBMIT")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Send className="mr-2 h-4 w-4" /> Enviar
            </Button>
          )}
          {status.actions?.approve && (
            <Button
              onClick={() => handleAction("APPROVE")}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="mr-2 h-4 w-4" /> Aprobar
            </Button>
          )}
          {status.actions?.cancel && (
            <Button
              onClick={() => handleAction("CANCEL")}
              variant="destructive"
            >
              <XCircle className="mr-2 h-4 w-4" /> Cancelar
            </Button>
          )}
          {status.actions?.convert && (
            <Button
              onClick={() => handleAction("CONVERT")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <ArrowRight className="mr-2 h-4 w-4" /> Convertir en Compra
            </Button>
          )}
        </div>
      </div>

      {status.actions?.convert && (
        <Alert className="bg-blue-500/10 border-blue-500/20 text-blue-500">
          <AlertTitle className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" /> Orden Aprobada
          </AlertTitle>
          <AlertDescription>
            Esta orden ya fue aprobada. Podés proceder a registrar la compra
            definitiva para congelar los costos y el stock.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Card */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Estado Actual
                  </p>
                  <Badge
                    variant={status.variant}
                    className={cn("capitalize", status.color)}
                  >
                    {status.label}
                  </Badge>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 text-right">
                    Fecha Esperada
                  </p>
                  <div className="flex items-center justify-end text-zinc-200">
                    <Calendar className="h-4 w-4 mr-2 text-zinc-500" />
                    <span className="font-medium">
                      {formatDateOnly(order.expectedDate)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items Table */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="border-b border-zinc-800">
              <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                <List className="h-4 w-4 text-zinc-500" /> Ítems de la Orden
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-zinc-800">
                    <TableHead className="text-zinc-400">Descripción</TableHead>
                    <TableHead className="text-right text-zinc-400">
                      Cantidad
                    </TableHead>
                    <TableHead className="text-right text-zinc-400">
                      Precio Unit. Est.
                    </TableHead>
                    <TableHead className="text-right text-zinc-400 font-bold">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item, index) => (
                    <TableRow key={index} className="border-zinc-800">
                      <TableCell className="text-zinc-200">
                        {item.nameSnapshot}
                      </TableCell>
                      <TableCell className="text-right text-zinc-200 font-mono">
                        {item.quantityOrdered}
                      </TableCell>
                      <TableCell className="text-right text-zinc-200 font-mono">
                        {formatPrice(item.estimatedUnitCost)}
                      </TableCell>
                      <TableCell className="text-right text-zinc-200 font-bold font-mono">
                        {formatPrice(
                          item.quantityOrdered * item.estimatedUnitCost
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <div className="p-6 border-t border-zinc-800 flex flex-col items-end bg-zinc-900/50">
              <p className="text-xs text-zinc-500 mb-1">Total Estimado</p>
              <p className="text-3xl font-bold text-white font-mono">
                {formatPrice(totalAmount)}
              </p>
            </div>
          </Card>

          {/* Notes */}
          {order.notes && (
            <Card className="bg-zinc-950 border-zinc-800">
              <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-zinc-500" /> Notas
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">
                  {order.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Supplier Info */}
          <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
            <div className="bg-zinc-900 px-6 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center">
                  <span className="text-sm font-bold text-white">
                    {order.supplier?.businessName?.[0] ||
                      order.supplier?.name?.[0] ||
                      "?"}
                  </span>
                </div>
                <CardTitle className="text-lg font-medium text-white">
                  Proveedor
                </CardTitle>
              </div>
            </div>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-white font-bold text-lg mb-1">
                  {order.supplier?.businessName ||
                    order.supplier?.name ||
                    "N/A"}
                </p>
                <div className="space-y-3 mt-4">
                  <div className="flex items-start gap-3 text-zinc-400">
                    <Mail className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span className="text-sm break-all">
                      {order.supplier?.email || "No especificado"}
                    </span>
                  </div>
                  <div className="flex items-start gap-3 text-zinc-400">
                    <Phone className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">
                      {order.supplier?.phone || "No especificado"}
                    </span>
                  </div>
                  <div className="flex items-start gap-3 text-zinc-400">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span className="text-sm leading-snug">
                      {order.supplier?.address || "No especificada"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status History */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="border-b border-zinc-800">
              <CardTitle className="text-lg font-medium text-white flex items-center gap-2">
                <History className="h-4 w-4 text-zinc-500" /> Historial de
                Estados
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="relative space-y-6 before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px before:h-full before:w-0.5 before:bg-zinc-800 last:before:hidden">
                {order.statusHistory.map((entry, index) => {
                  const entryStatus = ORDER_STATUS[entry.status] || {
                    label: entry.status,
                    color: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
                    variant: "outline",
                  };
                  return (
                    <div
                      key={index}
                      className="relative flex items-start gap-4 pl-8"
                    >
                      <div
                        className={`absolute left-0 mt-1.5 h-6 w-6 rounded-full border-4 border-zinc-950 bg-zinc-800 ring-1 ring-zinc-700`}
                      />
                      <div className="flex flex-col gap-1 w-full">
                        <div className="flex justify-between items-center w-full">
                          <Badge
                            variant={entryStatus.variant}
                            className={cn(
                              "text-[10px] py-0 px-2 h-5",
                              entryStatus.color
                            )}
                          >
                            {entryStatus.label}
                          </Badge>
                          <span className="text-[10px] text-zinc-500">
                            {dateToLocalDate(entry.changedAt)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400">
                          Por:{" "}
                          <span className="text-zinc-200">
                            {entry.changedBy?.name} {entry.changedBy?.lastName}
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
