import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  ArrowLeft,
  Package,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  Building2,
  Calendar as CalendarIcon,
  DollarSign,
  FileText,
  Loader2,
  Save,
  Info,
  ChevronDown,
  Inbox,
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
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import { useGetBuyByIdQuery } from "@/api/buyApi";
import { useCreateGoodsReceiptMutation } from "@/api/goodsReceiptApi";
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";
import { DRLoading } from "@/components/DRLoading";

export default function NewReceipt() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Queries & Mutations
  const {
    data: buy,
    isLoading: isLoadingBuy,
    error: buyError,
  } = useGetBuyByIdQuery(id);
  const [createGoodsReceipt, { isLoading: isCreating }] =
    useCreateGoodsReceiptMutation();

  // State
  const [items, setItems] = useState([]);
  const [generalObservations, setGeneralObservations] = useState("");

  useEffect(() => {
    if (buy && buy.items) {
      setItems(
        buy.items.map((item) => ({
          product: item.product?._id || item.product || item._id,
          description: item.nameSnapshot || item.description || "Producto",
          quantityOrdered: item.quantity,
          quantityReceived: item.quantity,
          observations: "",
        }))
      );
    }
  }, [buy]);

  // Derived state
  const hasDifferences = useMemo(() => {
    return items.some(
      (item) =>
        item.quantityReceived !== item.quantityOrdered ||
        item.observations.trim() !== ""
    );
  }, [items]);

  // Handlers
  const handleQuantityChange = (index, value) => {
    const quantity = parseInt(value) || 0;
    setItems((prev) => {
      const newItems = [...prev];
      const ordered = newItems[index].quantityOrdered;
      // Clamp between 0 and ordered
      newItems[index].quantityReceived = Math.max(
        0,
        Math.min(quantity, ordered)
      );
      return newItems;
    });
  };

  const handleObservationChange = (index, value) => {
    setItems((prev) => {
      const newItems = [...prev];
      newItems[index].observations = value;
      return newItems;
    });
  };

  const handleConfirmReceipt = async () => {
    const result = await Swal.fire({
      title: "¿Confirmar recepción?",
      text: "Se actualizará el stock físico de los productos. Esta acción es definitiva.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, confirmar recepción",
      cancelButtonText: "Revisar",
      confirmButtonColor: "#dca100",
      cancelButtonColor: "#3f3f46",
      background: "#18181b",
      color: "#fff",
    });

    if (!result.isConfirmed) return;

    try {
      const payload = {
        buyId: buy._id,
        supplier: buy.supplier?._id || buy.supplier,
        generalObservations,
        items: items.map((item) => ({
          product: item.product,
          quantityReceived: item.quantityReceived,
          observations: item.observations,
        })),
        receivedAt: new Date().toISOString(),
      };

      await createGoodsReceipt(payload).unwrap();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Recepción registrada correctamente",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });

      navigate(`/compras/detalle/${id}`);
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: err.data?.message || "No se pudo registrar la recepción",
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
        <AlertTriangle className="h-12 w-12 text-zinc-600" />
        <h2 className="text-xl font-bold text-white">Compra no encontrada</h2>
        <p className="text-zinc-500 text-center max-w-sm">
          No se pudo recuperar la información de la compra para procesar la
          recepción.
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
            onClick={() => navigate(`/compras/detalle/${id}`)}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Volver
          </Button>
          <span>/</span>
          <span className="text-sm">Registrar Recepción</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Registrar Recepción
        </h1>
        <p className="text-zinc-400 flex items-center gap-2">
          <Inbox className="h-4 w-4" /> Validar ingreso físico de mercadería
          para la compra{" "}
          <span className="text-primary font-mono">{buy.code}</span>
        </p>
      </div>

      {/* Warning Alert */}
      <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-amber-500">Acción Permanente</p>
          <p className="text-xs text-amber-500/80 leading-relaxed">
            Una vez confirmada, la recepción generará los movimientos de stock
            correspondientes y no podrá ser editada. Verifique minuciosamente
            las cantidades recibidas antes de enviar.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items Table */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-zinc-100 flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-500" /> Detalle de
                Ítems
              </CardTitle>
              <CardDescription className="text-zinc-500">
                Identifique discrepancias entre lo facturado y lo recibido
                físicamente.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="pl-6 text-zinc-400">
                      Descripción
                    </TableHead>
                    <TableHead className="text-center text-zinc-400 w-[100px]">
                      Comprado
                    </TableHead>
                    <TableHead className="text-center text-zinc-400 w-[120px]">
                      Recibido
                    </TableHead>
                    <TableHead className="pr-6 text-zinc-400">
                      Observaciones por ítem
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow
                      key={index}
                      className={cn(
                        "border-zinc-800 transition-colors",
                        item.quantityReceived < item.quantityOrdered
                          ? "bg-amber-500/5"
                          : ""
                      )}
                    >
                      <TableCell className="pl-6">
                        <p className="font-medium text-zinc-100">
                          {item.description}
                        </p>
                      </TableCell>
                      <TableCell className="text-center font-mono text-zinc-500">
                        {item.quantityOrdered}
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max={item.quantityOrdered}
                          className={cn(
                            "h-9 bg-zinc-900 border-zinc-800 text-center font-mono",
                            item.quantityReceived < item.quantityOrdered
                              ? "border-amber-500/50 text-amber-500 focus:ring-amber-500/20"
                              : "text-zinc-200"
                          )}
                          value={item.quantityReceived || ""}
                          onChange={(e) =>
                            handleQuantityChange(index, e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell className="pr-6">
                        <Input
                          placeholder="Ej: Empaque dañado..."
                          className="h-9 bg-zinc-900 border-zinc-800 focus:ring-blue-500/20"
                          value={item.observations}
                          onChange={(e) =>
                            handleObservationChange(index, e.target.value)
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            {hasDifferences && (
              <CardFooter className="bg-amber-500/5 p-4 border-t border-amber-500/10">
                <div className="flex items-center gap-2 text-[11px] text-amber-500 font-medium italic">
                  <Info className="h-3.5 w-3.5" />
                  Se han detectado diferencias en la recepción que quedarán
                  documentadas.
                </div>
              </CardFooter>
            )}
          </Card>

          {/* General Observations */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-zinc-100 flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
                <FileText className="h-4 w-4 text-purple-500" /> Observaciones
                Generales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Agregue notas sobre el estado general de la entrega, nombre del transportista, etc..."
                className="min-h-[120px] bg-zinc-900 border-zinc-800 focus:ring-purple-500/20"
                value={generalObservations}
                onChange={(e) => setGeneralObservations(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card className="bg-zinc-950 border-zinc-800 sticky top-6 shadow-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-primary to-primary/60" />
            <CardHeader className="pb-3 text-center">
              <CardTitle className="text-zinc-100">
                Resumen de Recepción
              </CardTitle>
              <CardDescription>
                Documento:{" "}
                <span className="font-mono text-zinc-400">{buy.code}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest flex items-center gap-1">
                    <Building2 className="h-3 w-3" /> Proveedor
                  </p>
                  <p className="text-sm font-bold text-zinc-200 truncate">
                    {buy.supplier?.businessName || buy.supplier?.name}
                  </p>
                </div>
                <Separator className="bg-zinc-800" />
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest flex items-center gap-1">
                    <CalendarIcon className="h-3 w-3" /> Fecha Compra
                  </p>
                  <p className="text-sm font-medium text-zinc-300">
                    {buy.date
                      ? format(new Date(buy.date), "PPP", { locale: es })
                      : "-"}
                  </p>
                </div>
                <Separator className="bg-zinc-800" />
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest flex items-center gap-1">
                    <DollarSign className="h-3 w-3" /> Valor Comprobante
                  </p>
                  <p className="text-lg font-black text-primary font-mono italic">
                    {formatPrice(buy.total)}
                  </p>
                </div>
              </div>

              <div className="space-y-3 px-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500 font-medium">
                    Ítems a procesar
                  </span>
                  <span className="text-zinc-200 font-bold font-mono">
                    {items.length}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500 font-medium">
                    Diferencias detectadas
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "h-5 text-[10px]",
                      hasDifferences
                        ? "border-amber-500/50 text-amber-500"
                        : "border-emerald-500/50 text-emerald-500"
                    )}
                  >
                    {hasDifferences ? "SÍ" : "NINGUNA"}
                  </Badge>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 py-6 pt-0">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 text-lg shadow-xl shadow-primary/20"
                disabled={isCreating}
                onClick={handleConfirmReceipt}
              >
                {isCreating ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                )}
                CONFIRMAR RECEPCIÓN
              </Button>
              <Button
                variant="ghost"
                asChild
                className="w-full text-zinc-500 hover:text-white"
              >
                <Link to={`/compras/detalle/${id}`}>Descartar cambios</Link>
              </Button>
            </CardFooter>
          </Card>

          <div className="p-4 rounded-lg bg-zinc-900/40 border border-zinc-800/50">
            <p className="text-[11px] text-zinc-500 leading-relaxed italic">
              <Info className="h-4 w-4 inline mr-1 mb-0.5 text-zinc-600" />
              La confirmación de este documento aumentará el stock de los ítems
              en su cantidad recibida.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
