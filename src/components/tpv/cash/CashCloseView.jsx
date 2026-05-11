import React, { useState, useEffect } from "react";
import {
  Banknote,
  ArrowLeft,
  Printer,
  X,
  CheckCircle2,
  Calendar,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Lock,
  History,
  Info,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  useGetActiveSessionQuery,
  useCloseSessionMutation,
} from "@/api/apiCashierSession";

const CashCloseView = () => {
  const navigate = useNavigate();
  const { data: sessionData, isLoading: isLoadingSession } =
    useGetActiveSessionQuery();
  const [closeSession, { isLoading: isClosing }] = useCloseSessionMutation();

  const [declaredCash, setDeclaredCash] = useState("");
  const [notes, setNotes] = useState("");

  // Stats from backend
  const stats = sessionData?.session?.liveStats || {
    systemTotals: {
      totalSales: 0,
      balance: 0,
      initialCash: 0,
      totalExpenses: 0,
    },
    methodBreakdown: {},
    metadata: { ticketCount: 0, customerCount: 0 },
  };

  const numDeclared = parseFloat(declaredCash) || 0;
  const difference = numDeclared - stats.systemTotals.balance;

  const handleKeypad = (val) => {
    if (val === "back") {
      setDeclaredCash((prev) => prev.slice(0, -1));
    } else if (val === ".") {
      if (!declaredCash.includes(".")) setDeclaredCash((prev) => prev + ".");
    } else {
      setDeclaredCash((prev) => prev + val);
    }
  };

  const handleFinalize = async () => {
    if (!declaredCash) {
      toast.error("Por favor, ingresa el efectivo contado");
      return;
    }

    try {
      await closeSession({
        declaredCash: numDeclared,
        notes: notes,
      }).unwrap();
      toast.success("Caja cerrada correctamente");
      navigate("/pos");
    } catch (err) {
      toast.error(err.data?.msg || "Error al cerrar caja");
    }
  };

  if (isLoadingSession)
    return (
      <div className="h-screen w-full bg-[#0a0a0a] flex items-center justify-center text-zinc-500">
        Cargando sesión...
      </div>
    );
  if (!sessionData?.isOpen)
    return (
      <div className="h-screen w-full bg-[#0a0a0a] flex items-center justify-center text-zinc-500">
        No hay una sesión activa.
      </div>
    );

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a] text-white flex flex-col font-sans overflow-hidden">
      {/* Navbar Minimalista */}
      <div className="h-16 border-b border-zinc-900 px-8 flex items-center justify-between bg-[#0a0a0a] shrink-0 relative">
        {/* Left Side: Navigation & Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/pos")}
            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="h-6 w-[1px] bg-zinc-800" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#dca100]/10 rounded-lg flex items-center justify-center border border-[#dca100]/20">
              <Banknote className="w-5 h-5 text-[#dca100]" />
            </div>
            <h1 className="text-lg font-bold">Resumen de Caja</h1>
          </div>
        </div>

        {/* Center: Stats */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-3">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl px-4 py-1.5 flex items-center gap-3">
            <div className="p-1.5 bg-zinc-800/50 rounded-lg">
              <Printer className="w-3.5 h-3.5 text-zinc-500" />
            </div>
            <div>
              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest leading-none">
                Tickets Emitidos
              </p>
              <p className="font-bold text-xs mt-0.5">
                {stats.metadata.ticketCount}
              </p>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl px-4 py-1.5 flex items-center gap-3">
            <div className="p-1.5 bg-zinc-800/50 rounded-lg">
              <User className="w-3.5 h-3.5 text-zinc-500" />
            </div>
            <div>
              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest leading-none">
                Clientes Atendidos
              </p>
              <p className="font-bold text-xs mt-0.5">
                {stats.metadata.customerCount}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Actions */}
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-all">
            <History className="w-4 h-4" />
            Historial
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#dca100]/10 border border-[#dca100]/20 rounded-xl text-xs font-bold text-[#dca100] hover:bg-[#dca100]/20 transition-all">
            <Printer className="w-4 h-4" />
            Imprimir Reporte X
          </button>
        </div>
      </div>

      {/* Main Content (Single Scrollbar) */}
      <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-zinc-800">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row gap-8 items-start">
          {/* Panel Izquierdo: Resumen del Sistema */}
          <div className="flex-[1.4] w-full lg:w-auto space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black tracking-tight">
                Cierre de Caja y Turno
              </h2>
              <div className="bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                  ID Turno: #
                  {sessionData?.session?._id?.slice(-5).toUpperCase()}
                </span>
              </div>
            </div>
            <p className="text-zinc-500 text-sm">
              Verifique los totales del sistema y realice la declaración manual
              de efectivo.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 relative overflow-hidden group">
                <div className="relative z-10">
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
                    Ventas Totales
                  </p>
                  <h3 className="text-4xl font-black text-[#dca100] tracking-tighter">
                    $
                    {new Intl.NumberFormat("es-AR").format(
                      stats.systemTotals.totalSales,
                    )}
                  </h3>
                </div>
                <div className="absolute -right-2 -bottom-2 opacity-5 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-24 h-24 text-[#dca100]" />
                </div>
              </div>

              <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 relative overflow-hidden group">
                <div className="relative z-10">
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
                    Total Esperado (Saldo)
                  </p>
                  <h3 className="text-4xl font-black text-white tracking-tighter">
                    $
                    {new Intl.NumberFormat("es-AR").format(
                      stats.systemTotals.balance,
                    )}
                  </h3>
                </div>
                <div className="absolute -right-2 -bottom-2 opacity-5 group-hover:scale-110 transition-transform">
                  <Banknote className="w-24 h-24 text-white" />
                </div>
              </div>

              <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 flex justify-between items-center group">
                <div>
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
                    Efectivo Inicial
                  </p>
                  <h3 className="text-2xl font-black text-zinc-300">
                    $
                    {new Intl.NumberFormat("es-AR").format(
                      stats.systemTotals.initialCash,
                    )}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
              </div>

              <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 flex justify-between items-center group">
                <div>
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
                    Salidas / Gastos
                  </p>
                  <h3 className="text-2xl font-black text-zinc-300">
                    $
                    {new Intl.NumberFormat("es-AR").format(
                      stats.systemTotals.totalExpenses,
                    )}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20">
                  <TrendingDown className="w-5 h-5 text-red-500" />
                </div>
              </div>
            </div>

            {/* Tabla de Métodos */}
            <div className="bg-zinc-900/20 border border-zinc-900 rounded-3xl overflow-hidden mt-8">
              <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-900/30">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Método de Pago
                </span>
                <div className="flex gap-8">
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest min-w-[100px] text-right">
                    Monto Sistema
                  </span>
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest min-w-[80px] text-center">
                    Estado
                  </span>
                </div>
              </div>
              <div className="divide-y divide-zinc-900/50">
                {Object.entries(stats.methodBreakdown).map(
                  ([method, amount]) => (
                    <div
                      key={method}
                      className="p-4 flex items-center justify-between hover:bg-zinc-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                          {method === "CASH" && (
                            <Banknote className="w-5 h-5 text-green-500/70" />
                          )}
                          {method === "TRANSFER" && (
                            <CheckCircle2 className="w-5 h-5 text-blue-500/70" />
                          )}
                          {(method === "DEBIT" || method === "CREDIT") && (
                            <div className="text-[10px] font-bold text-zinc-500">
                              POS
                            </div>
                          )}
                          {method === "QR" && (
                            <div className="text-[10px] font-bold text-zinc-500">
                              QR
                            </div>
                          )}
                          {![
                            "CASH",
                            "TRANSFER",
                            "DEBIT",
                            "CREDIT",
                            "QR",
                          ].includes(method) && (
                            <Info className="w-5 h-5 text-zinc-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-zinc-200">
                            {method === "CASH"
                              ? "Efectivo"
                              : method === "TRANSFER"
                                ? "Transferencia Digital"
                                : method === "DEBIT"
                                  ? "Tarjeta de Débito"
                                  : method === "CREDIT"
                                    ? "Tarjeta de Crédito"
                                    : method === "QR"
                                      ? "Código QR"
                                      : method}
                          </p>
                          <p className="text-[10px] text-zinc-500 font-medium">
                            Verificado por sistema
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-8 items-center">
                        <p className="font-mono font-bold text-white min-w-[100px] text-right">
                          ${new Intl.NumberFormat("es-AR").format(amount)}
                        </p>
                        <div className="min-w-[80px] flex justify-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${method === "CASH" ? "bg-[#dca100]/10 text-[#dca100]" : "bg-green-500/10 text-green-500"}`}
                          >
                            {method === "CASH" ? "Pendiente" : "Verificado"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>

            <div className="bg-[#1a1500]/20 border border-[#dca100]/10 rounded-2xl p-4 flex gap-4 mt-8">
              <div className="w-12 h-12 rounded-xl bg-[#dca100]/10 flex items-center justify-center shrink-0">
                <Info className="w-6 h-6 text-[#dca100]" />
              </div>
              <div>
                <h4 className="text-[#dca100] text-sm font-black uppercase tracking-tight">
                  Nota de Arqueo
                </h4>
                <p className="text-zinc-500 text-xs leading-relaxed mt-1">
                  El arqueo de caja es una "declaración ciega". El cajero no
                  debe conocer el total esperado de efectivo en el sistema hasta
                  después de haber ingresado su conteo físico para evitar
                  manipulaciones.
                </p>
              </div>
            </div>
          </div>

          {/* Panel Derecho: Declaración y Cierre */}
          <div className="flex-1 w-full lg:w-auto bg-zinc-950/40 border border-zinc-900 rounded-3xl p-8 flex flex-col shadow-2xl">
            <div className="flex items-center gap-2 text-zinc-400 font-black uppercase text-[10px] tracking-widest mb-6">
              <AlertCircle className="w-4 h-4 text-[#dca100]" />
              Declaración Ciega
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">
                  Efectivo Contado ($)
                </label>
                <div className="relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 text-4xl font-black text-zinc-700">
                    $
                  </div>
                  <input
                    type="text"
                    readOnly
                    placeholder="0.00"
                    className="w-full h-24 bg-zinc-900/50 border-2 border-zinc-800 rounded-3xl px-12 text-5xl font-mono font-black text-white focus:outline-none focus:border-[#dca100] transition-all placeholder:text-zinc-800"
                    value={declaredCash}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, ".", 0, "back"].map((k) => (
                  <button
                    key={k}
                    onClick={() => handleKeypad(k)}
                    className="h-12 rounded-xl bg-zinc-900/40 border border-zinc-800/50 hover:bg-zinc-800 text-lg font-bold transition-all active:scale-95 flex items-center justify-center"
                  >
                    {k === "back" ? (
                      <X className="w-5 h-5 text-red-500/70" />
                    ) : (
                      k
                    )}
                  </button>
                ))}
              </div>

              <div
                className={`p-6 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  !declaredCash
                    ? "bg-zinc-900/20 border-zinc-900"
                    : difference === 0
                      ? "bg-green-500/10 border-green-500/20"
                      : "bg-red-500/10 border-red-500/20"
                }`}
              >
                <div>
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">
                    Diferencia Detectada
                  </p>
                  <p
                    className={`text-2xl font-mono font-black ${
                      !declaredCash
                        ? "text-zinc-700"
                        : difference === 0
                          ? "text-green-500"
                          : "text-red-500"
                    }`}
                  >
                    {difference >= 0 ? "+" : "-"}$
                    {new Intl.NumberFormat("es-AR").format(
                      Math.abs(difference),
                    )}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl ${
                    !declaredCash
                      ? "bg-zinc-800 text-zinc-600"
                      : difference === 0
                        ? "bg-green-500 text-black"
                        : "bg-red-500 text-white"
                  }`}
                >
                  {difference === 0 ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <TrendingDown className="w-6 h-6" />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">
                  Observaciones / Motivo Diferencia
                </label>
                <textarea
                  placeholder="Indique si hubo errores en vueltos, vales de caja, etc..."
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-[#dca100] transition-colors resize-none h-24"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between bg-zinc-900/30 p-4 rounded-2xl border border-zinc-800/50">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-zinc-500" />
                  <span className="text-xs font-bold text-zinc-400">
                    Fin de Jornada:{" "}
                    {new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <span className="bg-[#dca100]/10 text-[#dca100] text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded">
                  A Tiempo
                </span>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <button
                onClick={handleFinalize}
                disabled={isClosing}
                className="w-full bg-[#dca100] hover:bg-[#b08000] text-black h-20 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50 shadow-2xl shadow-yellow-900/20"
              >
                {isClosing ? (
                  <Lock className="w-6 h-6 animate-pulse" />
                ) : (
                  <>
                    <Lock className="w-6 h-6" /> FINALIZAR Y CERRAR TURNO
                  </>
                )}
              </button>
              <p className="text-[9px] text-zinc-600 font-bold text-center uppercase tracking-widest">
                Esta acción no se puede deshacer y bloqueará la terminal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CashCloseView;
