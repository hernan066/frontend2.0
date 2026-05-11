import React, { useState } from "react";
import {
  useGetOrdersQuery,
  useStartDeliveryMutation,
  useCompleteDeliveryMutation,
  useRejectDeliveryMutation,
} from "@/api/salesApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Truck,
  MapPin,
  Package,
  CheckCircle2,
  XCircle,
  DollarSign,
  MessageSquare,
  Navigation,
  CreditCard,
  Banknote,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Swal from "sweetalert2";

export default function RepartoEntrega() {
  const { data: ordersData, isLoading } = useGetOrdersQuery({
    status: ["READY", "ON_ROUTE"],
    active: true,
    limit: 100,
  });

  const [startDelivery] = useStartDeliveryMutation();
  const [completeDelivery, { isLoading: isCompleting }] =
    useCompleteDeliveryMutation();
  const [rejectDelivery, { isLoading: isRejecting }] =
    useRejectDeliveryMutation();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Delivery Form State
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [comment, setComment] = useState("");

  const orders = ordersData?.data?.orders || [];

  const handleStartRoute = async (orderId) => {
    try {
      await startDelivery(orderId).unwrap();
      Swal.fire({
        icon: "success",
        title: "En Ruta",
        text: "El pedido ahora figura en viaje",
        timer: 1500,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.data?.msg || "No se pudo iniciar el viaje",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  const handleCompleteDelivery = async () => {
    if (!selectedOrder) return;
    try {
      const payments =
        paymentAmount > 0
          ? [{ amount: parseFloat(paymentAmount), method: paymentMethod }]
          : [];
      await completeDelivery({
        id: selectedOrder._id,
        payments,
        comment,
      }).unwrap();

      setShowDeliveryModal(false);
      setSelectedOrder(null);
      resetForm();

      Swal.fire({
        icon: "success",
        title: "Entregado",
        text: "La entrega se registró correctamente y se generó la venta.",
        timer: 2000,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.data?.msg || "No se pudo completar la entrega",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  const handleRejectDelivery = async () => {
    if (!selectedOrder || !comment) {
      Swal.fire({
        icon: "warning",
        title: "Falta Comentario",
        text: "Debes ingresar un motivo de rechazo",
        background: "#0a0a0a",
        color: "#fff",
      });
      return;
    }
    try {
      await rejectDelivery({
        id: selectedOrder._id,
        comment,
      }).unwrap();

      setShowRejectModal(false);
      setSelectedOrder(null);
      resetForm();

      Swal.fire({
        icon: "success",
        title: "Rechazado",
        text: "El pedido ha sido marcado como rechazado",
        timer: 1500,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.data?.msg || "No se pudo registrar el rechazo",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  const resetForm = () => {
    setPaymentAmount(0);
    setPaymentMethod("CASH");
    setComment("");
  };

  if (isLoading) return <DRLoading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
            Gestión de <span className="text-[#dba100]">Reparto</span>
          </h2>
          <p className="text-zinc-500 text-xs md:text-sm font-medium">
            Entregas activas y en ruta
          </p>
        </div>

        <Badge className="bg-zinc-900 border-zinc-800 text-zinc-400 font-black h-8 px-3 gap-2 flex-1 md:flex-none justify-center">
          <Truck className="w-3 h-3 text-[#dba100]" />
          {orders.length} PEDIDOS
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full py-20 text-center flex flex-col items-center justify-center bg-zinc-900/20 rounded-3xl border border-dashed border-zinc-800">
            <Package className="w-12 h-12 text-zinc-800 mb-4" />
            <p className="text-zinc-600 font-black uppercase tracking-widest text-sm">
              No hay pedidos listos para reparto
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <Card
              key={order._id}
              className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden transition-all duration-300 hover:border-zinc-700"
            >
              <CardContent className="p-0">
                <div className="p-4 flex justify-between items-start gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-black text-white">
                        #{order.code}
                      </span>
                      <Badge
                        className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                          order.status === "ON_ROUTE"
                            ? "bg-blue-500/10 text-blue-500 border-blue-500/20"
                            : "bg-green-500/10 text-green-500 border-green-500/20"
                        }`}
                      >
                        {order.status === "ON_ROUTE" ? "En Viaje" : "Listo"}
                      </Badge>
                    </div>
                    <h3 className="text-xs font-bold text-zinc-400 truncate">
                      {order.business?.legalName || order.customer?.name}
                    </h3>
                  </div>
                </div>

                <div className="px-4 pb-4 space-y-3">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <MapPin className="w-3 h-3 text-[#dba100]" />
                    <span className="text-[10px] font-bold uppercase truncate">
                      {order.shippingAddress || "Dirección no especificada"}
                    </span>
                  </div>

                  <div className="bg-zinc-950/50 rounded-xl border border-zinc-900 p-3">
                    <p className="text-[8px] font-black text-zinc-600 uppercase mb-2">
                      Total a Cobrar
                    </p>
                    <p className="text-lg font-black text-white">
                      $
                      {new Intl.NumberFormat("es-AR").format(
                        order.totals.amount,
                      )}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-zinc-950/30 border-t border-zinc-900/50 flex gap-2">
                  {order.status === "READY" ? (
                    <Button
                      onClick={() => handleStartRoute(order._id)}
                      className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-black uppercase tracking-widest text-[9px] h-10 rounded-xl"
                    >
                      <Navigation className="w-3 h-3 mr-2 text-[#dba100]" />{" "}
                      Iniciar Viaje
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={() => {
                          setSelectedOrder(order);
                          setPaymentAmount(order.totals.amount);
                          setShowDeliveryModal(true);
                        }}
                        className="flex-1 bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest text-[9px] h-10 rounded-xl"
                      >
                        <CheckCircle2 className="w-3 h-3 mr-2" /> Entregar
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowRejectModal(true);
                        }}
                        variant="outline"
                        className="border-zinc-800 bg-transparent hover:bg-red-500/10 hover:text-red-500 text-zinc-500 font-black uppercase tracking-widest text-[9px] h-10 rounded-xl"
                      >
                        <XCircle className="w-3 h-3" />
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* --- DELIVERY MODAL --- */}
      <Dialog open={showDeliveryModal} onOpenChange={setShowDeliveryModal}>
        <DialogContent className="bg-[#0a0a0a] border-zinc-900 text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tight">
              Confirmar <span className="text-[#dba100]">Entrega</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-zinc-500">
                Monto Cobrado
              </Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#dba100]" />
                <Input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="pl-10 bg-zinc-950 border-zinc-900 text-lg font-black"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-zinc-500">
                Método de Pago
              </Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => setPaymentMethod("CASH")}
                  className={`h-12 border-2 ${paymentMethod === "CASH" ? "border-[#dba100] bg-[#dba100]/10" : "border-zinc-900 bg-zinc-950"} text-xs font-black uppercase`}
                >
                  <Banknote className="w-4 h-4 mr-2" /> Efectivo
                </Button>
                <Button
                  onClick={() => setPaymentMethod("TRANSFER")}
                  className={`h-12 border-2 ${paymentMethod === "TRANSFER" ? "border-[#dba100] bg-[#dba100]/10" : "border-zinc-900 bg-zinc-950"} text-xs font-black uppercase`}
                >
                  <CreditCard className="w-4 h-4 mr-2" /> Transferencia
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-zinc-500">
                Notas (Opcional)
              </Label>
              <Textarea
                placeholder="Ej: Se entregó al portero..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="bg-zinc-950 border-zinc-900 min-h-[80px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              className="w-full bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest py-6 rounded-2xl"
              onClick={handleCompleteDelivery}
              disabled={isCompleting}
            >
              {isCompleting ? "Procesando..." : "Confirmar Entrega"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- REJECT MODAL --- */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent className="bg-[#0a0a0a] border-zinc-900 text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tight text-red-500">
              Rechazar Entrega
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-zinc-500">
                Motivo de Rechazo
              </Label>
              <Textarea
                placeholder="Ej: Cliente ausente, rechaza por precio..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="bg-zinc-950 border-zinc-900 min-h-[120px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="destructive"
              className="w-full font-black uppercase tracking-widest py-6 rounded-2xl"
              onClick={handleRejectDelivery}
              disabled={isRejecting}
            >
              {isRejecting ? "Procesando..." : "Confirmar Rechazo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
