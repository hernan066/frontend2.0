import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { format } from "date-fns";
import {
  ArrowLeft,
  Settings2,
  Receipt,
  Calendar as CalendarIcon,
  AlertTriangle,
  FileText,
  Package,
  Loader2,
  Save,
  Hash,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

import { useGetBuyByIdQuery } from "@/api/buyApi";
import { useCreatePurchaseAdjustmentMutation } from "@/api/purchaseAdjustmentApi";
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";
import { DRLoading } from "@/components/DRLoading";

const adjustmentTypes = [
  {
    value: "shortage",
    label: "Faltante",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    value: "damage",
    label: "Daño",
    color: "text-red-500",
    bg: "bg-red-500/10",
  },
  {
    value: "price",
    label: "Diferencia de Precio",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    value: "bonus",
    label: "Bonificación",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
];

export default function NewAdjustment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const buyId = searchParams.get("buy");

  // Queries & Mutations
  const {
    data: purchase,
    isLoading: isLoadingPurchase,
    isError: isBuyError,
  } = useGetBuyByIdQuery(buyId, { skip: !buyId });

  const [createAdjustment, { isLoading: isSubmitting }] =
    useCreatePurchaseAdjustmentMutation();

  // State
  const [adjustmentType, setAdjustmentType] = useState("");
  const [observations, setObservations] = useState("");
  const [items, setItems] = useState([]);

  // Load items when purchase data arrives
  useEffect(() => {
    if (purchase && items.length === 0) {
      setItems(
        purchase.items?.map((item) => ({
          itemId: item._id || item.id,
          description: item.nameSnapshot || item.description || "Producto",
          maxQuantity: item.quantity,
          quantity: 0,
          unitAmount: item.unitCost,
        })) || []
      );
    }
  }, [purchase, items.length]);

  // Handlers
  const updateItemQuantity = (itemId, val) => {
    const qty = parseInt(val) || 0;
    setItems((prev) =>
      prev.map((item) =>
        item.itemId === itemId
          ? { ...item, quantity: Math.min(Math.max(0, qty), item.maxQuantity) }
          : item
      )
    );
  };

  const updateItemAmount = (itemId, val) => {
    const amount = parseFloat(val) || 0;
    setItems((prev) =>
      prev.map((item) =>
        item.itemId === itemId
          ? { ...item, unitAmount: Math.max(0, amount) }
          : item
      )
    );
  };

  const adjustedItems = items.filter((item) => item.quantity > 0);
  const totalAdjustment = adjustedItems.reduce(
    (sum, item) => sum + item.quantity * item.unitAmount,
    0
  );

  const canSubmit =
    adjustmentType && adjustedItems.length > 0 && totalAdjustment > 0;

  const handleSubmit = async () => {
    const selectedBatchType = adjustmentTypes.find(
      (t) => t.value === adjustmentType
    );

    const result = await Swal.fire({
      title: "¿Confirmar ajuste?",
      html: `
        <div class="text-left space-y-2">
            <p>Se registrará un ajuste por <b class="text-red-500">${formatPrice(
              totalAdjustment
            )}</b>.</p>
            <p class="text-xs text-zinc-500 italic">Este monto se acreditará al saldo pendiente con el proveedor.</p>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, registrar",
      cancelButtonText: "Volver",
      confirmButtonColor: "#dca100",
      cancelButtonColor: "#3f3f46",
      background: "#18181b",
      color: "#fff",
    });

    if (!result.isConfirmed) return;

    try {
      const payload = {
        buyId: purchase._id || purchase.id,
        type: adjustmentType,
        observations,
        totalAmount: totalAdjustment,
        items: adjustedItems.map((i) => ({
          itemId: i.itemId,
          description: i.description,
          quantity: i.quantity,
          unitAmount: i.unitAmount,
        })),
      };

      await createAdjustment(payload).unwrap();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Ajuste procesado correctamente",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });

      navigate(`/compras/detalle/${purchase._id || purchase.id}`);
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err.data?.message || "No se pudo procesar el ajuste",
        icon: "error",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  if (isLoadingPurchase) return <DRLoading />;

  if (!purchase || isBuyError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertTriangle className="h-12 w-12 text-zinc-600" />
        <h2 className="text-xl font-bold text-white">
          Referencia de compra no válida
        </h2>
        <p className="text-zinc-500 text-center max-w-sm">
          Para realizar un ajuste debes acceder desde el detalle de la compra
          correspondiente.
        </p>
        <Button asChild variant="outline" className="border-zinc-800">
          <Link to="/compras">Volver a Compras</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-zinc-400">
          <Button
            variant="ghost"
            size="sm"
            className="p-0 h-auto hover:bg-transparent text-zinc-400 hover:text-white"
            onClick={() => navigate(`/compras/detalle/${buyId}`)}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Volver
          </Button>
          <span>/</span>
          <span className="text-sm">Registrar Ajuste</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Registrar Ajuste
        </h1>
        <p className="text-zinc-400 flex items-center gap-2">
          <Settings2 className="h-4 w-4" /> Generar crédito a favor por
          discrepancias en la recepción o facturación.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Purchase Identity */}
          <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-primary to-primary/60" />
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <Receipt className="h-4 w-4" /> Comprobante Asociado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-500 font-black uppercase">
                    Código
                  </p>
                  <p className="text-lg font-mono font-bold text-zinc-200">
                    {purchase.code}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-500 font-black uppercase">
                    Proveedor
                  </p>
                  <p className="text-sm font-medium text-zinc-300 truncate">
                    {purchase.supplier?.businessName || purchase.supplier?.name}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-500 font-black uppercase">
                    Emisión
                  </p>
                  <p className="text-sm font-medium text-zinc-300">
                    {purchase.date
                      ? format(new Date(purchase.date), "dd/MM/yyyy")
                      : "-"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-500 font-black uppercase">
                    Total Facturado
                  </p>
                  <p className="text-lg font-bold text-primary font-mono italic">
                    {formatPrice(purchase.total)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Adjustment Reason */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <Hash className="h-5 w-5 text-primary" /> Motivo del Ajuste
              </CardTitle>
              <CardDescription className="text-zinc-500">
                Categorice el tipo de reclamo o bonificación recibida.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select onValueChange={setAdjustmentType} value={adjustmentType}>
                <SelectTrigger className="h-12 bg-zinc-900 border-zinc-800">
                  <SelectValue placeholder="Seleccionar categoría de ajuste..." />
                </SelectTrigger>
                <SelectContent className="bg-zinc-950 border-zinc-800">
                  {adjustmentTypes.map((type) => (
                    <SelectItem
                      key={type.value}
                      value={type.value}
                      className="focus:bg-zinc-900"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "w-2 h-2 rounded-full",
                            type.color.replace("text-", "bg-")
                          )}
                        />
                        <span className={cn("font-medium", type.color)}>
                          {type.label}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Items Table */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" /> Ítems a Ajustar
              </CardTitle>
              <CardDescription className="text-zinc-500">
                Indique la cantidad de unidades afectadas de la compra original.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="pl-6 text-zinc-400">
                      Producto
                    </TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      Original
                    </TableHead>
                    <TableHead className="text-zinc-400 text-center w-[120px]">
                      Cant. Ajuste
                    </TableHead>
                    <TableHead className="text-zinc-400 text-right w-[180px]">
                      Monto Unitario
                    </TableHead>
                    <TableHead className="text-zinc-400 text-right pr-6">
                      Total Crédito
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow
                      key={item.itemId}
                      className={cn(
                        "border-zinc-800 transition-colors",
                        item.quantity > 0 ? "bg-red-500/5" : ""
                      )}
                    >
                      <TableCell className="pl-6">
                        <p className="font-medium text-zinc-100">
                          {item.description}
                        </p>
                      </TableCell>
                      <TableCell className="text-center font-mono text-zinc-500">
                        {item.maxQuantity}
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max={item.maxQuantity}
                          className="h-9 bg-zinc-900 border-zinc-800 text-center focus:ring-red-500/20"
                          value={item.quantity || ""}
                          onChange={(e) =>
                            updateItemQuantity(item.itemId, e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-zinc-500 font-mono text-xs">
                            $
                          </span>
                          <Input
                            type="number"
                            className="h-9 pl-6 bg-zinc-900 border-zinc-800 text-right font-mono focus:ring-blue-500/20"
                            value={item.unitAmount || ""}
                            onChange={(e) =>
                              updateItemAmount(item.itemId, e.target.value)
                            }
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        {item.quantity > 0 ? (
                          <span className="font-mono font-bold text-red-500">
                            -{formatPrice(item.quantity * item.unitAmount)}
                          </span>
                        ) : (
                          <span className="text-zinc-600">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Observations */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" /> Observaciones
                Detalladas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describa el motivo del ajuste (ej: 2 unidades llegaron rotas, bonificación acordada por demora)..."
                className="min-h-[120px] bg-zinc-900 border-zinc-800"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card className="bg-zinc-950 border-zinc-800 sticky top-6 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-zinc-100">Resumen de Ajuste</CardTitle>
              <CardDescription>Resumen del crédito a aplicar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Categoría</span>
                  <span className="text-zinc-200 font-bold uppercase text-[10px] tracking-wider">
                    {adjustmentTypes.find((t) => t.value === adjustmentType)
                      ?.label || (
                      <span className="text-zinc-600 italic">
                        No seleccionado
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Ítems afectados</span>
                  <span className="text-zinc-200 font-mono">
                    {adjustedItems.length}
                  </span>
                </div>
                <Separator className="bg-zinc-800" />
                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-sm font-black text-zinc-100 uppercase tracking-widest">
                    TOTAL CRÉDITO
                  </span>
                  <span className="text-3xl font-black text-red-500 font-mono italic">
                    -{formatPrice(totalAdjustment)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/10 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-zinc-500 italic leading-relaxed">
                  Este monto reducirá el saldo pendiente de la compra{" "}
                  <span className="text-zinc-300 font-bold">
                    {purchase.code}
                  </span>
                  . Una vez confirmado, el ajuste queda asentado de forma
                  permanente.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 py-6">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 text-lg shadow-xl shadow-primary/20"
                disabled={!canSubmit || isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Save className="mr-2 h-5 w-5" />
                )}
                CONFIRMAR AJUSTE
              </Button>
              <Button
                variant="ghost"
                asChild
                className="w-full text-zinc-500 hover:text-white"
              >
                <Link to={`/compras/detalle/${buyId}`}>Descartar cambios</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
