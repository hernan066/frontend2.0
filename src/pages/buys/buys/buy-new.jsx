import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Calendar as CalendarIcon,
  Search,
  Check,
  Building2,
  Package,
  FileText,
  DollarSign,
  ShoppingCart,
  ChevronDown,
  Loader2,
  Info,
  CreditCard,
  Wallet,
  ShoppingBag,
  PlusCircle,
  X,
  Save,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
  CardDescription,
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
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import {
  useCreateBuyMutation,
  useRegisterBuyPaymentMutation,
} from "@/api/buyApi";
import { useGetSuppliersQuery } from "@/api/supplierApi";
import { useGetProductsQuery } from "@/api/productApi";
import {
  useGetPurchaseOrderByIdQuery,
  useCancelPurchaseOrderMutation,
} from "@/api/purchaseOrderApi";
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

export default function NewBuy() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromOrderId = searchParams.get("fromOrder");

  // Queries & Mutations
  const { data: suppliersData, isLoading: isLoadingSuppliers } =
    useGetSuppliersQuery();
  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery({ includeCost: true });
  const { data: orderData, isLoading: isLoadingOrder } =
    useGetPurchaseOrderByIdQuery(fromOrderId, { skip: !fromOrderId });

  const [createBuy, { isLoading: isCreating }] = useCreateBuyMutation();
  const [registerBuyPayment] = useRegisterBuyPaymentMutation();
  const [cancelOrder] = useCancelPurchaseOrderMutation();

  // State
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [supplierSearch, setSupplierSearch] = useState("");
  const [isSupplierPopoverOpen, setIsSupplierPopoverOpen] = useState(false);

  const [purchaseDate, setPurchaseDate] = useState(new Date());
  const [items, setItems] = useState([
    { id: Date.now().toString(), product: null, quantity: 1, unitCost: 0 },
  ]);

  const [registerPayment, setRegisterPayment] = useState(false);
  const [payments, setPayments] = useState([
    { id: Date.now().toString(), method: "", amount: 0, reference: "" },
  ]);

  const suppliers = suppliersData?.data?.suppliers || [];
  const products = productsData?.products || [];

  // Prepopulate from Order if exists
  useEffect(() => {
    if (fromOrderId && orderData?.data && products.length > 0) {
      const order = orderData.data;
      setSelectedSupplierId(order.supplier?._id || order.supplier);

      const mappedItems = order.items.map((orderItem) => {
        const matchedProduct = products.find(
          (p) => p._id === (orderItem.product?._id || orderItem.product)
        );
        return {
          id: Math.random().toString(36).substr(2, 9),
          product: matchedProduct || orderItem.product,
          quantity: orderItem.quantityOrdered,
          unitCost: orderItem.estimatedUnitCost,
        };
      });
      setItems(mappedItems);
    }
  }, [fromOrderId, orderData, products]);

  // Derived state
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

  const totalBuy = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
  }, [items]);

  const totalPayments = useMemo(() => {
    return payments.reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  // Handlers
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: Date.now().toString() + Math.random(),
        product: null,
        quantity: 1,
        unitCost: 0,
      },
    ]);
  };

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id, field, value) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newItem = { ...item, [field]: value };
          if (field === "product" && value) {
            newItem.unitCost = value.cost || 0;
          }
          return newItem;
        }
        return item;
      })
    );
  };

  const addPayment = () => {
    if (payments.length < 4) {
      setPayments((prev) => [
        ...prev,
        { id: Date.now().toString(), method: "", amount: 0, reference: "" },
      ]);
    }
  };

  const removePayment = (id) => {
    if (payments.length > 1) {
      setPayments(payments.filter((p) => p.id !== id));
    }
  };

  const updatePayment = (id, field, value) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const handleSubmit = async () => {
    if (!selectedSupplierId || items.some((i) => !i.product)) {
      Swal.fire({
        title: "Datos incompletos",
        text: "Por favor seleccione un proveedor y agregue productos con cantidad y costo.",
        icon: "warning",
        confirmButtonColor: "#dca100",
        background: "#18181b",
        color: "#fff",
      });
      return;
    }

    if (registerPayment) {
      if (payments.some((p) => !p.method || p.amount <= 0)) {
        Swal.fire({
          title: "Datos de pago",
          text: "Complete todos los campos de pago o desactive el registro de pago.",
          icon: "warning",
          background: "#18181b",
          color: "#fff",
        });
        return;
      }
      if (totalPayments > totalBuy + 0.1) {
        Swal.fire({
          title: "Error en montos",
          text: "El total de los pagos no puede superar el total de la compra.",
          icon: "error",
          background: "#18181b",
          color: "#fff",
        });
        return;
      }
    }

    try {
      const payload = {
        purchaseOrder: fromOrderId || null,
        supplier: selectedSupplierId,
        date: format(purchaseDate, "yyyy-MM-dd"),
        amount: totalBuy,
        items: items
          .filter((i) => i.product)
          .map((i) => ({
            product: i.product._id,
            nameSnapshot: i.product.name,
            quantity: i.quantity,
            unitCost: i.unitCost,
          })),
      };

      const result = await createBuy(payload).unwrap();

      if (registerPayment) {
        for (const p of payments) {
          await registerBuyPayment({
            id: result._id,
            payment: {
              amount: p.amount,
              paymentMethod: p.method,
              reference: p.reference,
              date: format(purchaseDate, "yyyy-MM-dd"),
            },
          }).unwrap();
        }
      }

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Compra registrada con éxito",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });

      navigate("/compras");
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error.data?.message || "Ocurrió un error al registrar la compra",
        icon: "error",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  const handleCancelOrder = async () => {
    const result = await Swal.fire({
      title: "¿Cancelar esta orden?",
      text: "La orden se marcará como cancelada y no podrá convertirse en compra.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar orden",
      cancelButtonText: "Volver",
      confirmButtonColor: "#ef4444",
      background: "#18181b",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        await cancelOrder(fromOrderId).unwrap();
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "info",
          title: "Orden cancelada",
          showConfirmButton: false,
          timer: 3000,
          background: "#18181b",
          color: "#fff",
        });
        navigate("/compras");
      } catch (e) {
        Swal.fire("Error", "No se pudo cancelar la orden", "error");
      }
    }
  };

  if (isLoadingSuppliers || isLoadingProducts || isLoadingOrder)
    return <DRLoading />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Header */}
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
          <span className="text-sm">Nueva CompraDirecta</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          {fromOrderId ? "Convertir Orden en Compra" : "Registrar Nueva Compra"}
        </h1>
        <p className="text-zinc-400 flex items-center gap-2">
          {fromOrderId ? (
            <>
              <Check className="h-4 w-4 text-primary" /> Procesando orden de
              compra convertida.
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4 text-primary" /> Registro directo
              de facturas y recepciones.
            </>
          )}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Supplier & Date */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-zinc-100">
                <Building2 className="h-5 w-5 text-primary" /> Información
                General
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-zinc-400">Proveedor</Label>
                <Popover
                  open={isSupplierPopoverOpen}
                  onOpenChange={setIsSupplierPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      disabled={!!fromOrderId}
                      className="w-full justify-between bg-zinc-900 border-zinc-800 text-zinc-300 h-11"
                    >
                      {selectedSupplier ? (
                        <span className="truncate">
                          {selectedSupplier.businessName ||
                            selectedSupplier.name}
                        </span>
                      ) : (
                        "Seleccionar..."
                      )}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[300px] p-0 bg-zinc-950 border-zinc-800 shadow-2xl"
                    align="start"
                  >
                    <div className="p-2 border-b border-zinc-800">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
                        <Input
                          placeholder="Buscar por nombre..."
                          className="pl-9 bg-zinc-900 border-zinc-800"
                          value={supplierSearch}
                          onChange={(e) => setSupplierSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <ScrollArea className="h-[250px]">
                      <div className="p-1">
                        {filteredSuppliers.map((s) => (
                          <button
                            key={s._id}
                            className={cn(
                              "w-full text-left px-3 py-2 rounded-md text-sm transition-colors mb-1",
                              selectedSupplierId === s._id
                                ? "bg-primary/20 text-primary"
                                : "text-zinc-400 hover:bg-zinc-800"
                            )}
                            onClick={() => {
                              setSelectedSupplierId(s._id);
                              setSupplierSearch("");
                              setIsSupplierPopoverOpen(false);
                            }}
                          >
                            {s.businessName || s.name}
                          </button>
                        ))}
                      </div>
                    </ScrollArea>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-400">Fecha de Compra</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-zinc-900 border-zinc-800 h-11"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {purchaseDate
                        ? format(purchaseDate, "PPP", { locale: es })
                        : "Elegir fecha"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto p-0 bg-zinc-950 border-zinc-800"
                    align="start"
                  >
                    <Calendar
                      mode="single"
                      selected={purchaseDate}
                      onSelect={setPurchaseDate}
                      initialFocus
                      locale={es}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </CardContent>
          </Card>

          {/* Items Table */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-500" /> Detallado de
                Ítems
              </CardTitle>
              {!fromOrderId && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addItem}
                  className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 h-8"
                >
                  <Plus className="h-4 w-4 mr-1" /> Nuevo ítem
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800">
                    <TableHead className="pl-6 w-[400px] text-zinc-400">
                      Producto / Descripción
                    </TableHead>
                    <TableHead className="text-center text-zinc-400">
                      Cantidad
                    </TableHead>
                    <TableHead className="text-center text-zinc-400">
                      Costo Unit.
                    </TableHead>
                    <TableHead className="text-right pr-6 text-zinc-400">
                      Subtotal
                    </TableHead>
                    {!fromOrderId && (
                      <TableHead className="w-[50px]"></TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow
                      key={item.id}
                      className="border-zinc-800 hover:bg-zinc-900/40"
                    >
                      <TableCell className="pl-6">
                        <ProductSelector
                          products={products}
                          value={item.product}
                          disabled={!!fromOrderId}
                          onChange={(p) => updateItem(item.id, "product", p)}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          disabled={!!fromOrderId}
                          className="bg-zinc-900 border-zinc-800 text-center h-9"
                          value={item.quantity || ""}
                          onChange={(e) =>
                            updateItem(
                              item.id,
                              "quantity",
                              parseInt(e.target.value) || 0
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-zinc-500 text-xs">
                            $
                          </span>
                          <Input
                            type="number"
                            disabled={!!fromOrderId}
                            className="pl-6 bg-zinc-900 border-zinc-800 text-right h-9"
                            value={item.unitCost || ""}
                            onChange={(e) =>
                              updateItem(
                                item.id,
                                "unitCost",
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6 font-mono font-medium text-zinc-200">
                        {formatPrice(item.quantity * item.unitCost)}
                      </TableCell>
                      {!fromOrderId && (
                        <TableCell className="pr-4 text-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.id)}
                            className="text-zinc-600 hover:text-red-400 h-8 w-8"
                            disabled={items.length === 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="bg-zinc-900/30 p-6 flex justify-end border-t border-zinc-800">
              <div className="text-right space-y-1">
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                  Total Compra
                </p>
                <p className="text-3xl font-black text-white font-mono">
                  {formatPrice(totalBuy)}
                </p>
              </div>
            </CardFooter>
          </Card>

          {/* Payments Section */}
          <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-emerald-900" />
            <CardHeader className="pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-zinc-100 font-bold">
                  <CreditCard className="h-5 w-5 text-emerald-500" /> Registro
                  de Pago
                </CardTitle>
                <CardDescription className="text-zinc-500">
                  ¿Desea asentar el movimiento de dinero ahora?
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Label
                  htmlFor="reg-payment"
                  className="text-zinc-400 cursor-pointer"
                >
                  Registrar pago junto con la compra
                </Label>
                <Checkbox
                  id="reg-payment"
                  checked={registerPayment}
                  onCheckedChange={(checked) => {
                    setRegisterPayment(checked);
                    if (checked)
                      setPayments([
                        {
                          id: Date.now().toString(),
                          method: "",
                          amount: totalBuy,
                          reference: "",
                        },
                      ]);
                  }}
                />
              </div>
            </CardHeader>
            {registerPayment && (
              <CardContent className="space-y-6 pt-0">
                <div className="flex justify-between items-center mb-2">
                  <Label className="text-xs uppercase font-bold text-zinc-500">
                    Métodos de Pago Utilizados
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={addPayment}
                    disabled={payments.length >= 4}
                    className="h-7 text-xs text-primary font-bold"
                  >
                    <Plus className="h-3 w-3 mr-1" /> AÑADIR OTRO MÉTODO
                  </Button>
                </div>
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-zinc-900/20 p-4 rounded-xl border border-zinc-800/50"
                  >
                    <div className="space-y-2">
                      <Label className="text-[10px] text-zinc-500 uppercase">
                        Medio
                      </Label>
                      <Select
                        onValueChange={(val) =>
                          updatePayment(p.id, "method", val)
                        }
                        value={p.method}
                      >
                        <SelectTrigger className="bg-zinc-900 border-zinc-800">
                          <SelectValue placeholder="Elegir..." />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-950 border-zinc-800">
                          {PAYMENT_METHODS.map((m) => (
                            <SelectItem key={m.value} value={m.value}>
                              <span
                                className={cn(
                                  "font-medium",
                                  m.color.replace("text-", "text-")
                                )}
                              >
                                {m.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-zinc-500 uppercase">
                        Monto
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-zinc-500 text-xs">
                          $
                        </span>
                        <Input
                          type="number"
                          className="pl-7 bg-zinc-900 border-zinc-800 h-10 font-mono text-emerald-500"
                          value={p.amount || ""}
                          onChange={(e) =>
                            updatePayment(
                              p.id,
                              "amount",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] text-zinc-500 uppercase">
                        Ref / Comprobante
                      </Label>
                      <Input
                        className="bg-zinc-900 border-zinc-800 h-10"
                        placeholder="Ej: Transf #123"
                        value={p.reference}
                        onChange={(e) =>
                          updatePayment(p.id, "reference", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removePayment(p.id)}
                        disabled={payments.length === 1}
                        className="text-zinc-600 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card className="bg-zinc-950 border-zinc-800 sticky top-6 shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" /> Resumen
                Operativo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Proveedor</span>
                  <span className="text-zinc-200 font-medium truncate ml-4">
                    {selectedSupplier?.businessName ||
                      selectedSupplier?.name ||
                      "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Productos</span>
                  <span className="text-zinc-200 font-medium font-mono">
                    {items.filter((i) => i.product).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Fecha Carga</span>
                  <span className="text-zinc-200 font-medium italic">
                    {format(purchaseDate, "dd/MM/yyyy")}
                  </span>
                </div>
              </div>

              <Separator className="bg-zinc-800" />

              <div className="space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-black uppercase text-zinc-500 tracking-wider">
                    Monto Facturado
                  </span>
                  <span className="text-2xl font-black text-white font-mono">
                    {formatPrice(totalBuy)}
                  </span>
                </div>

                {registerPayment && (
                  <>
                    <div className="flex justify-between items-baseline pt-1">
                      <span className="text-[10px] font-black uppercase text-emerald-500 tracking-wider">
                        Pago Registrado
                      </span>
                      <span className="text-lg font-bold text-emerald-500 font-mono">
                        -{formatPrice(totalPayments)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline bg-zinc-900/40 p-3 rounded-lg border border-zinc-800/50 mt-2">
                      <span className="text-[10px] font-black uppercase text-zinc-400">
                        Saldo Pendiente
                      </span>
                      <span
                        className={cn(
                          "text-xl font-black font-mono",
                          totalBuy - totalPayments > 0.01
                            ? "text-amber-500"
                            : "text-emerald-500"
                        )}
                      >
                        {formatPrice(Math.max(0, totalBuy - totalPayments))}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 py-6">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 text-lg shadow-xl shadow-primary/20"
                disabled={isCreating}
                onClick={handleSubmit}
              >
                {isCreating ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Save className="w-5 h-5 mr-2" />
                )}
                CONFIRMAR COMPRA
              </Button>

              {fromOrderId && (
                <Button
                  variant="ghost"
                  className="w-full text-red-500 hover:bg-red-500/10 hover:text-red-400 h-10 text-xs font-bold"
                  onClick={handleCancelOrder}
                >
                  ELIMINAR ORDEN ASOCIADA
                </Button>
              )}

              <Separator className="bg-zinc-800 my-1" />
              <Button
                variant="ghost"
                asChild
                className="w-full text-zinc-500 hover:text-white"
              >
                <Link to="/compras">Cancelar Carga</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Reuse ProductSelector for consistency
function ProductSelector({ products, value, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          disabled={disabled}
          className={cn(
            "w-full flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm transition-colors text-left h-10",
            !value ? "text-zinc-500" : "text-zinc-200",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <span className="truncate">
            {value ? value.name : "Buscar producto..."}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[380px] p-0 bg-zinc-950 border-zinc-800 shadow-2xl"
        align="start"
      >
        <div className="p-3 border-b border-zinc-800">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Escriba nombre o SKU..."
              className="pl-10 bg-zinc-900 border-zinc-800 h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>
        <ScrollArea className="h-[300px]">
          <div className="p-2">
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-sm text-zinc-500">
                Sin coincidencias.
              </div>
            ) : (
              filtered.map((p) => (
                <button
                  key={p._id}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-md transition-colors mb-1 group",
                    value?._id === p._id
                      ? "bg-primary/20 text-primary font-bold"
                      : "hover:bg-zinc-900"
                  )}
                  onClick={() => {
                    onChange(p);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <div className="flex flex-col">
                    <span
                      className={cn(
                        "text-sm",
                        value?._id === p._id
                          ? "text-primary"
                          : "text-zinc-200 group-hover:text-white"
                      )}
                    >
                      {p.name}
                    </span>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[10px] text-zinc-600 uppercase font-mono">
                        SKU: {p.sku || "---"}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-500 font-mono italic">
                        {formatPrice(p.cost || 0)}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
