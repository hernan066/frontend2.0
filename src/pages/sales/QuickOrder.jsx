import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  User,
  Truck,
  Building,
  CreditCard,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  DollarSign,
  UserPlus,
  ArrowRight,
  Package,
} from "lucide-react";
import Swal from "sweetalert2";

import {
  useCreateOrderMutation,
  useApproveOrderMutation,
  useRegisterPaymentMutation,
  useAssignOrderDeliveryMutation,
  useDeleteOrderMutation,
  useProcessQuickSaleMutation,
} from "@/api/salesApi";
import { useGetProductsQuery } from "@/api/productApi";
import { useGetCategoriesQuery } from "@/api/categoryApi";
import { useGetBusinessEntitiesQuery } from "@/api/businessEntityApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { formatPrice } from "@/utils/formaPrice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DRLoading } from "@/components/DRLoading";
import { cn } from "@/lib/utils";

export default function QuickOrder() {
  const navigate = useNavigate();

  // Queries & Mutations
  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery({ includeCost: true });
  const { data: categoriesData, isLoading: isLoadingCategories } =
    useGetCategoriesQuery();
  const { data: businessesData, isLoading: isLoadingBusinesses } =
    useGetBusinessEntitiesQuery({ limit: 100 });
  const { data: trucksData, isLoading: isLoadingTrucks } =
    useGetDeliveryTrucksQuery();

  const [createOrder, { isLoading: isCreating }] = useCreateOrderMutation();
  const [approveOrder, { isLoading: isApproving }] = useApproveOrderMutation();
  const [registerPayment, { isLoading: isPaying }] =
    useRegisterPaymentMutation();
  const [assignOrderDelivery, { isLoading: isAssigning }] =
    useAssignOrderDeliveryMutation();
  const [deleteOrder] = useDeleteOrderMutation();
  const [processQuickSale, { isLoading: isProcessing }] =
    useProcessQuickSaleMutation();

  // State
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [stockFilter, setStockFilter] = useState("onlyStock"); // onlyStock, all
  const [isFinalConsumer, setIsFinalConsumer] = useState(true);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [orderType, setOrderType] = useState("LOCAL");
  const [selectedTruckId, setSelectedTruckId] = useState("");
  const [isBusinessPopoverOpen, setIsBusinessPopoverOpen] = useState(false);
  const [businessSearch, setBusinessSearch] = useState("");

  const [paymentMode, setPaymentMode] = useState("PE"); // PE = Pending, PA = Paid, PR = Partial
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("CASH");

  // Derived Data
  const products = useMemo(() => {
    return (productsData?.products || []).map((p) => ({
      ...p,
      _id: p._id?.$oid || p._id,
    }));
  }, [productsData]);
  const categories = categoriesData?.categories || [];
  const businesses = businessesData?.entities || [];
  const trucks = trucksData?.data?.deliveryTrucks || [];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchTerm.toLowerCase());

    const pCatId = p.category?._id || p.category;
    // Handle both string IDs and OID objects
    const productCategoryId =
      typeof pCatId === "object" ? pCatId?.$oid || pCatId?._id : pCatId;

    const matchesCategory =
      selectedCategoryId === "all" ||
      String(productCategoryId) === String(selectedCategoryId);

    const matchesStock =
      stockFilter === "all" || (p.stockActual || p.stockAvailable || 0) > 0;

    return matchesSearch && matchesCategory && matchesStock;
  });

  const filteredBusinesses = businesses.filter(
    (b) =>
      b.legalName?.toLowerCase().includes(businessSearch.toLowerCase()) ||
      b.alias?.toLowerCase().includes(businessSearch.toLowerCase()),
  );

  const selectedBusiness = businesses.find((b) => b._id === selectedBusinessId);

  const subtotal = cart.reduce(
    (acc, item) =>
      acc + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );

  useEffect(() => {
    if (paymentMode === "PA") {
      setPaymentAmount(subtotal);
    } else if (paymentMode === "PE") {
      setPaymentAmount(0);
    }
  }, [paymentMode, subtotal]);

  // Forzar Pago Total para Consumidor Final
  useEffect(() => {
    if (isFinalConsumer && paymentMode !== "PA") {
      setPaymentMode("PA");
    }
  }, [isFinalConsumer, paymentMode]);

  // Handlers
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: 1,
          unitPrice: product.price || 0,
          cost: product.cost || 0,
        },
      ];
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.product._id === productId) {
          const newQty = Math.max(0.01, Number(item.quantity) + delta);
          return { ...item, quantity: Number(newQty.toFixed(2)) };
        }
        return item;
      }),
    );
  };

  const setQuantity = (productId, value) => {
    // Normalizar coma a punto para el pad numérico
    const cleanValue = value.replace(",", ".");

    // Validar que sea un formato numérico válido (vacío, número, o número terminando en punto)
    if (cleanValue !== "" && !/^\d*\.?\d*$/.test(cleanValue)) return;

    setCart((prev) =>
      prev.map((item) => {
        if (item.product._id === productId) {
          return { ...item, quantity: cleanValue };
        }
        return item;
      }),
    );
  };

  const setUnitPrice = (productId, value) => {
    const cleanValue = value.replace(",", ".");
    if (cleanValue !== "" && !/^\d*\.?\d*$/.test(cleanValue)) return;

    setCart((prev) =>
      prev.map((item) => {
        if (item.product._id === productId) {
          return { ...item, unitPrice: cleanValue };
        }
        return item;
      }),
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const handleFinish = async () => {
    if (cart.length === 0) {
      Swal.fire({
        title: "Carrito vacío",
        icon: "warning",
        background: "#0a0a0a",
        color: "#fff",
      });
      return;
    }

    if (!isFinalConsumer && !selectedBusinessId) {
      Swal.fire({
        title: "Seleccione un cliente",
        icon: "warning",
        background: "#0a0a0a",
        color: "#fff",
      });
      return;
    }

    if (isFinalConsumer && Number(paymentAmount) < subtotal) {
      Swal.fire({
        title: "Pago insuficiente",
        text: "Para Consumidor Final el pago debe ser total.",
        icon: "warning",
        background: "#0a0a0a",
        color: "#fff",
      });
      return;
    }

    // Validations
    for (const item of cart) {
      // 1. Stock Validation
      const productData = products.find((p) => p._id === item.product._id);

      // Use the same stock derivation as the UI (Badge)
      const stockAvailable =
        productData?.stockAvailable ?? productData?.stockActual ?? 0;

      if (Number(item.quantity) > stockAvailable) {
        Swal.fire({
          title: `Stock insuficiente: ${item.product.name}`,
          text: `Disponible: ${stockAvailable} ${item.product.unit || ""}`,
          icon: "error",
          background: "#0a0a0a",
          color: "#fff",
        });
        return;
      }

      // 2. Price Safety Validations
      const cost = Number(item.cost || 0);
      const price = Number(item.unitPrice || 0);

      if (price <= 0) {
        Swal.fire({
          title: `Precio inválido: ${item.product.name}`,
          text: "El precio debe ser mayor a 0",
          icon: "warning",
          background: "#0a0a0a",
          color: "#fff",
        });
        return;
      }

      // Confirm if selling below cost
      // 2. Cost Floor Validation (Cannot sell below cost)
      if (price < cost) {
        Swal.fire({
          title: "Precio Bajo Costo",
          text: `El precio de venta (${formatPrice(
            price,
          )}) no puede ser inferior al costo del producto (${formatPrice(
            cost,
          )}).`,
          icon: "error",
          background: "#0a0a0a",
          color: "#fff",
        });
        return;
      }

      // 3. Price Ceiling Validation (Max 20% above list price)
      const basePrice = productData?.price || 0;
      const maxAllowedPrice = basePrice * 1.2;

      if (basePrice > 0 && price > maxAllowedPrice) {
        Swal.fire({
          title: "Precio Excede Límite",
          text: `El precio de ${item.product.name} (${formatPrice(
            price,
          )}) supera el máximo permitido del 20% sobre el precio de lista (${formatPrice(
            basePrice,
          )}). Máximo: ${formatPrice(maxAllowedPrice)}`,
          icon: "error",
          background: "#0a0a0a",
          color: "#fff",
        });
        return;
      }
    }

    try {
      // Create Centralized Payload
      const quickSalePayload = {
        orderData: {
          business: isFinalConsumer ? null : selectedBusinessId,
          orderType,
          orderGenerationType: "DASHBOARD",
          items: cart.map((item) => ({
            product: item.product._id,
            quantity: Number(item.quantity),
            unitPrice: item.unitPrice,
          })),
        },
        paymentData:
          paymentAmount > 0
            ? {
                amount: Number(paymentAmount),
                method: paymentMethod,
                flowType: "ORDER_PAYMENT",
              }
            : null,
        deliveryData:
          orderType === "DELIVERY" && selectedTruckId
            ? { deliveryTruckId: selectedTruckId }
            : null,
      };

      const result = await processQuickSale(quickSalePayload).unwrap();

      Swal.fire({
        title: "¡Éxito!",
        text: result.msg,
        icon: "success",
        confirmButtonColor: "#dba100",
        background: "#0a0a0a",
        color: "#fff",
      });

      navigate("/ventas/ordenes");
    } catch (error) {
      console.error("TPV Error:", error);
      Swal.fire({
        title: "Error en la transacción",
        text: error?.data?.msg || "No se pudo procesar la transacción.",
        icon: "error",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  if (
    isLoadingProducts ||
    isLoadingCategories ||
    isLoadingBusinesses ||
    isLoadingTrucks
  )
    return <DRLoading />;

  return (
    <div className="flex flex-col h-screen bg-[#050505] text-white">
      {/* Header */}
      <header className="h-16 border-b border-zinc-900 bg-[#0a0a0a] flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/ventas/ordenes")}
            className="text-zinc-500 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex flex-col">
            <h1 className="text-lg font-black uppercase tracking-tight">
              Nueva <span className="text-[#dba100]">Venta Rápida</span>
            </h1>
            <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
              Punto de Venta / TPV
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-black text-zinc-600 uppercase">
              Cajero de Turno
            </span>
            <span className="text-xs font-bold text-zinc-300">
              Administrador
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <User className="w-5 h-5 text-[#dba100]" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left: Products Section */}
        <section className="flex-1 flex flex-col p-6 overflow-hidden">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-[#dba100] transition-colors" />
              <Input
                placeholder="Buscar producto por nombre o código..."
                className="bg-zinc-950 border-zinc-900 h-12 pl-12 rounded-2xl focus:border-[#dba100] transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select
              value={selectedCategoryId}
              onValueChange={setSelectedCategoryId}
            >
              <SelectTrigger className="w-[180px] bg-zinc-950 border-zinc-900 h-12 rounded-2xl">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent className="bg-[#0a0a0a] border-zinc-800 text-white">
                <SelectItem value="all" className="font-bold">
                  Todas las categorías
                </SelectItem>
                {categories.map((cat) => (
                  <SelectItem
                    key={cat._id}
                    value={cat._id?.$oid || cat._id}
                    className="font-bold"
                  >
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-[150px] bg-zinc-950 border-zinc-900 h-12 rounded-2xl">
                <SelectValue placeholder="Stock" />
              </SelectTrigger>
              <SelectContent className="bg-[#0a0a0a] border-zinc-800 text-white">
                <SelectItem value="onlyStock" className="font-bold">
                  Con Stock ✅
                </SelectItem>
                <SelectItem value="all" className="font-bold">
                  Todos 📦
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <ScrollArea className="flex-1">
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-10">
              {filteredProducts.map((product) => (
                <Card
                  key={product._id}
                  className="bg-zinc-950 border-zinc-900 hover:border-[#dba100]/50 transition-all cursor-pointer group relative overflow-hidden active:scale-95"
                  onClick={() => addToCart(product)}
                >
                  <CardHeader className="p-4 flex flex-row items-start justify-between">
                    <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden">
                      {product.img ? (
                        <img
                          src={product.img}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-5 h-5 text-zinc-600 group-hover:text-[#dba100] transition-colors" />
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className="bg-zinc-900 text-zinc-500 text-[9px] border-zinc-800 uppercase font-black">
                        Stock:{" "}
                        {product.stockAvailable ?? product.stockActual ?? 0}
                      </Badge>
                      {product.unit && (
                        <span className="text-[9px] font-black text-[#dba100] uppercase tracking-widest opacity-60">
                          {product.unit}
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <h3 className="text-sm font-bold text-zinc-200 line-clamp-2 leading-tight h-10 mb-2">
                      {product.name}
                    </h3>
                    <div className="text-lg font-black text-[#dba100]">
                      {formatPrice(product.price || 0)}
                    </div>
                  </CardContent>
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-[#dba100] opacity-0 group-hover:opacity-100 transition-opacity" />
                </Card>
              ))}
            </div>
          </ScrollArea>
        </section>

        {/* Right: Cart Section */}
        <section className="w-[450px] bg-[#0a0a0a] border-l border-zinc-900 flex flex-col overflow-hidden shadow-2xl">
          <div className="p-6 shrink-0">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#dba100]" />
                <h2 className="text-lg font-black uppercase tracking-tight">
                  Detalle de <span className="text-[#dba100]">Venta</span>
                </h2>
              </div>
              <Badge className="bg-[#dba100]/10 text-[#dba100] border-[#dba100]/20 font-black">
                {cart.length} ÍTEMS
              </Badge>
            </div>

            {/* Customer Selection */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between bg-zinc-950 p-1.5 rounded-xl border border-zinc-900">
                <button
                  className={cn(
                    "flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                    isFinalConsumer
                      ? "bg-[#dba100] text-black"
                      : "text-zinc-600 hover:text-white",
                  )}
                  onClick={() => setIsFinalConsumer(true)}
                >
                  Consumidor Final
                </button>
                <button
                  className={cn(
                    "flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                    !isFinalConsumer
                      ? "bg-[#dba100] text-black"
                      : "text-zinc-600 hover:text-white",
                  )}
                  onClick={() => setIsFinalConsumer(false)}
                >
                  Asignar Cliente
                </button>
              </div>

              {!isFinalConsumer && (
                <Popover
                  open={isBusinessPopoverOpen}
                  onOpenChange={setIsBusinessPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full bg-zinc-950 border-zinc-900 h-12 rounded-xl justify-between hover:bg-zinc-900"
                    >
                      {selectedBusiness ? (
                        <span className="font-bold flex items-center gap-2">
                          <Building className="w-4 h-4 text-[#dba100]" />{" "}
                          {selectedBusiness.legalName}
                        </span>
                      ) : (
                        <span className="text-zinc-600 font-bold">
                          Seleccionar Negocio...
                        </span>
                      )}
                      <ArrowRight className="w-4 h-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[400px] p-0 bg-zinc-950 border-zinc-800"
                    align="end"
                  >
                    <div className="p-3 border-b border-zinc-900">
                      <Input
                        placeholder="Buscar..."
                        className="bg-zinc-900 border-zinc-800"
                        value={businessSearch}
                        onChange={(e) => setBusinessSearch(e.target.value)}
                      />
                    </div>
                    <ScrollArea className="h-48 p-2">
                      {filteredBusinesses.map((b) => (
                        <button
                          key={b._id}
                          className="w-full p-3 text-left hover:bg-zinc-900 rounded-lg flex items-center justify-between group"
                          onClick={() => {
                            setSelectedBusinessId(b._id);
                            setIsBusinessPopoverOpen(false);
                          }}
                        >
                          <span className="text-xs font-bold text-zinc-300 group-hover:text-white">
                            {b.legalName}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-[9px] opacity-40"
                          >
                            {b.city}
                          </Badge>
                        </button>
                      ))}
                    </ScrollArea>
                  </PopoverContent>
                </Popover>
              )}
            </div>

            <Separator className="bg-zinc-900" />
          </div>

          <ScrollArea className="flex-1 px-6">
            <div className="space-y-4 pb-6">
              {cart.length === 0 ? (
                <div className="py-20 text-center space-y-4 opacity-20">
                  <ShoppingCart className="w-12 h-12 mx-auto" />
                  <p className="text-sm font-black uppercase tracking-widest text-zinc-500">
                    Carrito Vacío
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.product._id} className="group">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black text-zinc-200 line-clamp-1">
                          {item.product.name}
                        </h4>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-[10px] text-zinc-600 font-black uppercase tracking-tighter shrink-0">
                            $
                          </span>
                          <input
                            type="text"
                            inputMode="decimal"
                            className={cn(
                              "w-16 bg-transparent text-[10px] font-black focus:outline-none border-b border-dashed border-zinc-800 focus:border-[#dba100] transition-colors",
                              Number(item.unitPrice) < Number(item.cost)
                                ? "text-rose-500"
                                : "text-zinc-400",
                            )}
                            value={item.unitPrice}
                            onChange={(e) =>
                              setUnitPrice(item.product._id, e.target.value)
                            }
                          />
                          <span className="text-[10px] text-zinc-600 font-black uppercase tracking-tighter shrink-0 ml-1">
                            CU
                          </span>
                          {Number(item.unitPrice) < Number(item.cost) && (
                            <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[8px] font-black h-4 px-1">
                              BAJO COSTO
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-sm font-black text-[#dba100]">
                        {formatPrice(
                          Number(item.quantity || 0) *
                            Number(item.unitPrice || 0),
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center bg-zinc-950 rounded-lg border border-zinc-900 p-1">
                        <button
                          onClick={() => updateQuantity(item.product._id, -1)}
                          className="p-1 hover:text-[#dba100] transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="text"
                          inputMode="decimal"
                          className="w-14 bg-transparent text-center text-xs font-black focus:outline-none"
                          value={item.quantity}
                          onChange={(e) =>
                            setQuantity(item.product._id, e.target.value)
                          }
                        />
                        <button
                          onClick={() => updateQuantity(item.product._id, 1)}
                          className="p-1 hover:text-[#dba100] transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      {item.product.unit && (
                        <span className="text-[10px] font-black text-zinc-600 uppercase ml-2 italic">
                          {item.product.unit}
                        </span>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-800 hover:text-rose-500 hover:bg-rose-500/10"
                        onClick={() => removeFromCart(item.product._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <Separator className="mt-4 bg-zinc-900/50" />
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          <footer className="shrink-0 bg-zinc-950 p-6 border-t border-zinc-900 space-y-6">
            {/* Extra Settings: Mode & Delivery */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest flex items-center gap-1.5">
                  <Truck className="w-3 h-3" /> Entrega
                </label>
                <Select value={orderType} onValueChange={setOrderType}>
                  <SelectTrigger className="bg-zinc-900 border-zinc-900 h-10 text-[10px] font-black uppercase tracking-widest">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0a] border-zinc-800 text-white">
                    <SelectItem value="LOCAL" className="font-bold">
                      Retiro Local 🏬
                    </SelectItem>
                    <SelectItem value="DELIVERY" className="font-bold">
                      Reparto 🚛
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {orderType === "DELIVERY" ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest flex items-center gap-1.5">
                    <User className="w-3 h-3" /> Repartidor
                  </label>
                  <Select
                    value={selectedTruckId}
                    onValueChange={setSelectedTruckId}
                  >
                    <SelectTrigger className="bg-zinc-900 border-zinc-900 h-10 text-[10px] font-black uppercase tracking-widest">
                      <SelectValue placeholder="Elegir..." />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0a0a0a] border-zinc-800 text-white">
                      {trucks.map((t) => (
                        <SelectItem
                          key={t._id}
                          value={t._id}
                          className="font-bold"
                        >
                          {t.user?.name} ({t.patent})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest flex items-center gap-1.5">
                    <CreditCard className="w-3 h-3" /> Pago
                  </label>
                  <Select value={paymentMode} onValueChange={setPaymentMode}>
                    <SelectTrigger className="bg-zinc-900 border-zinc-900 h-10 text-[10px] font-black uppercase tracking-widest">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0a0a0a] border-zinc-800 text-white">
                      {!isFinalConsumer && (
                        <SelectItem value="PE" className="font-bold">
                          Pendiente (Deuda)
                        </SelectItem>
                      )}
                      <SelectItem value="PA" className="font-bold">
                        Pagado (Total)
                      </SelectItem>
                      {!isFinalConsumer && (
                        <SelectItem value="PR" className="font-bold">
                          Pago Parcial
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Payment Amount if Local & !Pending */}
            {orderType === "LOCAL" && paymentMode !== "PE" && (
              <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 p-3 rounded-2xl animate-in slide-in-from-bottom-2">
                <div className="flex-1">
                  <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-1 block">
                    Importe Recibido
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black text-[#dba100]">$</span>
                    <Input
                      type="number"
                      className="bg-transparent border-0 h-8 p-0 text-xl font-black text-white focus:ring-0"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                    />
                  </div>
                </div>
                <div className="w-px h-10 bg-zinc-800" />
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="w-24 bg-transparent border-0 h-10 text-[10px] font-black uppercase text-[#dba100]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0a] border-zinc-800 text-white">
                    <SelectItem value="CASH">Efectivo</SelectItem>
                    <SelectItem value="TRANSFER">Transf.</SelectItem>
                    <SelectItem value="QR">Billetera</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Footer Button Cell */}
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                    Saldo a Confirmar
                  </span>
                  <span className="text-sm font-black text-blue-500 uppercase tracking-tight">
                    {orderType === "LOCAL"
                      ? "Entrega inmediata"
                      : "Asignación Reparto"}
                  </span>
                </div>
                <div className="text-4xl font-black text-white">
                  {formatPrice(subtotal)}
                </div>
              </div>

              <Button
                className="w-full h-16 rounded-2xl bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black text-lg uppercase tracking-tight shadow-xl shadow-[#dba100]/10 disabled:opacity-50"
                disabled={isProcessing || cart.length === 0}
                onClick={handleFinish}
              >
                {isProcessing ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    {orderType === "LOCAL" ? (
                      <>
                        CERRAR Y COBRAR{" "}
                        <CheckCircle2 className="w-6 h-6 ml-3" />
                      </>
                    ) : (
                      <>
                        CONFIRMAR REPARTO{" "}
                        <ArrowRight className="w-6 h-6 ml-3" />
                      </>
                    )}
                  </>
                )}
              </Button>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
