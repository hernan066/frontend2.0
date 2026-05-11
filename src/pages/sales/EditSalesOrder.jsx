import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Swal from "sweetalert2";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Search,
  ShoppingCart,
  ChevronDown,
  Loader2,
  Building,
  Package,
  DollarSign,
  Save,
  MessageSquare,
  Truck,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useUpdateOrderMutation,
  useGetOrderByIdQuery,
  useDeleteOrderMutation,
} from "@/api/salesApi";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useGetBusinessEntitiesQuery } from "@/api/businessEntityApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { useGetProductsQuery } from "@/api/productApi";
import { DRLoading } from "@/components/DRLoading";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/utils/formaPrice";

const orderSchema = z.object({
  business: z.string().optional(), // Optional initially for consumers, strictly check later if needed
  orderType: z.enum(["LOCAL", "DELIVERY"]),
  deliveryTruck: z.string().optional(),
  notes: z.string().optional(),
});

export default function EditSalesOrder() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Queries & Mutations
  const { data: orderData, isLoading: isLoadingOrder } =
    useGetOrderByIdQuery(id);
  const { data: businessesData, isLoading: isLoadingBusinesses } =
    useGetBusinessEntitiesQuery({ limit: 100 });
  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery();
  const { data: trucksData, isLoading: isLoadingTrucks } =
    useGetDeliveryTrucksQuery();
  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();
  const [deleteOrder, { isLoading: isDeleting }] = useDeleteOrderMutation();

  // State
  const [items, setItems] = useState([]);
  const [businessSearch, setBusinessSearch] = useState("");
  const [isBusinessPopoverOpen, setIsBusinessPopoverOpen] = useState(false);

  // Form
  const form = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      business: "",
      orderType: "DELIVERY",
      deliveryTruck: "",
      notes: "",
    },
  });

  // Load Data
  useEffect(() => {
    if (orderData?.data?.order && productsData?.products) {
      const order = orderData.data.order;

      // Set Form Values
      form.reset({
        business: order.business?._id || "",
        orderType: order.orderType || "DELIVERY",
        deliveryTruck: order.deliveryTruck?._id || order.deliveryTruck || "",
        notes: order.notes || "",
      });

      // Set Items
      const loadedItems = order.items.map((item) => {
        // Encontrar el producto completo para pasarlo al selector
        const productFull = productsData.products.find(
          (p) => (p._id?.$oid || p._id) === (item.product._id || item.product),
        );

        return {
          id: item._id || Date.now().toString() + Math.random(),
          product: productFull || {
            _id: item.product._id || item.product,
            name: item.name,
            price: item.unitPrice,
          }, // Fallback if not found in list
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        };
      });
      setItems(loadedItems);
    }
  }, [orderData, productsData, form]);

  const businesses = businessesData?.entities || [];
  const products = productsData?.products || [];
  const trucks = trucksData?.data?.deliveryTrucks || [];

  const filteredBusinesses = useMemo(() => {
    if (!businessSearch) return businesses;
    return businesses.filter(
      (b) =>
        b.legalName?.toLowerCase().includes(businessSearch.toLowerCase()) ||
        b.alias?.toLowerCase().includes(businessSearch.toLowerCase()),
    );
  }, [businesses, businessSearch]);

  const selectedBusiness = useMemo(() => {
    const businessId = form.watch("business");
    return businesses.find((b) => b._id === businessId);
  }, [businesses, form.watch("business")]);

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

  const removeItem = (itemId) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const updateItem = (itemId, field, value) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const newItem = { ...item, [field]: value };
          if (field === "product" && value) {
            newItem.unitPrice = value.price || 0;
          }
          return newItem;
        }
        return item;
      }),
    );
  };

  const calculateTotal = () => {
    return items.reduce(
      (sum, item) => sum + item.quantity * (item.unitPrice || 0),
      0,
    );
  };

  const handleCancelOrder = async () => {
    const result = await Swal.fire({
      title: "¿Cancelar y Eliminar esta Orden?",
      text: "Esta acción no se puede deshacer. La orden será eliminada permanentemente.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#27272a",
      confirmButtonText: "Sí, Eliminar",
      cancelButtonText: "No, Mantener",
      background: "#0a0a0a",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        await deleteOrder(id).unwrap();
        Swal.fire({
          title: "Orden Eliminada",
          icon: "success",
          confirmButtonColor: "#dba100",
          background: "#0a0a0a",
          color: "#fff",
        });
        navigate("/ventas/ordenes");
      } catch (error) {
        console.error(error);
        Swal.fire({
          title: "Error",
          text: "No se pudo eliminar la orden.",
          icon: "error",
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    }
  };

  const onSubmit = async () => {
    const isValid = await form.trigger();
    if (!isValid) return;

    if (items.some((i) => !i.product)) {
      Swal.fire({
        title: "Productos incompletos",
        text: "Revise que todos los items tengan un producto asignado.",
        icon: "warning",
        background: "#0a0a0a",
        color: "#fff",
      });
      return;
    }

    if (items.length === 0) {
      Swal.fire({
        title: "Orden vacía",
        text: "Debe haber al menos un producto.",
        icon: "warning",
        background: "#0a0a0a",
        color: "#fff",
      });
      return;
    }

    try {
      const values = form.getValues();
      const payload = {
        id,
        business: values.business || null, // Allow null for consumer final
        orderType: values.orderType,
        deliveryTruck: values.deliveryTruck || null,
        notes: values.notes,
        items: items
          .filter((i) => i.product)
          .map((i) => ({
            product: i.product._id,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          })),
        customer: null, // Legacy
      };

      await updateOrder(payload).unwrap();

      Swal.fire({
        title: "¡Orden Actualizada!",
        text: "Los cambios han sido guardados correctamente.",
        icon: "success",
        confirmButtonColor: "#dba100",
        background: "#0a0a0a",
        color: "#fff",
      });

      navigate(`/ventas/detalle/${id}`);
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "No se pudo actualizar la orden.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  if (isLoadingBusinesses || isLoadingProducts || isLoadingOrder)
    return <DRLoading />;
  if (!orderData?.data?.order)
    return <div className="text-white p-8">Orden no encontrada</div>;

  const order = orderData.data.order;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 mb-2">
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto hover:bg-transparent text-zinc-500 hover:text-[#dba100] transition-colors"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Volver
            </Button>
            <span className="text-[10px] font-black uppercase tracking-widest">
              / Editar Orden
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Editar <span className="text-[#dba100]">Orden #{order.code}</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Revisa la interpretación del Bot y confirma los detalles.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* Original Message Card */}
          {order.originalMessage && (
            <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden border-l-4 border-l-[#dba100]">
              <CardHeader className="pb-2">
                <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#dba100]" /> Mensaje
                  Original del Cliente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800 text-zinc-300 italic whitespace-pre-wrap text-sm">
                  "{order.originalMessage}"
                </div>
              </CardContent>
            </Card>
          )}

          {/* Business Selector */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-100 text-lg font-black uppercase tracking-tight">
                <Building className="h-5 w-5 text-[#dba100]" /> Información del
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-1">
                  Seleccionar Negocio / Cliente
                </Label>
                <Popover
                  open={isBusinessPopoverOpen}
                  onOpenChange={setIsBusinessPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-[#dba100] transition-all h-11"
                    >
                      {selectedBusiness ? (
                        <span className="font-bold truncate">
                          {selectedBusiness.legalName || selectedBusiness.alias}
                        </span>
                      ) : (
                        <span className="text-zinc-600 font-bold">
                          {form.getValues("business")
                            ? "ID: " + form.getValues("business")
                            : "Consumidor Final / Sin Asignar"}
                        </span>
                      )}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[calc(100vw-2rem)] md:w-[400px] p-0 bg-[#0a0a0a] border-zinc-800 shadow-2xl"
                    align="start"
                  >
                    <div className="p-3 border-b border-zinc-900 bg-zinc-950/50">
                      <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 group-focus-within:text-[#dba100] transition-colors" />
                        <Input
                          placeholder="Escribe nombre o alias..."
                          className="pl-10 bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-[#dba100] transition-all"
                          value={businessSearch}
                          onChange={(e) => setBusinessSearch(e.target.value)}
                          autoFocus
                        />
                      </div>
                    </div>
                    <ScrollArea className="h-[300px]">
                      <div className="p-2">
                        {filteredBusinesses.length === 0 ? (
                          <div className="p-8 text-center text-sm text-zinc-500 font-bold uppercase tracking-widest">
                            No hay resultados
                          </div>
                        ) : (
                          filteredBusinesses.map((b) => (
                            <button
                              key={b._id}
                              className={cn(
                                "w-full text-left px-4 py-3 rounded-xl text-sm transition-all mb-1 group",
                                form.watch("business") === b._id
                                  ? "bg-[#dba100] text-black font-black"
                                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white",
                              )}
                              onClick={() => {
                                form.setValue("business", b._id);
                                setIsBusinessPopoverOpen(false);
                                setBusinessSearch("");
                              }}
                            >
                              <div className="font-bold truncate">
                                {b.legalName}
                              </div>
                              {b.alias && (
                                <div
                                  className={cn(
                                    "text-[10px] font-black uppercase tracking-tighter mt-0.5",
                                    form.watch("business") === b._id
                                      ? "text-black/60"
                                      : "text-zinc-600",
                                  )}
                                >
                                  {b.alias}
                                </div>
                              )}
                            </button>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-1">
                  Tipo de Entrega
                </Label>
                <Select
                  value={form.watch("orderType")}
                  onValueChange={(val) => form.setValue("orderType", val)}
                >
                  <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white font-bold h-11 focus:border-[#dba100] transition-all">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0a] border-zinc-900 text-white">
                    <SelectItem
                      value="DELIVERY"
                      className="font-bold focus:bg-[#dba100] focus:text-black"
                    >
                      🚛 Envío a domicilio
                    </SelectItem>
                    <SelectItem
                      value="LOCAL"
                      className="font-bold focus:bg-[#dba100] focus:text-black"
                    >
                      🏬 Retiro local
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {form.watch("orderType") === "DELIVERY" && (
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-1">
                    Camión / Reparto (Opcional)
                  </Label>
                  <Select
                    value={form.watch("deliveryTruck")}
                    onValueChange={(val) => form.setValue("deliveryTruck", val)}
                  >
                    <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white font-bold h-11 focus:border-[#dba100] transition-all">
                      <SelectValue placeholder="Sin asignar (Pendiente)" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0a0a0a] border-zinc-900 text-white">
                      <SelectItem
                        value="null_value"
                        className="text-zinc-500 font-bold"
                        onClick={() => form.setValue("deliveryTruck", "")}
                      >
                        🚫 Sin Asignar
                      </SelectItem>
                      {trucks.map((truck) => (
                        <SelectItem
                          key={truck._id}
                          value={truck._id}
                          className="font-bold focus:bg-[#dba100] focus:text-black"
                        >
                          <div className="flex items-center gap-2">
                            <Truck className="h-4 w-4" />
                            <span>
                              {truck.truckId || "Móvil"} -{" "}
                              {truck.user?.name || "Sin Chofer"}
                              {truck.patent ? ` (${truck.patent})` : ""}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Items Section */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between p-4 md:pb-4">
              <CardTitle className="text-zinc-100 text-sm md:text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <Package className="h-4 w-4 md:h-5 md:w-5 text-[#dba100]" />{" "}
                Productos en Orden
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={addItem}
                className="border-zinc-800 text-[9px] md:text-xs text-zinc-400 font-black hover:bg-zinc-900 hover:text-[#dba100] transition-all h-8 md:h-9"
              >
                <Plus className="h-3 w-3 md:h-4 md:w-4 mr-1" /> AGREGAR ÍTEM
              </Button>
            </CardHeader>
            <CardContent className="p-0 md:p-6">
              {/* Desktop Table View */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader className="bg-zinc-950/50">
                    <TableRow className="border-zinc-900 hover:bg-transparent">
                      <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-6 w-[400px]">
                        Producto
                      </TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">
                        Cantidad
                      </TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">
                        Precio Unit.
                      </TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right pr-6">
                        Subtotal
                      </TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow
                        key={item.id}
                        className="border-zinc-900/50 group"
                      >
                        <TableCell className="pl-6">
                          <ProductSelector
                            products={products}
                            value={item.product}
                            onChange={(prod) =>
                              updateItem(item.id, "product", prod)
                            }
                            placeholder="Seleccionar..."
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            className="bg-zinc-950 border-zinc-800 text-white text-center font-bold h-9 focus:border-[#dba100]"
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(
                                item.id,
                                "quantity",
                                parseFloat(e.target.value) || 0,
                              )
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <div className="relative group">
                            <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-600 group-focus-within:text-[#dba100] transition-colors" />
                            <Input
                              type="number"
                              className="pl-7 bg-zinc-950 border-zinc-800 text-white text-center font-bold h-9 focus:border-[#dba100]"
                              value={item.unitPrice}
                              onChange={(e) =>
                                updateItem(
                                  item.id,
                                  "unitPrice",
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-right pr-6 font-black text-[#dba100] text-sm">
                          {formatPrice(item.quantity * (item.unitPrice || 0))}
                        </TableCell>
                        <TableCell className="pr-4">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.id)}
                            className="text-zinc-600 hover:text-rose-500 hover:bg-rose-500/10 h-8 w-8"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-zinc-900 border-t border-zinc-900">
                {items.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-zinc-600 font-bold uppercase tracking-widest text-[10px]">
                      No hay productos en la orden
                    </p>
                  </div>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="p-3.5 space-y-3">
                      <div className="flex items-end gap-3">
                        <div className="flex-1 min-w-0">
                          <Label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest block mb-1.5 pl-1">
                            Producto
                          </Label>
                          <ProductSelector
                            products={products}
                            value={item.product}
                            onChange={(prod) =>
                              updateItem(item.id, "product", prod)
                            }
                            placeholder="Seleccionar..."
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                          className="h-10 w-10 text-rose-500 bg-rose-500/5 border border-rose-500/10 shrink-0 rounded-xl mb-[1px]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest block mb-1.5 pl-1">
                            Cantidad
                          </Label>
                          <div className="flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 border-zinc-900 bg-zinc-950 text-zinc-400 rounded-lg shrink-0"
                              onClick={() =>
                                updateItem(
                                  item.id,
                                  "quantity",
                                  Math.max(0, item.quantity - 1),
                                )
                              }
                            >
                              -
                            </Button>
                            <Input
                              type="number"
                              className="bg-zinc-950 border-zinc-800 text-white text-center font-black h-9 focus:border-[#dba100]"
                              value={item.quantity}
                              onChange={(e) =>
                                updateItem(
                                  item.id,
                                  "quantity",
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 border-zinc-900 bg-zinc-950 text-zinc-400 rounded-lg shrink-0"
                              onClick={() =>
                                updateItem(
                                  item.id,
                                  "quantity",
                                  item.quantity + 1,
                                )
                              }
                            >
                              +
                            </Button>
                          </div>
                        </div>
                        <div>
                          <Label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest block mb-1.5 pl-1">
                            Precio Unit.
                          </Label>
                          <div className="relative">
                            <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-600" />
                            <Input
                              type="number"
                              className="pl-8 bg-zinc-950 border-zinc-800 text-white font-black h-9 focus:border-[#dba100]"
                              value={item.unitPrice}
                              onChange={(e) =>
                                updateItem(
                                  item.id,
                                  "unitPrice",
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center bg-zinc-950/50 p-2.5 px-3 rounded-xl border border-zinc-900/50">
                        <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">
                          Subtotal Ítem
                        </span>
                        <span className="font-black text-[#dba100] text-sm">
                          {formatPrice(item.quantity * (item.unitPrice || 0))}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end p-6 border-t border-zinc-900 bg-zinc-950/20">
              <div className="text-right">
                <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.2em] mb-1">
                  TOTAL DE ORDEN
                </p>
                <p className="text-3xl font-black text-white">
                  {formatPrice(calculateTotal())}
                </p>
              </div>
            </CardFooter>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-8">
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl sticky top-8 overflow-hidden">
            <div className="h-1 bg-[#dba100]" />
            <CardHeader className="p-4 md:p-6 pb-2 md:pb-4">
              <CardTitle className="text-zinc-100 text-base md:text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 md:h-5 md:w-5 text-[#dba100]" />{" "}
                Resumen Final
              </CardTitle>
              <CardDescription className="text-zinc-600 font-bold text-[10px] md:text-sm">
                Verifica antes de confirmar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-500 font-black uppercase tracking-widest">
                    Cliente
                  </span>
                  <span className="text-white font-black truncate max-w-[150px]">
                    {selectedBusiness?.legalName ||
                      (form.watch("business")
                        ? "ID " + form.watch("business")
                        : "Sin Asignar")}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-500 font-black uppercase tracking-widest">
                    Logística
                  </span>
                  <span className="text-white font-black">
                    {form.watch("orderType") === "DELIVERY"
                      ? "🚛 ENVÍO"
                      : "🏬 LOCAL"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-500 font-black uppercase tracking-widest">
                    Ítems
                  </span>
                  <span className="text-white font-black">
                    {items.filter((i) => i.product).length}
                  </span>
                </div>
              </div>

              <Separator className="bg-zinc-900" />

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                  Notas de Entrega
                </Label>
                <Textarea
                  placeholder="Instrucciones especiales..."
                  className="bg-zinc-950 border-zinc-800 text-zinc-300 min-h-[80px] focus:border-[#dba100] transition-all"
                  {...form.register("notes")}
                />
              </div>

              <div className="pt-4">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                    Importe Total
                  </span>
                  <span className="text-3xl font-black text-[#dba100] leading-none">
                    {formatPrice(calculateTotal())}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 pb-8">
              <Button
                className="w-full bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black h-12 text-sm tracking-widest"
                disabled={isUpdating || isDeleting}
                onClick={onSubmit}
              >
                {isUpdating ? (
                  <Loader2 className="w-5 h-5 mr-1 animate-spin" />
                ) : (
                  <Save className="w-5 h-5 mr-2" />
                )}
                GUARDAR CAMBIOS
              </Button>

              <div className="flex gap-2 w-full">
                <Button
                  variant="ghost"
                  className="flex-1 text-zinc-500 font-black uppercase tracking-[0.2em] hover:text-white"
                  onClick={() => navigate(-1)}
                  disabled={isDeleting}
                >
                  VOLVER
                </Button>
                <Button
                  variant="ghost"
                  className="flex-1 text-rose-500 font-black uppercase tracking-[0.2em] hover:bg-rose-500/10 hover:text-rose-400"
                  onClick={handleCancelOrder}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  ELIMINAR
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ProductSelector({ products, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    if (!search) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [products, search]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "w-full flex items-center justify-between bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 text-sm transition-all h-10 group hover:border-[#dba100]",
            !value ? "text-zinc-600 font-bold" : "text-zinc-200 font-black",
          )}
        >
          <span className="truncate">{value ? value.name : placeholder}</span>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50 text-zinc-500 group-hover:text-[#dba100]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[calc(100vw-2rem)] md:w-[380px] p-0 bg-[#0a0a0a] border-zinc-800 shadow-2xl"
        align="start"
      >
        <div className="p-3 border-b border-zinc-900 bg-zinc-950/50">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 group-focus-within:text-[#dba100] transition-colors" />
            <Input
              placeholder="Buscar producto..."
              className="pl-10 bg-zinc-900 border-zinc-800 h-9 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>
        <ScrollArea className="h-[300px]">
          <div className="p-2">
            {filteredProducts.length === 0 ? (
              <div className="p-8 text-center text-[10px] text-zinc-600 font-black uppercase tracking-widest">
                Sin stock / No encontrado
              </div>
            ) : (
              filteredProducts.map((p) => (
                <button
                  key={p._id}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-xl transition-all mb-1 group flex items-center justify-between",
                    value?._id === p._id
                      ? "bg-[#dba100] text-black font-black"
                      : "hover:bg-zinc-900",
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
                        "text-xs font-bold",
                        value?._id === p._id
                          ? "text-black"
                          : "text-zinc-300 group-hover:text-white",
                      )}
                    >
                      {p.name}
                    </span>
                    <span
                      className={cn(
                        "text-[8px] font-black uppercase tracking-widest mt-0.5",
                        value?._id === p._id
                          ? "text-black/60"
                          : "text-zinc-600",
                      )}
                    >
                      STOCK: {p.stockAvailable || 0}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-xs font-black",
                      value?._id === p._id ? "text-black" : "text-[#dba100]",
                    )}
                  >
                    {formatPrice(p.price || 0)}
                  </span>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
