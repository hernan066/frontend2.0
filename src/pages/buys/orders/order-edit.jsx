import { useState, useMemo, useEffect } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Swal from "sweetalert2";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Calendar as CalendarIcon,
  Search,
  Save,
  Send,
  Building2,
  Package,
  FileText,
  DollarSign,
  ShoppingCart,
  ChevronDown,
  X,
  PlusCircle,
  Loader2,
  AlertCircle,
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
import { Textarea } from "@/components/ui/textarea";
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
  useGetPurchaseOrderByIdQuery,
  useUpdatePurchaseOrderMutation,
  useCancelPurchaseOrderMutation,
} from "@/api/purchaseOrderApi";
import { useGetSuppliersQuery } from "@/api/supplierApi";
import { useGetProductsQuery } from "@/api/productApi";
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";
import { DRLoading } from "@/components/DRLoading";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const orderSchema = z.object({
  supplier: z.string().min(1, "El proveedor es requerido"),
  expectedDate: z.date({
    required_error: "La fecha esperada es requerida",
  }),
  notes: z.string().optional(),
});

export default function EditOrder() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Queries & Mutations
  const {
    data: orderData,
    isLoading: isLoadingOrder,
    error: orderError,
  } = useGetPurchaseOrderByIdQuery(id);
  const { data: suppliersData, isLoading: isLoadingSuppliers } =
    useGetSuppliersQuery();
  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery({ includeCost: true });
  const [updatePurchaseOrder, { isLoading: isUpdating }] =
    useUpdatePurchaseOrderMutation();
  const [cancelOrder, { isLoading: isCancelling }] =
    useCancelPurchaseOrderMutation();

  // State
  const [items, setItems] = useState([]);
  const [supplierSearch, setSupplierSearch] = useState("");
  const [isSupplierPopoverOpen, setIsSupplierPopoverOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      supplier: "",
      notes: "",
    },
  });

  const suppliers = suppliersData?.data?.suppliers || [];
  const products = productsData?.products || [];

  // Initial Load
  useEffect(() => {
    if (orderData?.data && suppliers.length > 0 && products.length > 0) {
      const order = orderData.data;

      form.reset({
        supplier: order.supplier?._id || order.supplier,
        expectedDate: order.expectedDate
          ? parseISO(order.expectedDate)
          : undefined,
        notes: order.notes || "",
      });

      const mappedItems = order.items.map((item) => {
        const matchedProduct = products.find(
          (p) => p._id === (item.product?._id || item.product)
        );
        return {
          id: item._id || Date.now().toString() + Math.random(),
          product: matchedProduct || item.product,
          quantity: item.quantityOrdered,
          unitPrice: item.estimatedUnitCost,
        };
      });

      setItems(
        mappedItems.length > 0
          ? mappedItems
          : [
              {
                id: Date.now().toString(),
                product: null,
                quantity: 1,
                unitPrice: 0,
              },
            ]
      );
    }
  }, [orderData, suppliers, products, form]);

  const filteredSuppliers = useMemo(() => {
    if (!supplierSearch) return suppliers;
    return suppliers.filter(
      (s) =>
        s.businessName?.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.name?.toLowerCase().includes(supplierSearch.toLowerCase())
    );
  }, [suppliers, supplierSearch]);

  const selectedSupplier = useMemo(() => {
    const supplierId = form.watch("supplier");
    return suppliers.find((s) => s._id === supplierId);
  }, [suppliers, form.watch("supplier")]);

  // Handlers
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: Date.now().toString() + Math.random(),
        product: null,
        quantity: 1,
        unitPrice: 0,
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
            newItem.unitPrice = value.cost || 0;
          }
          return newItem;
        }
        return item;
      })
    );
  };

  const calculateTotal = () => {
    return items.reduce(
      (sum, item) => sum + item.quantity * (item.unitPrice || 0),
      0
    );
  };

  const handleUpdate = async (statusArg = null) => {
    const isValid = await form.trigger();
    if (!isValid) return;

    if (items.every((i) => !i.product)) {
      Swal.fire({
        title: "Atención",
        text: "Debe agregar al menos un producto a la orden.",
        icon: "warning",
        confirmButtonColor: "#dca100",
        background: "#18181b",
        color: "#fff",
      });
      return;
    }

    const values = form.getValues();
    const finalStatus = statusArg || orderData?.data?.status || "DRAFT";

    const payload = {
      id,
      supplier: values.supplier,
      expectedDate: values.expectedDate
        ? format(values.expectedDate, "yyyy-MM-dd")
        : null,
      notes: values.notes,
      status: finalStatus,
      items: items
        .filter((i) => i.product)
        .map((i) => ({
          product: i.product._id,
          nameSnapshot: i.product.name,
          quantityOrdered: i.quantity,
          estimatedUnitCost: i.unitPrice,
        })),
    };

    try {
      await updatePurchaseOrder(payload).unwrap();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          finalStatus === "SUBMITTED"
            ? "Orden enviada para aprobación"
            : "Orden actualizada correctamente",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });

      navigate("/compras?tab=orders");
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "No se pudo actualizar la orden",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  const handleCancel = async () => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "La orden se marcará como cancelada y no podrá ser procesada.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "No, volver",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#3f3f46",
      background: "#18181b",
      color: "#fff",
    });

    if (!result.isConfirmed) return;

    try {
      await cancelOrder(id).unwrap();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Orden cancelada con éxito",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });
      navigate("/compras?tab=orders");
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "No se pudo cancelar la orden",
        icon: "error",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  if (isLoadingOrder || isLoadingSuppliers || isLoadingProducts)
    return <DRLoading />;

  if (orderError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h2 className="text-xl font-bold text-white">
          Error al cargar la orden
        </h2>
        <p className="text-zinc-500">
          No se pudo encontrar la orden solicitada o hubo un error de conexión.
        </p>
        <Button asChild variant="outline">
          <Link to="/compras?tab=orders">Volver al listado</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="text-zinc-400 hover:text-white -ml-2"
            >
              <Link to="/compras?tab=orders">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Editar Orden:{" "}
              <span className="text-primary font-mono text-2xl">
                {orderData?.data?.code}
              </span>
            </h1>
          </div>
          <p className="text-zinc-400 flex items-center gap-2">
            <PlusCircle className="h-4 w-4" /> Modifica los detalles de la orden
            de compra antes de procesarla.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Supplier Info */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-zinc-100">
                <Building2 className="h-5 w-5 text-primary" /> Información del
                Proveedor
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-zinc-400">Proveedor *</Label>
                <Popover
                  open={isSupplierPopoverOpen}
                  onOpenChange={setIsSupplierPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={isSupplierPopoverOpen}
                      className="w-full justify-between bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
                    >
                      {selectedSupplier ? (
                        <span className="truncate">
                          {selectedSupplier.businessName ||
                            selectedSupplier.name}
                        </span>
                      ) : (
                        "Seleccionar proveedor..."
                      )}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[300px] p-0 bg-zinc-950 border-zinc-800"
                    align="start"
                  >
                    <div className="p-2 border-b border-zinc-800">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
                        <Input
                          placeholder="Buscar proveedor..."
                          className="pl-9 bg-zinc-900 border-zinc-800"
                          value={supplierSearch}
                          onChange={(e) => setSupplierSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <ScrollArea className="h-[250px]">
                      <div className="p-1">
                        {filteredSuppliers.length === 0 ? (
                          <div className="p-4 text-center text-sm text-zinc-500">
                            No se encontraron proveedores.
                          </div>
                        ) : (
                          filteredSuppliers.map((s) => (
                            <button
                              key={s._id}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-md text-sm transition-colors mb-1",
                                form.watch("supplier") === s._id
                                  ? "bg-primary/20 text-primary font-medium"
                                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                              )}
                              onClick={() => {
                                form.setValue("supplier", s._id);
                                setIsSupplierPopoverOpen(false);
                                setSupplierSearch("");
                              }}
                            >
                              {s.businessName || s.name}
                            </button>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-400">Fecha Esperada *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-zinc-900 border-zinc-800",
                        !form.watch("expectedDate") && "text-zinc-500"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {form.watch("expectedDate") ? (
                        format(form.watch("expectedDate"), "PPP", {
                          locale: es,
                        })
                      ) : (
                        <span>Seleccionar fecha</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto p-0 bg-zinc-950 border-zinc-800"
                    align="start"
                  >
                    <Calendar
                      mode="single"
                      selected={form.watch("expectedDate")}
                      onSelect={(date) => form.setValue("expectedDate", date)}
                      initialFocus
                      locale={es}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </CardContent>
          </Card>

          {/* Items Section */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-500" /> Detalle de
                Ítems
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={addItem}
                className="border-primary/50 text-primary hover:bg-primary/10"
              >
                <Plus className="h-4 w-4 mr-1" /> Agregar Ítem
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="text-zinc-400 pl-6 w-[400px]">
                      Producto
                    </TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      Cantidad
                    </TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      Precio Unit.
                    </TableHead>
                    <TableHead className="text-zinc-400 text-right pr-6">
                      Total
                    </TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id} className="border-zinc-800">
                      <TableCell className="pl-6">
                        <ProductSelector
                          products={products}
                          value={item.product}
                          onChange={(prod) =>
                            updateItem(item.id, "product", prod)
                          }
                          placeholder="Seleccionar producto..."
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          className="bg-zinc-900 border-zinc-800 text-center h-9"
                          value={item.quantity}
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
                            className="pl-6 bg-zinc-900 border-zinc-800 text-center h-9"
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateItem(
                                item.id,
                                "unitPrice",
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6 font-mono text-zinc-200">
                        {formatPrice(item.quantity * (item.unitPrice || 0))}
                      </TableCell>
                      <TableCell className="pr-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                          disabled={items.length === 1}
                          className="text-zinc-500 hover:text-red-400 hover:bg-red-400/10 h-8 w-8"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex justify-end p-6 border-t border-zinc-800 bg-zinc-900/30">
              <div className="text-right space-y-1">
                <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">
                  Total Estimado
                </p>
                <p className="text-3xl font-bold text-zinc-100 font-mono">
                  {formatPrice(calculateTotal())}
                </p>
              </div>
            </CardFooter>
          </Card>

          {/* Notes Card */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-100">
                <FileText className="h-5 w-5 text-purple-500" /> Notas Finales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Indica observaciones para el pedido..."
                className="bg-zinc-900 border-zinc-800 min-h-[100px]"
                {...form.register("notes")}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card className="bg-zinc-950 border-zinc-800 sticky top-6">
            <CardHeader>
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" /> Resumen de
                Edición
              </CardTitle>
              <CardDescription className="text-zinc-500">
                Estado:{" "}
                <span className="text-primary font-bold uppercase">
                  {orderData?.data?.status}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Proveedor</span>
                  <span className="text-zinc-200 font-medium truncate ml-4">
                    {selectedSupplier
                      ? selectedSupplier.businessName || selectedSupplier.name
                      : "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Ítems totales</span>
                  <span className="text-zinc-200 font-medium font-mono">
                    {items.filter((i) => i.product).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Compromiso</span>
                  <span className="text-zinc-200 font-medium">
                    {form.watch("expectedDate")
                      ? format(form.watch("expectedDate"), "dd/MM/yyyy")
                      : "-"}
                  </span>
                </div>
              </div>

              <Separator className="bg-zinc-800" />

              <div className="flex justify-between items-baseline pt-2">
                <span className="text-zinc-100 font-bold uppercase text-[10px] tracking-widest">
                  Saldo Orden
                </span>
                <span className="text-2xl font-bold text-primary font-mono">
                  {formatPrice(calculateTotal())}
                </span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 pt-2">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-11"
                disabled={isUpdating}
                onClick={() => handleUpdate("SUBMITTED")}
              >
                {isUpdating ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                ENVIAR APROBACIÓN
              </Button>
              <div className="grid grid-cols-2 gap-3 w-full">
                <Button
                  variant="outline"
                  className="border-zinc-700 text-zinc-300 hover:bg-zinc-900 h-11"
                  disabled={isUpdating}
                  onClick={() => handleUpdate()}
                >
                  {isUpdating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  GUARDAR
                </Button>
                <Button
                  variant="outline"
                  className="border-red-900/50 text-red-500 hover:bg-red-500/10 hover:text-red-400 h-11"
                  disabled={isCancelling}
                  onClick={handleCancel}
                >
                  {isCancelling ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  CANCELAR
                </Button>
              </div>

              <Separator className="bg-zinc-800 my-2" />
              <Button
                variant="ghost"
                asChild
                className="w-full text-zinc-500 hover:text-white"
              >
                <Link to="/compras?tab=orders">Volver sin cambios</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Selector component shared with NewOrder Logic
function ProductSelector({ products, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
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
          className={cn(
            "w-full flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm transition-colors text-left",
            !value ? "text-zinc-500" : "text-zinc-200"
          )}
        >
          <span className="truncate">{value ? value.name : placeholder}</span>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[350px] p-0 bg-zinc-950 border-zinc-800 shadow-2xl"
        align="start"
      >
        <div className="p-2 border-b border-zinc-800">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar producto..."
              className="pl-9 bg-zinc-900 border-zinc-800 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>
        <ScrollArea className="h-[300px]">
          <div className="p-1">
            {filteredProducts.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-500 text-nowrap">
                Sin resultados.
              </div>
            ) : (
              filteredProducts.map((p) => (
                <button
                  key={p._id}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md transition-colors mb-1 group",
                    value?._id === p._id
                      ? "bg-primary/20 text-primary font-medium"
                      : "hover:bg-zinc-800"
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
                    <div className="flex justify-between items-center mt-0.5">
                      <span className="text-[10px] text-zinc-500 uppercase font-mono">
                        SKU: {p.sku || "---"}
                      </span>
                      <span className="text-xs font-mono text-emerald-500">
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
