import { useState } from "react";
import {
  DollarSign,
  Lock,
  Unlock,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  History,
  Calculator,
} from "lucide-react";
import Swal from "sweetalert2";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  useGetActiveSessionQuery,
  useOpenSessionMutation,
  useCloseSessionMutation,
} from "@/api/cashierApi";
import { formatPrice } from "@/utils/formaPrice";
import { DRLoading } from "@/components/DRLoading";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function DailyCashbox() {
  const { data: sessionData, isLoading, refetch } = useGetActiveSessionQuery();
  const [openSession, { isLoading: isOpening }] = useOpenSessionMutation();
  const [closeSession, { isLoading: isClosing }] = useCloseSessionMutation();

  const [initialCash, setInitialCash] = useState("");
  const [declaredCash, setDeclaredCash] = useState("");
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

  // If no session is open, backend returns { isOpen: false }
  const isOpen = sessionData?.isOpen;
  const session = sessionData?.session;
  const stats = session?.liveStats?.systemTotals;
  const breakdown = session?.liveStats?.methodBreakdown;

  const handleOpenBox = async () => {
    if (!initialCash) return;
    try {
      await openSession({ initialCash: Number(initialCash) }).unwrap();
      Swal.fire({
        title: "Caja Aperturada",
        icon: "success",
        toast: true,
        position: "top-end",
        timer: 3000,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
      refetch();
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "No se pudo abrir la caja",
        icon: "error",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  const handleCloseBox = async () => {
    if (!declaredCash) return;
    try {
      await closeSession({ declaredCash: Number(declaredCash) }).unwrap();
      setIsCloseModalOpen(false);
      Swal.fire({
        title: "Caja Cerrada",
        text: "La sesión ha finalizado correctamente.",
        icon: "success",
        background: "#0a0a0a",
        color: "#fff",
      });
      setDeclaredCash("");
      refetch();
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "No se pudo cerrar la caja",
        icon: "error",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  if (isLoading) return <DRLoading />;

  // --- STATE: CLOSED BOX ---
  if (!isOpen) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center p-4 animate-in zoom-in-95 duration-500">
        <Card className="w-full max-w-md bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto size-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 border border-zinc-800">
              <Lock className="size-8 text-zinc-500" />
            </div>
            <CardTitle className="text-2xl font-black text-white uppercase tracking-tight">
              Caja Cerrada
            </CardTitle>
            <CardDescription>
              Inicia una nueva sesión para comenzar a operar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                Fondo Inicial (Cambio)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#dba100]" />
                <Input
                  type="number"
                  placeholder="0.00"
                  className="pl-10 h-12 bg-zinc-950 border-zinc-800 text-white font-bold text-lg focus:border-[#dba100]"
                  value={initialCash}
                  onChange={(e) => setInitialCash(e.target.value)}
                />
              </div>
            </div>
            <Button
              className="w-full h-12 bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest"
              onClick={handleOpenBox}
              disabled={isOpening}
            >
              {isOpening ? "Abriendo..." : "APRIR CAJA"}{" "}
              <Unlock className="ml-2 size-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --- STATE: OPEN BOX ---
  return (
    <div className="space-y-8 p-4 md:p-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Badge
            variant="outline"
            className="mb-2 border-green-900 text-green-500 bg-green-900/10 font-bold uppercase tracking-widest"
          >
            ● Caja Abierta
          </Badge>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Caja <span className="text-[#dba100]">Diaria</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Sesión iniciada a las{" "}
            {new Date(session.openedAt).toLocaleTimeString()}
          </p>
        </div>
        <Button
          variant="destructive"
          className="font-black"
          onClick={() => setIsCloseModalOpen(true)}
        >
          CERRAR CAJA <Lock className="ml-2 size-4" />
        </Button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Initial */}
        <Card className="bg-zinc-950 border-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] uppercase font-black tracking-widest text-zinc-500">
              Fondo Inicial
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-400">
              {formatPrice(session.initialCash)}
            </div>
          </CardContent>
        </Card>

        {/* Incoming */}
        <Card className="bg-zinc-950 border-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] uppercase font-black tracking-widest text-zinc-500">
              Ingresos Totales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500 flex items-center gap-2">
              <TrendingUp className="size-5" />{" "}
              {formatPrice(stats?.totalIn || 0)}
            </div>
          </CardContent>
        </Card>

        {/* Outgoing */}
        <Card className="bg-zinc-950 border-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] uppercase font-black tracking-widest text-zinc-500">
              Salidas / Gastos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500 flex items-center gap-2">
              <TrendingDown className="size-5" />{" "}
              {formatPrice(stats?.totalOut || 0)}
            </div>
          </CardContent>
        </Card>

        {/* Balance */}
        <Card className="bg-[#0a0a0a] border-[#dba100]/30 shadow-[0_0_20px_rgba(219,161,0,0.1)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] uppercase font-black tracking-widest text-[#dba100]">
              Saldo Esperado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">
              {formatPrice(stats?.balance || 0)}
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">
              Debería haber en caja
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Methods */}
        <Card className="bg-[#0a0a0a] border-zinc-900 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-white font-bold">
              Desglose por Medios de Pago
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-zinc-950 rounded-xl border border-zinc-900">
              <div className="flex items-center gap-4">
                <div className="size-10 bg-green-500/10 text-green-500 rounded-lg flex items-center justify-center">
                  <DollarSign className="size-6" />
                </div>
                <div>
                  <p className="text-white font-bold">Efectivo Físico</p>
                  <p className="text-zinc-500 text-xs text-pretty">
                    Dinero en billetes
                  </p>
                </div>
              </div>
              <span className="text-xl font-black text-white">
                {formatPrice(breakdown?.CASH || 0)}
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-zinc-950 rounded-xl border border-zinc-900">
              <div className="flex items-center gap-4">
                <div className="size-10 bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center">
                  <ArrowRight className="size-6" />
                </div>
                <div>
                  <p className="text-white font-bold">
                    Transferencias / Digital
                  </p>
                  <p className="text-zinc-500 text-xs text-pretty">
                    Bancos, Wallets
                  </p>
                </div>
              </div>
              <span className="text-xl font-black text-white">
                {formatPrice(breakdown?.TRANSFER || 0)}
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-zinc-950 rounded-xl border border-zinc-900">
              <div className="flex items-center gap-4">
                <div className="size-10 bg-purple-500/10 text-purple-500 rounded-lg flex items-center justify-center">
                  <History className="size-6" />
                </div>
                <div>
                  <p className="text-white font-bold">Otros</p>
                  <p className="text-zinc-500 text-xs text-pretty">
                    Cheques, Créditos
                  </p>
                </div>
              </div>
              <span className="text-xl font-black text-white">
                {formatPrice(breakdown?.OTHER || 0)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Audit Log Mockup */}
        <Card className="bg-[#0a0a0a] border-zinc-900">
          <CardHeader>
            <CardTitle className="text-white font-bold text-sm uppercase">
              Movimientos Recientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {session.auditLog
                ?.slice()
                .reverse()
                .map((log, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <div className="min-w-[4px] bg-zinc-800 rounded-full" />
                    <div>
                      <p className="text-zinc-300 font-medium">{log.note}</p>
                      <p className="text-zinc-600 text-[10px]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Close Modal */}
      <Dialog open={isCloseModalOpen} onOpenChange={setIsCloseModalOpen}>
        <DialogContent className="bg-[#0a0a0a] border-zinc-900 text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-[#dba100]">
              Cierre de Caja
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-900 text-center">
              <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mb-1">
                Caja Esperada (Sistema)
              </p>
              <p className="text-2xl font-black text-white">
                {formatPrice(stats?.balance || 0)}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                Efectivo Real (Contado)
              </label>
              <div className="relative">
                <Calculator className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 size-5" />
                <Input
                  type="number"
                  value={declaredCash}
                  onChange={(e) => setDeclaredCash(e.target.value)}
                  className="pl-10 h-14 text-xl font-bold bg-zinc-950 border-zinc-800 focus:border-[#dba100]"
                  placeholder="Ingrese monto contado..."
                />
              </div>
              {declaredCash && (
                <div
                  className={`text-center text-sm font-bold p-2 rounded ${
                    Number(declaredCash) - (stats?.balance || 0) === 0
                      ? "text-green-500 bg-green-900/10"
                      : "text-red-500 bg-red-900/10"
                  }`}
                >
                  Diferencia:{" "}
                  {formatPrice(Number(declaredCash) - (stats?.balance || 0))}
                </div>
              )}
            </div>

            <div className="bg-yellow-900/20 border border-yellow-900/50 p-3 rounded-lg flex gap-3">
              <AlertTriangle className="text-yellow-500 shrink-0" />
              <p className="text-yellow-500 text-xs">
                Esta acción es irreversible y generará un reporte de cierre que
                no podrá ser modificado.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCloseModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCloseBox}
              className="bg-red-600 hover:bg-red-700 font-black text-white"
              disabled={isClosing}
            >
              {isClosing ? "Cerrando..." : "CONFIRMAR CIERRE"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
