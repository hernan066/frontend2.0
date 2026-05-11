import React, { useState } from "react";
import {
  Vault,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Lock,
  History,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DRLoading } from "@/components/DRLoading";
import { formatPrice } from "@/utils/formaPrice";

import {
  useGetPendingClosuresQuery,
  useGetTreasuryBalanceQuery,
  useConfirmReceptionMutation,
  useRegisterMovementMutation,
} from "@/api/treasuryApi";
import { Input } from "@/components/ui/input";

export default function TreasuryManagement() {
  const {
    data: pendingData,
    isLoading: isLoadingPending,
    refetch: refetchPending,
  } = useGetPendingClosuresQuery();
  const {
    data: balanceData,
    isLoading: isLoadingBalance,
    refetch: refetchBalance,
  } = useGetTreasuryBalanceQuery();

  const [confirmReception, { isLoading: isConfirming }] =
    useConfirmReceptionMutation();
  const [registerMovement, { isLoading: isMoving }] =
    useRegisterMovementMutation();

  // Manual Movement State
  const [manualAmount, setManualAmount] = useState("");
  const [manualDesc, setManualDesc] = useState("");

  const handleConfirm = async (item, type) => {
    // Amount to receive:
    // CashierSession -> declaredCash or difference? Actually should be declaredCash (what they handed over)
    // BUT, if there is a difference, the system already tracked it. The Treasury receives the PHYSICAL money.
    // So we use 'declaredCash' for Session.
    // For Shipment -> 'cashCollected'.

    const amountToReceive =
      type === "CashierSession" ? item.declaredCash : item.cashCollected;

    try {
      const result = await Swal.fire({
        title: "Confirmar Recepción",
        text: `¿Has recibido físicamente ${formatPrice(amountToReceive)} de ${type === "CashierSession" ? item.user?.name : item.driver?.name}?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#dba100",
        confirmButtonText: "Sí, Ingresar a Bóveda",
        background: "#0a0a0a",
        color: "#fff",
      });

      if (result.isConfirmed) {
        await confirmReception({
          type,
          id: item._id,
          amount: amountToReceive,
        }).unwrap();

        Swal.fire({
          title: "Ingreso Confirmado",
          icon: "success",
          background: "#0a0a0a",
          color: "#fff",
          timer: 1500,
          showConfirmButton: false,
        });
        refetchPending();
        refetchBalance();
      }
    } catch (error) {
      Swal.fire("Error", error?.data?.msg || "Falló la operación", "error");
    }
  };

  const handleManualMovement = async (type) => {
    // IN or OUT
    if (!manualAmount || !manualDesc)
      return Swal.fire(
        "Campos vacíos",
        "Monto y descripción requeridos",
        "warning",
      );

    try {
      await registerMovement({
        type,
        amount: Number(manualAmount),
        concept: type === "IN" ? "MANUAL_DEPOSIT" : "BANK_DEPOSIT", // Simplification
        description: manualDesc,
      }).unwrap();

      setManualAmount("");
      setManualDesc("");
      Swal.fire({
        title: "Movimiento Registrado",
        icon: "success",
        background: "#0a0a0a",
        color: "#fff",
        timer: 1500,
        showConfirmButton: false,
      });
      refetchBalance();
    } catch (error) {
      Swal.fire("Error", error?.data?.msg || "Falló la operación", "error");
    }
  };

  if (isLoadingPending || isLoadingBalance) return <DRLoading />;

  const pendingSessions = pendingData?.data?.sessions || [];
  const pendingShipments = pendingData?.data?.shipments || [];

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Tesorería <span className="text-[#dba100]">Central</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Gestión de ingresos, egresos y control de bóveda.
          </p>
        </div>
        <div className="bg-zinc-900 px-6 py-3 rounded-xl border border-zinc-800 flex items-center gap-4">
          <div className="text-right">
            <span className="block text-[10px] uppercase font-bold text-zinc-500">
              Saldo en Bóveda
            </span>
            <span className="block text-2xl font-black text-white tracking-tighter">
              {formatPrice(balanceData?.data?.balance || 0)}
            </span>
          </div>
          <div className="size-10 rounded-full bg-[#dba100]/20 flex items-center justify-center">
            <Vault className="size-5 text-[#dba100]" />
          </div>
        </div>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="bg-zinc-900 border-zinc-800">
          <TabsTrigger value="pending">Ingresos Pendientes</TabsTrigger>
          <TabsTrigger value="vault">Control de Bóveda</TabsTrigger>
        </TabsList>

        {/* PENDING CONFIRMATIONS */}
        <TabsContent value="pending" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* CLOSED SESSIONS */}
            <Card className="bg-[#0a0a0a] border-zinc-900">
              <CardHeader>
                <CardTitle className="text-zinc-400 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <Lock className="size-4" /> Cierres de Caja (TPV)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[300px]">
                  {pendingSessions.length === 0 ? (
                    <div className="p-8 text-center text-zinc-600 text-xs">
                      No hay cierres de caja pendientes de ingreso.
                    </div>
                  ) : (
                    <div className="flex flex-col divide-y divide-zinc-900">
                      {pendingSessions.map((s) => (
                        <div
                          key={s._id}
                          className="p-4 flex justify-between items-center hover:bg-zinc-900/50 transition-colors"
                        >
                          <div>
                            <p className="text-white font-bold text-sm tracking-tight">
                              {s.user?.name} {s.user?.lastName}
                            </p>
                            <p className="text-[10px] text-zinc-500">
                              Declarado:{" "}
                              <span className="text-white">
                                {formatPrice(s.declaredCash)}
                              </span>
                              {s.difference !== 0 && (
                                <span className="ml-2 text-red-500">
                                  Dif: {formatPrice(s.difference)}
                                </span>
                              )}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            className="bg-[#dba100] text-black hover:bg-[#dba100]/90"
                            onClick={() => handleConfirm(s, "CashierSession")}
                          >
                            <ArrowRight className="size-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* CLOSED SHIPMENTS */}
            <Card className="bg-[#0a0a0a] border-zinc-900">
              <CardHeader>
                <CardTitle className="text-zinc-400 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <Vault className="size-4" /> Rendiciones de Ruta
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[300px]">
                  {pendingShipments.length === 0 ? (
                    <div className="p-8 text-center text-zinc-600 text-xs">
                      No hay rutas rendidas pendientes de ingreso.
                    </div>
                  ) : (
                    <div className="flex flex-col divide-y divide-zinc-900">
                      {pendingShipments.map((s) => (
                        <div
                          key={s._id}
                          className="p-4 flex justify-between items-center hover:bg-zinc-900/50 transition-colors"
                        >
                          <div>
                            <p className="text-white font-bold text-sm tracking-tight">
                              {s.driver?.name} {s.driver?.lastName}
                            </p>
                            <p className="text-[10px] text-zinc-500">
                              Rendido:{" "}
                              <span className="text-white">
                                {formatPrice(s.cashCollected)}
                              </span>
                            </p>
                          </div>
                          <Button
                            size="sm"
                            className="bg-[#dba100] text-black hover:bg-[#dba100]/90"
                            onClick={() => handleConfirm(s, "Shipment")}
                          >
                            <ArrowRight className="size-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* VAULT CONTROL */}
        <TabsContent value="vault" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* MANUAL MOVEMENTS */}
            <Card className="bg-[#0a0a0a] border-zinc-900 lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-white font-bold">
                  Movimiento Manual
                </CardTitle>
                <CardDescription>
                  {" "}
                  Registrar depósito o extracción sin origen automático.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">
                    Monto
                  </label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={manualAmount}
                    onChange={(e) => setManualAmount(e.target.value)}
                    className="bg-zinc-950 border-zinc-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">
                    Descripción / Concepto
                  </label>
                  <Input
                    placeholder="Ej: Depósito Bancario Nro 123"
                    value={manualDesc}
                    onChange={(e) => setManualDesc(e.target.value)}
                    className="bg-zinc-950 border-zinc-800"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-4">
                  <Button
                    variant="outline"
                    className="border-red-900/30 bg-red-900/10 text-red-500 hover:text-red-400 hover:bg-red-900/20"
                    onClick={() => handleManualMovement("OUT")}
                  >
                    <TrendingDown className="size-4 mr-2" /> Egresar
                  </Button>
                  <Button
                    variant="outline"
                    className="border-green-900/30 bg-green-900/10 text-green-500 hover:text-green-400 hover:bg-green-900/20"
                    onClick={() => handleManualMovement("IN")}
                  >
                    <TrendingUp className="size-4 mr-2" /> Ingresar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* VISUAL HISTORY */}
            <Card className="bg-[#0a0a0a] border-zinc-900 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-white font-bold flex items-center gap-2">
                  <History className="size-4 text-zinc-500" /> Historial de
                  Movimientos
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px]">
                  <div className="flex flex-col divide-y divide-zinc-900">
                    {balanceData?.data?.history?.map((move, i) => (
                      <div
                        key={i}
                        className="p-4 flex items-center justify-between hover:bg-zinc-900/30"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`size-8 rounded-full flex items-center justify-center ${move.type === "IN" ? "bg-green-900/20 text-green-500" : "bg-red-900/20 text-red-500"}`}
                          >
                            {move.type === "IN" ? (
                              <TrendingUp className="size-4" />
                            ) : (
                              <TrendingDown className="size-4" />
                            )}
                          </div>
                          <div>
                            <p className="text-white font-bold text-sm">
                              {move.description || move.concept}
                            </p>
                            <p className="text-[10px] text-zinc-500 uppercase">
                              {new Date(move.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-black ${move.type === "IN" ? "text-green-500" : "text-red-500"}`}
                        >
                          {move.type === "IN" ? "+" : "-"}
                          {formatPrice(move.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
