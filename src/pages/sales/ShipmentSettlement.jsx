import React, { useState } from "react";
import {
  Truck,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ArrowRight,
  DollarSign,
  Receipt,
  Plus,
  Trash2,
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
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DRLoading } from "@/components/DRLoading";
import { formatPrice } from "@/utils/formaPrice";
import { useGetShipmentsQuery, useCloseShipmentMutation } from "@/api/salesApi";

export default function ShipmentSettlement() {
  const [selectedShipment, setSelectedShipment] = useState(null);

  // Inputs for closing logic
  const [cashCollected, setCashCollected] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [newExpenseDesc, setNewExpenseDesc] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState("");

  const {
    data: shipmentData,
    isLoading,
    refetch,
  } = useGetShipmentsQuery({
    // We want BOTH active (to close) and recently completed (to audit)
    // For now, let's just fetch all and filter in frontend or backend.
    // Assuming generic list endpoint.
  });

  const [closeShipment, { isLoading: isClosing }] = useCloseShipmentMutation();

  const handleAddExpense = () => {
    if (!newExpenseDesc || !newExpenseAmount) return;
    setExpenses([
      ...expenses,
      { description: newExpenseDesc, amount: Number(newExpenseAmount) },
    ]);
    setNewExpenseDesc("");
    setNewExpenseAmount("");
  };

  const handleRemoveExpense = (index) => {
    setExpenses(expenses.filter((_, i) => i !== index));
  };

  const handleSelectShipment = (shipment) => {
    setSelectedShipment(shipment);
    setCashCollected("");
    setExpenses([]);
  };

  const handleConfirmSettlement = async () => {
    if (!selectedShipment) return;
    if (!cashCollected) {
      return Swal.fire("Error", "Debes ingresar el efectivo rendido", "error");
    }

    try {
      await closeShipment({
        id: selectedShipment._id,
        cashCollected: Number(cashCollected),
        expenses,
      }).unwrap();

      Swal.fire({
        title: "Rendición Exitosa",
        text: "La ruta ha sido cerrada y los montos ingresados a la caja.",
        icon: "success",
        background: "#0a0a0a",
        color: "#fff",
      });

      setSelectedShipment(null);
      refetch();
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "No se pudo procesar la rendición",
        icon: "error",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  if (isLoading) return <DRLoading />;

  // Filter Logic:
  // "Pendientes": Status 'ON_ROUTE' or 'LOADING' (essentially Active)
  // "Auditados": Status 'COMPLETED'
  const pendingShipments =
    shipmentData?.shipments?.filter((s) =>
      ["ON_ROUTE", "LOADING"].includes(s.status),
    ) || [];
  const completedShipments =
    shipmentData?.shipments?.filter((s) => s.status === "COMPLETED") || [];

  // Also handle if the endpoint returns separate arrays or just one.
  // Assuming standard { ok: true, shipments: [] } structure.

  // Helper to calc expected cash for pending shipments (frontend estimation)
  const calculateExpected = (shipment) => {
    // In a real app, backend provides this via "preview" endpoint.
    // Here we approximate: Total of COMPLETED orders that are not PAID.
    // But orders might not be marked COMPLETED yet if driver didn't use app correctly.
    // We'll show "Total de la Carga" as a reference.
    return (
      shipment.orders?.reduce(
        (acc, order) => acc + (order.totals?.amount || 0),
        0,
      ) || 0
    );
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black text-white tracking-tight">
          Rendición de <span className="text-[#dba100]">Rutas</span>
        </h1>
        <p className="text-zinc-500 text-sm font-medium">
          Selecciona una ruta activa para realizar la rendición de caja.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: LISTS */}
        <div className="lg:col-span-1 space-y-8">
          {/* PENDING LIST */}
          <Card className="bg-[#0a0a0a] border-zinc-900">
            <CardHeader>
              <CardTitle className="text-[#dba100] text-sm uppercase tracking-widest font-black flex items-center gap-2">
                <AlertCircle className="size-4" /> Pendientes de Rendición
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[300px]">
                <div className="flex flex-col divide-y divide-zinc-900">
                  {pendingShipments.length === 0 && (
                    <div className="p-4 text-center text-zinc-600 text-xs italic">
                      No hay rutas pendientes
                    </div>
                  )}
                  {pendingShipments.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleSelectShipment(item)}
                      className={`p-4 cursor-pointer transition-colors hover:bg-zinc-900 ${selectedShipment?._id === item._id ? "bg-zinc-900 border-l-2 border-[#dba100]" : ""}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <div className="size-8 rounded-full bg-zinc-800 flex items-center justify-center">
                            <Truck className="size-4 text-zinc-400" />
                          </div>
                          <div>
                            <p className="text-white font-bold text-sm">
                              {item.driver?.name} {item.driver?.lastName}
                            </p>
                            <p className="text-zinc-500 text-[10px] uppercase font-black">
                              {item.vehicle?.patent || "Sin Móvil"}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="text-[10px] text-blue-500 border-blue-900 bg-blue-900/10"
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center text-xs mt-2">
                        <span className="text-zinc-500">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                        <span className="text-zinc-400 font-bold">
                          Ref: {formatPrice(calculateExpected(item))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* COMPLETED LIST */}
          <Card className="bg-[#0a0a0a] border-zinc-900 opacity-60 hover:opacity-100 transition-opacity">
            <CardHeader>
              <CardTitle className="text-zinc-500 text-sm uppercase tracking-widest font-black">
                Historial (Cerradas)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[200px]">
                <div className="flex flex-col divide-y divide-zinc-900">
                  {completedShipments.length === 0 && (
                    <div className="p-4 text-center text-zinc-600 text-xs italic">
                      No hay rutas cerradas recientemente
                    </div>
                  )}
                  {completedShipments.map((item) => (
                    <div
                      key={item._id}
                      className="p-4 cursor-default opacity-80"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-zinc-300 font-bold text-xs">
                          {item.driver?.name} {item.driver?.lastName}
                        </p>
                        <span
                          className={`text-[10px] font-black ${item.balance === 0 ? "text-green-500" : "text-red-500"}`}
                        >
                          {item.balance === 0
                            ? "OK"
                            : formatPrice(item.balance)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-zinc-600">
                          {new Date(item.closedAt).toLocaleDateString()}
                        </span>
                        <span className="text-zinc-500">
                          Rendido: {formatPrice(item.cashCollected)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: ACTION AREA */}
        <div className="lg:col-span-2">
          {selectedShipment ? (
            selectedShipment.status === "COMPLETED" ? (
              <div className="h-full flex items-center justify-center text-zinc-500">
                Ruta ya cerrada. Solo lectura no implementada en detalle aún.
              </div>
            ) : (
              <Card className="bg-[#0a0a0a] border-zinc-900 sticky top-8 animate-in slide-in-from-right-4 duration-500">
                <CardHeader className="border-b border-zinc-900 pb-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-2xl text-white font-black tracking-tight mb-2">
                        Procesar Rendición
                      </CardTitle>
                      <CardDescription>
                        Chofer:{" "}
                        <span className="text-[#dba100] font-bold">
                          {selectedShipment.driver?.name}{" "}
                          {selectedShipment.driver?.lastName}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="secondary"
                        className="bg-zinc-800 text-zinc-400"
                      >
                        {selectedShipment.orders?.length || 0} Órdenes
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  {/* INPUTS MAIN */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Cash Input */}
                    <div className="space-y-4">
                      <label className="text-xs font-black uppercase tracking-widest text-[#dba100]">
                        1. Efectivo Recibido (Total)
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500 size-6" />
                        <Input
                          type="number"
                          autoFocus
                          className="pl-12 h-16 text-3xl font-black bg-zinc-950 border-zinc-800 text-white focus:border-green-500 focus:ring-1 focus:ring-green-900"
                          placeholder="0"
                          value={cashCollected}
                          onChange={(e) => setCashCollected(e.target.value)}
                        />
                      </div>
                      <p className="text-[10px] text-zinc-500">
                        Ingrese la totalidad del dinero físico que entrega el
                        chofer (billetes + monedas).
                      </p>
                    </div>

                    {/* Summary Preview */}
                    <div className="space-y-4">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500">
                        Resumen
                      </label>
                      <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-900 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-400">
                            Total Carga (Estimado)
                          </span>
                          <span className="text-zinc-300 font-bold">
                            {formatPrice(calculateExpected(selectedShipment))}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-400">
                            Gastos Declarados
                          </span>
                          <span className="text-red-400 font-bold">
                            -
                            {formatPrice(
                              expenses.reduce((a, b) => a + b.amount, 0),
                            )}
                          </span>
                        </div>
                        <div className="border-t border-zinc-800 pt-2 flex justify-between text-base">
                          <span className="text-white font-bold">
                            A rendir net
                          </span>
                          <span className="text-[#dba100] font-black">
                            {formatPrice(
                              calculateExpected(selectedShipment) -
                                expenses.reduce((a, b) => a + b.amount, 0),
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* EXPENSES SECTION */}
                  <div className="space-y-4 border-t border-zinc-900 pt-6">
                    <label className="text-xs font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
                      <Receipt className="size-4" /> 2. Registro de Gastos
                      (Opcional)
                    </label>

                    <div className="flex gap-2 items-end">
                      <div className="flex-1 space-y-1">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold">
                          Descripción
                        </span>
                        <Input
                          className="bg-zinc-950 border-zinc-800"
                          placeholder="Ej: Combustible, Peaje..."
                          value={newExpenseDesc}
                          onChange={(e) => setNewExpenseDesc(e.target.value)}
                        />
                      </div>
                      <div className="w-32 space-y-1">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold">
                          Monto
                        </span>
                        <Input
                          type="number"
                          className="bg-zinc-950 border-zinc-800"
                          placeholder="0"
                          value={newExpenseAmount}
                          onChange={(e) => setNewExpenseAmount(e.target.value)}
                        />
                      </div>
                      <Button
                        className="bg-zinc-800 hover:bg-zinc-700"
                        onClick={handleAddExpense}
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>

                    {expenses.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                        {expenses.map((exp, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between items-center p-2 rounded bg-red-900/10 border border-red-900/30"
                          >
                            <span className="text-zinc-300 text-xs font-medium">
                              {exp.description}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-white font-bold text-sm">
                                {formatPrice(exp.amount)}
                              </span>
                              <button
                                onClick={() => handleRemoveExpense(idx)}
                                className="text-red-500 hover:text-red-400"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ACTIONS */}
                  <div className="flex justify-end gap-3 pt-6 border-t border-zinc-900">
                    <Button
                      variant="ghost"
                      className="text-zinc-500 hover:text-white"
                      onClick={() => setSelectedShipment(null)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      className="bg-[#dba100] text-black hover:bg-[#dba100]/90 font-black h-12 px-8 text-lg"
                      onClick={handleConfirmSettlement}
                      disabled={isClosing}
                    >
                      {isClosing ? "Procesando..." : "CONFIRMAR Y CERRAR RUTA"}
                      <CheckCircle2 className="ml-2 h-5 w-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          ) : (
            <div className="h-[400px] flex flex-col items-center justify-center text-zinc-600 border border-dashed border-zinc-900 rounded-xl bg-zinc-950/20">
              <Truck className="size-16 mb-4 opacity-20" />
              <p className="font-bold uppercase tracking-widest text-sm text-zinc-500">
                Selecciona una ruta de la lista para procesar
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
