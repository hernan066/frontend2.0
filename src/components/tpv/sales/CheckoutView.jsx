import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Banknote,
  CreditCard,
  QrCode,
  ArrowLeft,
  Printer,
  X,
  CheckCircle2,
  Wallet,
  Building2,
  User,
  Hash,
  ChevronDown,
} from "lucide-react";
import ClientSelectorModal from "../modals/ClientSelectorModal";

import { useNavigate, useLocation } from "react-router-dom";
import { useCreateSaleMutation } from "@/api/salesApi";
import { toast } from "sonner";

const CheckoutView = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { total = 0, client = null, cart = [] } = location.state || {};

  const [createSale, { isLoading: isCreatingSale }] = useCreateSaleMutation();
  const [selectedClient, setSelectedClient] = useState(client);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [receivedAmount, setReceivedAmount] = useState("");
  const [error, setError] = useState("");

  const methods = [
    {
      id: "CASH",
      label: "Efectivo",
      sub: "Pago manual en caja",
      icon: Banknote,
    },
    {
      id: "CARD",
      label: "Tarjeta de Débito / Crédito",
      sub: "Terminal POS integrado",
      icon: CreditCard,
    },
    {
      id: "QR",
      label: "Código QR / Billetera",
      sub: "Mercado Pago, Modo, etc.",
      icon: QrCode,
    },
    {
      id: "TRANSFER",
      label: "Transferencia",
      sub: "Verificación inmediata",
      icon: Building2,
    },
    {
      id: "ACCOUNT",
      label: "Cuenta Corriente",
      sub: "Cargar a deuda de cliente",
      icon: Wallet,
    },
  ];

  useEffect(() => {
    setReceivedAmount("");
    setPaymentMethod("CASH");
    setError("");
  }, []);

  const handleKeypad = (val) => {
    if (val === "back") {
      setReceivedAmount((prev) => prev.slice(0, -1));
    } else if (val === ".") {
      if (!receivedAmount.includes("."))
        setReceivedAmount((prev) => prev + ".");
    } else {
      setReceivedAmount((prev) => prev + val);
    }
  };

  const addAmount = (val) => {
    const current = parseFloat(receivedAmount) || 0;
    setReceivedAmount((current + val).toString());
  };

  const numReceived = parseFloat(receivedAmount) || 0;
  const changeDue = Math.max(0, numReceived - total);

  const handleFinalize = async () => {
    if (numReceived < total && paymentMethod !== "ACCOUNT") {
      setError("El monto recibido es insuficiente");
      return;
    }

    try {
      const saleData = {
        customer: selectedClient?._id || null,
        items: cart.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        payment: {
          method: paymentMethod,
          received: numReceived,
          change: changeDue,
          cash: paymentMethod === "CASH" ? total : 0,
          transfer: ["TRANSFER", "QR", "CARD"].includes(paymentMethod)
            ? total
            : 0,
          debt: paymentMethod === "ACCOUNT" ? total : 0,
        },
      };

      await createSale(saleData).unwrap();
      toast.success("Venta realizada con éxito");
      navigate("/pos", { state: { clearCart: true } });
    } catch (err) {
      console.error("Sale error:", err);
      toast.error(err.data?.msg || "Error al procesar la venta");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a] text-white p-0 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
      {/* Header Breadcrumbs & Back */}
      <div className="p-4 border-b border-zinc-900 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
          <button
            onClick={() =>
              navigate("/pos", { state: { cart, client: selectedClient } })
            }
            className="hover:text-white transition-colors"
          >
            Venta Actual
          </button>
          <span className="text-zinc-700">/</span>
          <span className="text-zinc-300">Proceso de Pago</span>
        </div>

        <button
          onClick={() =>
            navigate("/pos", { state: { cart, client: selectedClient } })
          }
          className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-white transition-all bg-zinc-900/50 px-3 py-1.5 rounded-lg border border-zinc-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          VOLVER A PRODUCTOS
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Area (Left) */}
        <div className="flex-[1.2] p-8 space-y-6 overflow-y-auto border-r border-zinc-900">
          {/* Display de Total */}
          <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-2xl p-8 text-center space-y-2">
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em]">
              Total a Cobrar
            </p>
            <h1 className="text-7xl font-black text-[#dca100] tracking-tighter">
              ${new Intl.NumberFormat("es-AR").format(total)}
            </h1>
            <div className="flex justify-center gap-4 text-zinc-500 text-xs font-medium">
              <button
                onClick={() => setIsClientModalOpen(true)}
                className="flex items-center gap-1.5 hover:text-[#dca100] transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>
                  Cliente:{" "}
                  {selectedClient?.alias ||
                    selectedClient?.legalName ||
                    "Consumidor Final"}
                </span>
                <ChevronDown className="w-3 h-3" />
              </button>
              <span>•</span>
              <span>Items: {cart.length}</span>
              <span>•</span>
              <span>IVA: $0.00 (Incluido)</span>
            </div>

            <ClientSelectorModal
              isOpen={isClientModalOpen}
              onClose={() => setIsClientModalOpen(false)}
              onSelect={setSelectedClient}
            />
          </div>

          {/* Calculadora de Efectivo */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-zinc-400 font-bold uppercase text-xs">
              <Banknote className="w-4 h-4" />
              Calculadora de Efectivo
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Keypad */}
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, ".", 0, "back"].map((k) => (
                  <button
                    key={k}
                    onClick={() => handleKeypad(k)}
                    className="h-16 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:bg-zinc-800 text-xl font-bold transition-all active:scale-95 flex items-center justify-center"
                  >
                    {k === "back" ? <X className="w-6 h-6 text-red-500" /> : k}
                  </button>
                ))}
              </div>

              {/* Quick Add & Results */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {[1000, 2000, 5000, 10000].map((val) => (
                    <button
                      key={val}
                      onClick={() => addAmount(val)}
                      className="h-12 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:bg-zinc-800 text-xs font-bold transition-all active:scale-95"
                    >
                      +$ {new Intl.NumberFormat("es-AR").format(val)}
                    </button>
                  ))}
                </div>

                <div className="bg-[#1a1500]/30 border border-[#dca100]/20 rounded-2xl p-6 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[#dca100] text-[10px] font-black uppercase tracking-widest">
                      Recibido
                    </p>
                    <p className="text-4xl font-mono font-black text-white">
                      $ {new Intl.NumberFormat("es-AR").format(numReceived)}
                    </p>
                  </div>
                  <div className="space-y-1 pt-4 border-t border-zinc-800">
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">
                      Vuelto (Cambio)
                    </p>
                    <p
                      className={`text-4xl font-mono font-black ${changeDue > 0 ? "text-green-500" : "text-zinc-700"}`}
                    >
                      $ {new Intl.NumberFormat("es-AR").format(changeDue)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar (Right) */}
        <div className="flex-1 bg-zinc-950/50 p-8 flex flex-col">
          <div className="flex items-center gap-2 text-zinc-400 font-bold uppercase text-xs mb-6">
            <Hash className="w-4 h-4" />
            Método de Pago
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {methods.map((m) => (
              <button
                key={m.id}
                onClick={() => setPaymentMethod(m.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
                  paymentMethod === m.id
                    ? "border-[#dca100] bg-[#dca100]/5"
                    : "border-zinc-900 bg-zinc-900/30 hover:border-zinc-800"
                }`}
              >
                <div
                  className={`p-3 rounded-xl ${paymentMethod === m.id ? "bg-[#dca100] text-black" : "bg-zinc-800 text-zinc-400"}`}
                >
                  <m.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p
                    className={`font-bold ${paymentMethod === m.id ? "text-white" : "text-zinc-300"}`}
                  >
                    {m.label}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-medium">
                    {m.sub}
                  </p>
                </div>
                {paymentMethod === m.id && (
                  <div className="w-5 h-5 rounded-full bg-[#dca100] flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3 text-black font-bold" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            <button
              onClick={handleFinalize}
              disabled={isCreatingSale}
              className="w-full bg-[#dca100] hover:bg-[#b08000] text-black h-20 rounded-2xl font-black text-2xl flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50 shadow-2xl shadow-yellow-900/20"
            >
              {isCreatingSale ? (
                <span className="animate-spin text-4xl">.</span>
              ) : (
                <>
                  <Printer className="w-8 h-8" />
                  FINALIZAR VENTA
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-4">
              <button className="h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition-all">
                <Printer className="w-4 h-4" />
                Pre-Ticket
              </button>
              <button
                onClick={() =>
                  navigate("/pos", { state: { cart, client: selectedClient } })
                }
                className="h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center gap-2 text-xs font-bold text-zinc-500 hover:text-white transition-all shadow-lg"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver Atrás
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar Shortcuts */}
      <div className="h-10 bg-black border-t border-zinc-900 flex items-center px-6 gap-6">
        <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600">
          <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
            F5
          </span>
          <span>FINALIZAR</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600">
          <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
            F1
          </span>
          <span>EFECTIVO</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600">
          <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
            ESC
          </span>
          <span>VOLVER</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600">
          <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
            TAB
          </span>
          <span>CAMBIAR MÉTODO</span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutView;
