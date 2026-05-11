import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  ArrowLeft,
  Building2,
  Calendar as CalendarIcon,
  ChevronDown,
  CreditCard,
  Check,
  Search,
  Loader2,
  Receipt,
  ShoppingCart,
  Wallet,
  Info,
  DollarSign,
  PlusCircle,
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
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import { useGetSuppliersQuery } from "@/api/supplierApi";
import {
  useGetBuysPendingQuery,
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

export default function NewPayment() {
  const navigate = useNavigate();

  // Queries & Mutations
  const { data: suppliersData, isLoading: isLoadingSuppliers } =
    useGetSuppliersQuery();
  const { data: buysPendingData, isLoading: isLoadingBuys } =
    useGetBuysPendingQuery();
  const [registerPayment, { isLoading: isRegistering }] =
    useRegisterBuyPaymentMutation();

  // State
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [supplierSearch, setSupplierSearch] = useState("");
  const [isSupplierPopoverOpen, setIsSupplierPopoverOpen] = useState(false);

  const [paymentDate, setPaymentDate] = useState(new Date());
  const [paymentMethod, setPaymentMethod] = useState("");
  const [amount, setAmount] = useState(0);
  const [reference, setReference] = useState("");
  const [selectedPurchases, setSelectedPurchases] = useState([]);

  // Memoized Data
  const suppliers = suppliersData?.data?.suppliers || [];

  const filteredSuppliers = useMemo(() => {
    if (!supplierSearch) return suppliers;
    return suppliers.filter((s) =>
      (s.businessName || s.name || "")
        .toLowerCase()
        .includes(supplierSearch.toLowerCase())
    );
  }, [suppliers, supplierSearch]);

  const selectedSupplier = useMemo(
    () => suppliers.find((s) => s._id === selectedSupplierId),
    [suppliers, selectedSupplierId]
  );

  const pendingPurchases = useMemo(() => {
    if (!selectedSupplierId || !buysPendingData) return [];

    return (
      Array.isArray(buysPendingData)
        ? buysPendingData
        : buysPendingData.data || []
    )
      .filter((buy) => {
        const sId = buy.supplier?._id || buy.supplier;
        return sId === selectedSupplierId;
      })
      .map((buy) => {
        const paid = buy.payments?.reduce((acc, p) => acc + p.amount, 0) || 0;
        return {
          ...buy,
          balanceDue: (buy.total || 0) - paid,
        };
      });
  }, [selectedSupplierId, buysPendingData]);

  const totalPendingSelected = useMemo(() => {
    return pendingPurchases
      .filter((p) => selectedPurchases.includes(p._id))
      .reduce((sum, p) => sum + p.balanceDue, 0);
  }, [pendingPurchases, selectedPurchases]);

  // Handlers
  const togglePurchase = (id) => {
    setSelectedPurchases((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSuggestAmount = () => {
    setAmount(totalPendingSelected);
  };

  const handleSubmit = async () => {
    if (
      !selectedSupplierId ||
      !paymentMethod ||
      amount <= 0 ||
      selectedPurchases.length === 0
    ) {
      Swal.fire({
        title: "Faltan datos",
        text: "Por favor complete todos los campos requeridos y seleccione al menos una compra.",
        icon: "warning",
        confirmButtonColor: "#dca100",
        background: "#18181b",
        color: "#fff",
      });
      return;
    }

    try {
      let remainingAmount = amount;
      const paymentsToRegister = [];

      for (const buyId of selectedPurchases) {
        if (remainingAmount <= 0) break;
        const buy = pendingPurchases.find((p) => p._id === buyId);
        const amountToPay = Math.min(remainingAmount, buy.balanceDue);

        paymentsToRegister.push({
          id: buyId,
          payment: {
            amount: amountToPay,
            paymentMethod,
            reference,
            date: format(paymentDate, "yyyy-MM-dd"),
          },
        });
        remainingAmount -= amountToPay;
      }

      await Promise.all(
        paymentsToRegister.map((p) => registerPayment(p).unwrap())
      );

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Pago registrado con éxito",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });

      navigate("/compras?tab=payments");
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "Ocurrió un error al procesar el pago",
        icon: "error",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  if (isLoadingSuppliers || isLoadingBuys) return <DRLoading />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-zinc-400">
          <Button
            variant="ghost"
            size="sm"
            className="p-0 h-auto hover:bg-transparent text-zinc-400 hover:text-white"
            onClick={() => navigate("/compras?tab=payments")}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Volver
          </Button>
          <span>/</span>
          <span className="text-sm">Registrar Pago</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Registrar Pago
        </h1>
        <p className="text-zinc-400 flex items-center gap-2">
          <PlusCircle className="h-4 w-4" /> Saldar deudas acumuladas con
          proveedores.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Supplier Selection */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-100">
                <Building2 className="h-5 w-5 text-primary" /> Selección de
                Proveedor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Popover
                open={isSupplierPopoverOpen}
                onOpenChange={setIsSupplierPopoverOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-between bg-zinc-900 border-zinc-800 text-zinc-300 h-12"
                  >
                    {selectedSupplier ? (
                      <span className="font-medium">
                        {selectedSupplier.businessName || selectedSupplier.name}
                      </span>
                    ) : (
                      <span className="text-zinc-500">
                        Buscar proveedor por nombre...
                      </span>
                    )}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[400px] p-0 bg-zinc-950 border-zinc-800 shadow-2xl"
                  align="start"
                >
                  <div className="p-3 border-b border-zinc-800">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                      <Input
                        placeholder="Escriba el nombre del proveedor..."
                        className="pl-10 bg-zinc-900 border-zinc-800"
                        value={supplierSearch}
                        onChange={(e) => setSupplierSearch(e.target.value)}
                        autoFocus
                      />
                    </div>
                  </div>
                  <ScrollArea className="h-[250px]">
                    <div className="p-2">
                      {filteredSuppliers.length === 0 ? (
                        <p className="text-center py-10 text-zinc-500 text-sm">
                          No se encontraron resultados.
                        </p>
                      ) : (
                        filteredSuppliers.map((s) => (
                          <button
                            key={s._id}
                            className={cn(
                              "w-full text-left px-4 py-3 rounded-md text-sm transition-colors mb-1",
                              selectedSupplierId === s._id
                                ? "bg-primary/20 text-primary"
                                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                            )}
                            onClick={() => {
                              setSelectedSupplierId(s._id);
                              setSelectedPurchases([]);
                              setAmount(0);
                              setIsSupplierPopoverOpen(false);
                            }}
                          >
                            <div className="font-medium">
                              {s.businessName || s.name}
                            </div>
                            <div className="text-xs opacity-50 mt-0.5">
                              {s.cuit || "Sin CUIT"}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>

          {/* Pending Purchases Table */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-zinc-100">
                <Receipt className="h-5 w-5 text-emerald-500" /> Compras con
                Saldo Pendiente
              </CardTitle>
              {selectedPurchases.length > 0 && (
                <Badge
                  variant="outline"
                  className="border-emerald-500/50 text-emerald-400 bg-emerald-500/5"
                >
                  {selectedPurchases.length} seleccionadas
                </Badge>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {!selectedSupplierId ? (
                <div className="flex flex-col items-center justify-center p-20 text-center space-y-3 opacity-30">
                  <Info className="h-10 w-10 text-zinc-500" />
                  <p className="text-sm">
                    Seleccione un proveedor para visualizar su estado de cuenta.
                  </p>
                </div>
              ) : pendingPurchases.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-20 text-center space-y-3">
                  <Check className="h-10 w-10 text-emerald-500" />
                  <p className="text-sm text-zinc-400">
                    El proveedor no tiene deudas pendientes.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-zinc-800 hover:bg-transparent">
                        <TableHead className="w-[50px] pl-6"></TableHead>
                        <TableHead className="text-zinc-400">
                          Nº Comprobante
                        </TableHead>
                        <TableHead className="text-zinc-400">
                          Fecha emision
                        </TableHead>
                        <TableHead className="text-zinc-400 text-right">
                          Monto Total
                        </TableHead>
                        <TableHead className="text-zinc-400 text-right pr-6">
                          Saldo Deudor
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingPurchases.map((purchase) => (
                        <TableRow
                          key={purchase._id}
                          className={cn(
                            "border-zinc-800 transition-colors cursor-pointer",
                            selectedPurchases.includes(purchase._id)
                              ? "bg-primary/5 hover:bg-primary/10"
                              : "hover:bg-zinc-900/50"
                          )}
                          onClick={() => togglePurchase(purchase._id)}
                        >
                          <TableCell
                            className="pl-6"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Checkbox
                              checked={selectedPurchases.includes(purchase._id)}
                              onCheckedChange={() =>
                                togglePurchase(purchase._id)
                              }
                            />
                          </TableCell>
                          <TableCell className="font-mono text-zinc-300">
                            {purchase.code}
                          </TableCell>
                          <TableCell className="text-zinc-500">
                            {purchase.date
                              ? format(new Date(purchase.date), "dd/MM/yyyy")
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right text-zinc-400">
                            {formatPrice(purchase.total)}
                          </TableCell>
                          <TableCell className="text-right pr-6 font-bold text-red-500 font-mono">
                            {formatPrice(purchase.balanceDue)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
            {selectedPurchases.length > 0 && (
              <CardFooter className="bg-zinc-900/40 p-6 flex justify-between items-center border-t border-zinc-800">
                <div className="flex items-center gap-2 text-zinc-500 text-xs">
                  <Info className="h-4 w-4" />
                  <span>Se aplicará el pago a las facturas seleccionadas.</span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                    Deuda seleccionada
                  </p>
                  <p className="text-2xl font-bold text-zinc-100 font-mono">
                    {formatPrice(totalPendingSelected)}
                  </p>
                </div>
              </CardFooter>
            )}
          </Card>
        </div>

        {/* Payment Setup Sidebar */}
        <div className="space-y-6">
          <Card className="bg-zinc-950 border-zinc-800 sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-100">
                <CreditCard className="h-5 w-5 text-primary" /> Configuración
                del Pago
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Date */}
              <div className="space-y-2">
                <Label className="text-zinc-400">Fecha de Pago</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-zinc-900 border-zinc-800 h-11"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {paymentDate
                        ? format(paymentDate, "PPP", { locale: es })
                        : "Elegir fecha"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto p-0 bg-zinc-950 border-zinc-800"
                    align="end"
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

              {/* Method */}
              <div className="space-y-2">
                <Label className="text-zinc-400">Medio de Pago</Label>
                <Select onValueChange={setPaymentMethod} value={paymentMethod}>
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 h-11">
                    <SelectValue placeholder="Seleccione medio..." />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-200">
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

              {/* Amount */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-zinc-400">Monto del Pago</Label>
                  {totalPendingSelected > 0 &&
                    amount !== totalPendingSelected && (
                      <button
                        onClick={handleSuggestAmount}
                        className="text-[10px] text-primary hover:underline uppercase font-bold"
                      >
                        Sugerir Total
                      </button>
                    )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-3.5 text-zinc-500 font-mono">
                    $
                  </span>
                  <Input
                    type="number"
                    className="pl-8 bg-zinc-900 border-zinc-800 h-12 text-lg font-mono text-emerald-500"
                    placeholder="0.00"
                    value={amount || ""}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>

              {/* Reference */}
              <div className="space-y-2">
                <Label className="text-zinc-400 text-xs">
                  Referencia / Voucher (Opcional)
                </Label>
                <Input
                  className="bg-zinc-900 border-zinc-800"
                  placeholder="Ej: Transf. #99021"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </div>

              <Separator className="bg-zinc-800" />

              <div className="p-4 bg-zinc-900/50 rounded-lg space-y-1">
                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest text-center">
                  Confirmación de Depósito
                </p>
                <p className="text-3xl font-bold text-center text-zinc-100 font-mono">
                  {formatPrice(amount)}
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12 text-lg shadow-lg shadow-primary/20"
                disabled={
                  isRegistering ||
                  !selectedSupplierId ||
                  selectedPurchases.length === 0 ||
                  !paymentMethod ||
                  amount <= 0
                }
                onClick={handleSubmit}
              >
                {isRegistering ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Wallet className="mr-2 h-5 w-5" />
                )}
                REGISTRAR PAGO
              </Button>
              <Button
                variant="ghost"
                asChild
                className="w-full text-zinc-500 hover:text-white"
              >
                <Link to="/compras?tab=payments">Descartar</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
