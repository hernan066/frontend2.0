import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  ArrowLeft,
  Building2,
  Calendar as CalendarIcon,
  CreditCard,
  Check,
  Loader2,
  Receipt,
  ShoppingCart,
  Wallet,
  Info,
  DollarSign,
  AlertCircle,
  Phone,
  Mail,
  FileText,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";

import {
  useGetBuyByIdQuery,
  useRegisterBuyPaymentMutation,
} from "@/api/buyApi";
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";
import { DRLoading } from "@/components/DRLoading";

const PAYMENT_METHODS = [
  { value: "CASH", label: "Efectivo", color: "text-emerald-500" },
  { value: "TRANSFER", label: "Transferencia", color: "text-blue-500" },
  { value: "CHECK", label: "Cheque", color: "text-purple-500" },
  {
    value: "CREDIT_CARD",
    label: "Tarjeta de Crédito",
    color: "text-orange-500",
  },
  { value: "DEBIT_CARD", label: "Tarjeta de Débito", color: "text-cyan-500" },
];

export default function PaymentByBuyId() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Queries & Mutations
  const {
    data: buyData,
    isLoading: isLoadingBuy,
    error: buyError,
  } = useGetBuyByIdQuery(id);
  const [registerPayment, { isLoading: isRegistering }] =
    useRegisterBuyPaymentMutation();

  // State
  const [paymentDate, setPaymentDate] = useState(new Date());
  const [paymentMethod, setPaymentMethod] = useState("");
  const [amount, setAmount] = useState(0);
  const [reference, setReference] = useState("");

  const buy = buyData;

  // Memoized Calculations
  const paidAmount = useMemo(() => {
    return buy?.payments?.reduce((acc, p) => acc + p.amount, 0) || 0;
  }, [buy]);

  const balanceDue = useMemo(() => {
    if (!buy) return 0;
    return (buy.total || 0) - paidAmount;
  }, [buy, paidAmount]);

  // Initial suggested amount
  useEffect(() => {
    if (buy && amount === 0) {
      setAmount(balanceDue > 0 ? balanceDue : 0);
    }
  }, [buy, balanceDue, amount]);

  const handleSubmit = async () => {
    if (!paymentMethod || amount <= 0) {
      Swal.fire({
        title: "Datos incompletos",
        text: "Por favor elija un método de pago e ingrese un monto válido.",
        icon: "warning",
        confirmButtonColor: "#dca100",
        background: "#18181b",
        color: "#fff",
      });
      return;
    }

    if (amount > balanceDue + 0.01) {
      const confirm = await Swal.fire({
        title: "¿Monto superior al saldo?",
        text: `El monto ingresado (${formatPrice(
          amount
        )}) es superior al saldo pendiente (${formatPrice(
          balanceDue
        )}). ¿Desea continuar?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, registrar",
        cancelButtonText: "No, corregir",
        confirmButtonColor: "#f59e0b",
        cancelButtonColor: "#3f3f46",
        background: "#18181b",
        color: "#fff",
      });
      if (!confirm.isConfirmed) return;
    }

    try {
      await registerPayment({
        id,
        payment: {
          amount,
          paymentMethod,
          reference,
          date: format(paymentDate, "yyyy-MM-dd"),
        },
      }).unwrap();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Pago individual registrado",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });

      navigate(`/compras/detalle/${id}`);
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err?.data?.msg || "No se pudo registrar el pago",
        icon: "error",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  if (isLoadingBuy) return <DRLoading />;

  if (buyError || !buy) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h2 className="text-xl font-bold text-white">Compra no encontrada</h2>
        <p className="text-zinc-500">
          La compra solicitada no existe o no se pudo cargar.
        </p>
        <Button asChild variant="outline" className="border-zinc-800">
          <Link to="/compras">Volver al listado</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="text-zinc-400 hover:text-white -ml-2"
          >
            <Link to={`/compras/detalle/${id}`}>
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Registrar Pago:{" "}
            <span className="text-primary font-mono text-2xl">{buy.code}</span>
          </h1>
        </div>
        <p className="text-zinc-400 flex items-center gap-2">
          <Wallet className="h-4 w-4" /> Pago individual para saldar comprobante
          específico.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-6 md:grid-cols-2 text-zinc-300">
            {/* Supplier Card */}
            <Card className="bg-zinc-950 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                  <Building2 className="h-4 w-4" /> Proveedor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xl font-bold text-zinc-100">
                    {buy.supplier?.businessName || buy.supplier?.name}
                  </p>
                  <p className="text-xs text-zinc-500 font-mono mt-1">
                    CUIT: {buy.supplier?.cuit || "N/A"}
                  </p>
                </div>
                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-sm text-zinc-400">
                    <Mail className="h-3.5 w-3.5" />
                    <span>
                      {buy.supplier?.email || "Sin correo registrado"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-zinc-400">
                    <Phone className="h-3.5 w-3.5" />
                    <span>{buy.supplier?.phone || "Sin teléfono"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Buy Highlights */}
            <Card className="bg-zinc-950 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Comprobante
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-zinc-500">Monto Total</span>
                  <span className="text-lg font-bold text-zinc-300 font-mono">
                    {formatPrice(buy.total)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-zinc-500">Fecha emision</span>
                  <span className="text-zinc-300">
                    {buy.date ? format(new Date(buy.date), "dd/MM/yyyy") : "-"}
                  </span>
                </div>
                <Separator className="bg-zinc-800" />
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-bold text-zinc-400">
                    SALDO PENDIENTE
                  </span>
                  <span className="text-2xl font-black text-red-500 font-mono">
                    {formatPrice(balanceDue)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Setup Form */}
          <Card className="bg-zinc-950 border-zinc-800 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-100">
                <CreditCard className="h-5 w-5 text-primary" /> Detalles del
                Pago Actual
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 pt-4">
              <div className="grid gap-8 md:grid-cols-2">
                {/* Date Selector */}
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-xs font-bold uppercase">
                    Fecha de Pago
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal bg-zinc-900 border-zinc-800 h-12"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                        {paymentDate
                          ? format(paymentDate, "PPP", { locale: es })
                          : "Elegir fecha"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto p-0 bg-zinc-950 border-zinc-800"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={paymentDate}
                        onSelect={setPaymentDate}
                        initialFocus
                        locale={es}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Method Selector */}
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-xs font-bold uppercase">
                    Medio de Pago
                  </Label>
                  <Select
                    onValueChange={setPaymentMethod}
                    value={paymentMethod}
                  >
                    <SelectTrigger className="bg-zinc-900 border-zinc-800 h-12">
                      <SelectValue placeholder="Seleccione medio..." />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 border-zinc-800">
                      {PAYMENT_METHODS.map((method) => (
                        <SelectItem key={method.value} value={method.value}>
                          <span className={cn("font-medium", method.color)}>
                            {method.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Amount Input */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-zinc-400 text-xs font-bold uppercase">
                      Monto a abonar
                    </Label>
                    <button
                      className="text-[10px] text-primary hover:underline uppercase font-bold"
                      onClick={() => setAmount(balanceDue)}
                    >
                      Saldar Total
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-zinc-500 font-mono text-lg">
                      $
                    </span>
                    <Input
                      type="number"
                      className="pl-10 bg-zinc-900 border-zinc-800 h-14 text-2xl font-black font-mono text-emerald-500 focus:ring-emerald-500/20"
                      placeholder="0.00"
                      value={amount || ""}
                      onChange={(e) =>
                        setAmount(parseFloat(e.target.value) || 0)
                      }
                    />
                  </div>
                </div>

                {/* Reference Input */}
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-xs font-bold uppercase">
                    Referencia / Observaciones
                  </Label>
                  <Input
                    className="bg-zinc-900 border-zinc-800 h-14"
                    placeholder="Nº de recibo, transferencia o cheque..."
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-zinc-900/40 p-6 flex items-center gap-3 border-t border-zinc-800 mt-4 rounded-b-lg">
              <Info className="h-5 w-5 text-blue-500 shrink-0" />
              <p className="text-sm text-zinc-400 italic">
                El registro de este pago actualizará automáticamente el saldo
                pendiente de la compra{" "}
                <span className="text-zinc-200 font-bold">{buy.code}</span>.
              </p>
            </CardFooter>
          </Card>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-6">
          <Card className="bg-zinc-950 border-zinc-800 sticky top-6 shadow-2xl shadow-blue-900/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-blue-500" /> Resumen del
                Pago
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-4">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Subtotal Compra</span>
                  <span className="text-zinc-200 font-mono">
                    {formatPrice(buy.total)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Pagos acumulados</span>
                  <span className="text-emerald-500 font-mono">
                    -{formatPrice(paidAmount)}
                  </span>
                </div>
                <Separator className="bg-zinc-800" />
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500 font-bold italic">
                    Saldo previo
                  </span>
                  <span className="text-red-500 font-mono font-bold">
                    {formatPrice(balanceDue)}
                  </span>
                </div>
              </div>

              <div className="bg-primary/10 border border-primary/20 p-4 rounded-xl space-y-1">
                <p className="text-[10px] text-primary uppercase font-bold tracking-widest text-center">
                  Monto a procesar
                </p>
                <p className="text-3xl font-black text-center text-white font-mono">
                  {formatPrice(amount)}
                </p>
              </div>

              <Separator className="bg-zinc-800" />

              <div className="flex justify-between items-baseline text-xs text-zinc-500">
                <span>Saldo resultante</span>
                <span
                  className={cn(
                    "font-mono font-bold",
                    balanceDue - amount <= 0.01
                      ? "text-emerald-500"
                      : "text-zinc-300"
                  )}
                >
                  {formatPrice(Math.max(0, balanceDue - amount))}
                </span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 py-6">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 text-lg shadow-xl shadow-primary/20 group"
                disabled={isRegistering || !paymentMethod || amount <= 0}
                onClick={handleSubmit}
              >
                {isRegistering ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Check className="mr-2 h-5 w-5 group-hover:scale-125 transition-transform" />
                )}
                CONFIRMAR PAGO
              </Button>
              <Button
                variant="ghost"
                asChild
                className="w-full text-zinc-500 hover:text-white"
              >
                <Link to={`/compras/detalle/${id}`}>Cancelar registro</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
