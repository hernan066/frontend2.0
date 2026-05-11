import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  CreditCard,
  History,
  TrendingDown,
  TrendingUp,
  Receipt,
  Download,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DRLoading } from "@/components/DRLoading";
import {
  useGetAccountByBusinessIdQuery,
  useRegisterClientPaymentMutation,
} from "@/api/clientAccountApi";
import { formatPrice } from "@/utils/formaPrice";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ClientAccountDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const { data, isLoading, refetch } = useGetAccountByBusinessIdQuery(id);
  const [registerPayment, { isLoading: isRegistering }] =
    useRegisterClientPaymentMutation();

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      amount: "",
      method: "CASH",
      notes: "",
      adjustmentReason: "",
    },
  });

  const selectedMethod = watch("method");

  const [confirmationData, setConfirmationData] = useState(null);

  const handlePreSubmit = (formData) => {
    setConfirmationData(formData);
  };

  const handleFinalSubmit = async () => {
    if (!confirmationData) return;

    try {
      await registerPayment({
        customerId: customer._id,
        amount: Number(confirmationData.amount),
        method: confirmationData.method,
        notes: confirmationData.notes,
        adjustmentReason: confirmationData.adjustmentReason,
      }).unwrap();

      Swal.fire({
        title: "Pago Registrado",
        icon: "success",
        background: "#0a0a0a",
        color: "#fff",
        confirmButtonColor: "#dba100",
      });
      setIsPaymentOpen(false);
      setConfirmationData(null);
      reset();
      refetch();
    } catch (error) {
      Swal.fire(
        "Error",
        error?.data?.msg || "No se pudo registrar el pago",
        "error",
      );
    }
  };

  const handleCancelConfirmation = () => {
    setConfirmationData(null);
  };

  if (isLoading) return <DRLoading />;

  const { customer, movements, currentBalance } = data || {};

  // Preparar datos para el gráfico (Cronológico: del más viejo al más nuevo)
  const chartData = [...(movements || [])]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((m) => ({
      date: new Date(m.date).toLocaleDateString(),
      balance: m.balance,
    }));

  const chartConfig = {
    balance: {
      label: "Saldo",
      color: "#dba100",
    },
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/ventas/cuentas")}
          className="text-zinc-500 hover:text-white"
        >
          <ArrowLeft className="size-5" />
        </Button>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black text-white tracking-tight">
            Cuenta Corriente:{" "}
            <span className="text-[#dba100]">{customer?.legalName}</span>
          </h1>
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-widest">
            {customer?.alias ? `${customer.alias} • ` : ""}{" "}
            {customer?.city || "Sin ubicación"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed: Chart & Movements */}
        <div className="lg:col-span-2 space-y-6">
          {/* Historical Balance Chart */}
          <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-white font-bold flex items-center gap-2">
                <TrendingUp className="size-5 text-[#dba100]" /> Evolución del
                Saldo
              </CardTitle>
              <CardDescription className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                Histórico de deuda acumulada
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 h-[300px]">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#dba100" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#dba100" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#18181b"
                  />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#52525b", fontSize: 10 }}
                    minTickGap={30}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#52525b", fontSize: 10 }}
                    tickFormatter={(val) => `$${val / 1000}k`}
                  />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke="#dba100"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorBalance)"
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="bg-[#0a0a0a] border-zinc-900">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white font-bold flex items-center gap-2">
                <History className="size-5 text-[#dba100]" /> Historial de
                Movimientos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-zinc-900/50">
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase">
                      Fecha
                    </TableHead>
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase">
                      Concepto
                    </TableHead>
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase text-right">
                      Débito
                    </TableHead>
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase text-right">
                      Crédito
                    </TableHead>
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase text-right">
                      Saldo Hist
                    </TableHead>
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase text-right">
                      Registrado por
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements?.map((mov) => (
                    <TableRow
                      key={mov._id}
                      className="border-zinc-900 hover:bg-zinc-900/30"
                    >
                      <TableCell className="text-zinc-500 text-xs font-mono">
                        {new Date(mov.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-zinc-300 text-xs font-bold">
                        {mov.type === "PAYMENT" ? (
                          <span className="flex items-center gap-1 text-green-400">
                            <TrendingUp className="size-3" /> {mov.description}
                          </span>
                        ) : (
                          <span
                            className={`flex items-center gap-1 ${
                              mov.type === "LEGACY_ORDER"
                                ? "text-zinc-500"
                                : "text-red-400"
                            }`}
                          >
                            <TrendingDown className="size-3" /> {mov.description}
                            {mov.type === "LEGACY_ORDER" && (
                              <Badge
                                variant="outline"
                                className="text-[8px] py-0 px-1 border-zinc-800 text-zinc-600 uppercase"
                              >
                                Legacy
                              </Badge>
                            )}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-zinc-400 text-xs tabular-nums">
                        {mov.debit > 0 ? formatPrice(mov.debit) : "-"}
                      </TableCell>
                      <TableCell className="text-right text-zinc-400 text-xs tabular-nums">
                        {mov.credit > 0 ? formatPrice(mov.credit) : "-"}
                      </TableCell>
                      <TableCell className="text-right font-bold text-xs tabular-nums">
                        <span
                          className={
                            mov.balance > 0
                              ? "text-red-500"
                              : mov.balance < 0
                                ? "text-green-500"
                                : "text-zinc-500"
                          }
                        >
                          {formatPrice(mov.balance)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-zinc-500 text-[10px] font-bold uppercase tracking-wider">
                        {mov.receivedBy || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                  {movements?.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-zinc-500 text-xs"
                      >
                        Sin movimientos
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: Status & Actions */}
        <div className="space-y-6">
          <Card className="bg-[#0a0a0a] border-zinc-900">
            <CardHeader>
              <CardTitle className="text-sm font-bold text-zinc-400 uppercase tracking-widest">
                Saldo Actual
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-4xl font-black ${currentBalance > 0 ? "text-red-500" : currentBalance < 0 ? "text-green-500" : "text-zinc-200"}`}
              >
                {formatPrice(Math.abs(currentBalance || 0))}
              </div>
              <div className="text-xs font-bold uppercase tracking-widest text-zinc-500 mt-1">
                {currentBalance > 0
                  ? "DEUDA PENDIENTE"
                  : currentBalance < 0
                    ? "SALDO A FAVOR"
                    : "CUENTA AL DÍA"}
              </div>
            </CardContent>
          </Card>

          {data?.summaryData?.payment?.uncollectibleDebt > 0 && (
            <Card className="bg-[#0a0a0a] border-zinc-900 border-l-4 border-l-red-900">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                  Deuda Incobrable
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-red-500">
                  {formatPrice(data.summaryData.payment.uncollectibleDebt)}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 mt-1">
                  Crédito no recuperable
                </div>
              </CardContent>
            </Card>
          )}

          <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
            <DialogTrigger asChild>
              <Button className="w-full bg-[#dba100] text-black font-bold h-12">
                <CreditCard className="size-4 mr-2" /> Registrar Cobro / Pago
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0a0a0a] border-zinc-900 text-white">
              <DialogHeader>
                <DialogTitle>
                  {confirmationData ? "Confirmar Pago" : "Registrar Pago"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                {!confirmationData ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase">
                        Monto
                      </label>
                      <Input
                        type="number"
                        placeholder="0.00"
                        className="bg-zinc-950 border-zinc-900 text-white font-black text-lg"
                        {...register("amount", { required: true, min: 0.01 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase">
                        Método
                      </label>
                      <Select
                        onValueChange={(val) => setValue("method", val)}
                        defaultValue="CASH"
                      >
                        <SelectTrigger className="bg-zinc-950 border-zinc-900 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                          <SelectItem value="CASH">Efectivo 💵</SelectItem>
                          <SelectItem value="TRANSFER">
                            Transferencia 🏦
                          </SelectItem>
                          <SelectItem value="CHECK">Cheque 🎫</SelectItem>
                          <SelectItem value="DEBIT">Débito 💳</SelectItem>
                          <SelectItem value="ADJUSTMENT">
                            Ajuste de Sistema ⚙️
                          </SelectItem>
                          <SelectItem value="UNCOLLECTIBLE_DEBT">
                            Deuda Incobrable ❌
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {(selectedMethod === "ADJUSTMENT" ||
                      selectedMethod === "UNCOLLECTIBLE_DEBT") && (
                      <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                        <label className="text-xs font-bold text-[#dba100] uppercase">
                          Motivo del Ajuste
                        </label>
                        <Input
                          placeholder="Especifique el motivo..."
                          className="bg-zinc-950 border-[#dba100]/30 text-white focus:border-[#dba100]"
                          {...register("adjustmentReason", { required: true })}
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase">
                        Notas
                      </label>
                      <Input
                        placeholder="Ref. transferencia, cheque..."
                        className="bg-zinc-950 border-zinc-900 text-white"
                        {...register("notes")}
                      />
                    </div>
                    <Button
                      className="w-full bg-[#dba100] text-black font-bold mt-4"
                      onClick={handleSubmit(handlePreSubmit)}
                    >
                      Continuar
                    </Button>
                  </>
                ) : (
                  <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-zinc-900/50 p-4 rounded-lg space-y-3 border border-zinc-800">
                      <div className="flex justify-between items-center">
                        <span className="text-zinc-500 text-xs font-bold uppercase">
                          Monto a registrar
                        </span>
                        <span className="text-xl font-black text-white">
                          {formatPrice(Number(confirmationData.amount))}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-zinc-500 text-xs font-bold uppercase">
                          Método de Pago
                        </span>
                        <Badge
                          variant="outline"
                          className="bg-zinc-950 border-zinc-800 text-white"
                        >
                          {confirmationData.method === "CASH"
                            ? "Efectivo 💵"
                            : confirmationData.method === "TRANSFER"
                              ? "Transferencia 🏦"
                              : confirmationData.method === "CHECK"
                                ? "Cheque 🎫"
                                : confirmationData.method === "ADJUSTMENT"
                                  ? "Ajuste de Sistema ⚙️"
                                  : confirmationData.method ===
                                      "UNCOLLECTIBLE_DEBT"
                                    ? "Deuda Incobrable ❌"
                                    : "Débito 💳"}
                        </Badge>
                      </div>
                      {confirmationData.adjustmentReason && (
                        <div className="flex flex-col gap-1">
                          <span className="text-[#dba100] text-xs font-bold uppercase">
                            Motivo
                          </span>
                          <span className="text-sm text-white font-medium italic">
                            "{confirmationData.adjustmentReason}"
                          </span>
                        </div>
                      )}
                      {confirmationData.notes && (
                        <div className="flex flex-col gap-1">
                          <span className="text-zinc-500 text-xs font-bold uppercase">
                            Notas
                          </span>
                          <span className="text-sm text-zinc-300 italic">
                            "{confirmationData.notes}"
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="outline"
                        className="border-zinc-800 text-white hover:bg-zinc-800"
                        onClick={handleCancelConfirmation}
                        disabled={isRegistering}
                      >
                        Volver
                      </Button>
                      <Button
                        className="bg-[#dba100] text-black font-bold hover:bg-[#c99400]"
                        onClick={handleFinalSubmit}
                        disabled={isRegistering}
                      >
                        {isRegistering ? "Procesando..." : "Confirmar Pago"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
