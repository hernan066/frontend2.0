import { useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  PlayCircle,
  ChevronLeft,
  Info,
  Calendar,
  User,
  FileText,
  Package,
  AlertTriangle,
} from "lucide-react";

// API
import {
  useGetManufacturingOrderByIdQuery,
  useExecuteManufacturingOrderMutation,
} from "@/api/manufacturingOrderApi";

// Utils
import { formatPrice } from "@/utils/formaPrice";

// UI Components
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formatDate = (dateString) => {
  if (!dateString) return "-";
  return format(new Date(dateString), "dd/MM/yyyy", { locale: es });
};

const formatDateTime = (dateString) => {
  if (!dateString) return "-";
  return format(new Date(dateString), "dd/MM/yyyy HH:mm", { locale: es });
};

const getStatusLabel = (status) => {
  switch (status) {
    case "DRAFT":
      return "Borrador";
    case "EXECUTED":
      return "Ejecutada";
    case "CANCELLED":
      return "Cancelada";
    default:
      return status;
  }
};

const getStatusVariant = (status) => {
  switch (status) {
    case "DRAFT":
      return "secondary";
    case "EXECUTED":
      return "default"; // Green via class
    case "CANCELLED":
      return "destructive";
    default:
      return "outline";
  }
};

const ManufacturingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // API Query
  const { data: order, isLoading } = useGetManufacturingOrderByIdQuery(id);
  const [executeOrder, { isLoading: isExecuting }] =
    useExecuteManufacturingOrderMutation();

  // Calculate costs
  const estimatedCosts = useMemo(() => {
    if (!order) return { input: 0, output: 0 };

    const inputTotal =
      order.totalInputCost ||
      order.inputs.reduce(
        (acc, item) => acc + (item.unitCost || 0) * item.quantity,
        0,
      ) ||
      order.inputs.reduce(
        (acc, item) =>
          acc +
          (item.product?.cost || item.product?.price || 0) * item.quantity,
        0,
      );

    const outputTotal = order.outputs.reduce(
      (acc, item) => acc + (item.product?.price || 0) * item.quantity,
      0,
    );

    return {
      input: inputTotal,
      output: outputTotal,
    };
  }, [order]);

  const handleExecute = () => {
    Swal.fire({
      title: "¿Confirmar Ejecución?",
      html: `
        <div style="text-align: left; font-size: 0.9rem;">
          <p>Al ejecutar esta producción:</p>
          <ul style="list-style-type: disc; margin-left: 20px;">
            <li>Se descontarán los insumos del stock</li>
            <li>Se ingresarán los productos terminados</li>
            <li>La orden no podrá editarse ni revertirse</li>
          </ul>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "EJECUTAR",
      cancelButtonText: "CANCELAR",
      confirmButtonColor: "#0f172a", // Slate-900 (primary)
      cancelButtonColor: "#64748b", // Slate-500 (secondary)
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        try {
          await executeOrder(id).unwrap();
          return true;
        } catch (error) {
          Swal.showValidationMessage(
            `Fallo: ${error?.data?.message || "Error desconocido"}`,
          );
        }
      },
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: "¡Éxito!",
          text: "Producción ejecutada correctamente",
          icon: "success",
          confirmButtonColor: "#0f172a",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-1/4" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-8">
          <Skeleton className="h-[300px] lg:col-span-2" />
          <Skeleton className="h-[300px]" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <AlertTriangle className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Orden no encontrada</h2>
        <p className="text-muted-foreground mb-6">
          La orden de producción solicitada no existe o ha sido eliminada.
        </p>
        <Button onClick={() => navigate("/manufactura")}>
          VOLVER A PRODUCCIÓN
        </Button>
      </div>
    );
  }

  const isReadOnly =
    order.status === "EXECUTED" || order.status === "CANCELLED";
  const canExecute = order.status === "DRAFT";

  const creatorName = order.createdBy
    ? `${order.createdBy.name} ${order.createdBy.lastName}`
    : "Sistema";

  const productionDate =
    order.productionDate || order.producedAt || order.createdAt;

  return (
    <div className="flex w-full flex-col gap-6 p-4 md:p-8 space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Orden {order.code}
            </h1>
            <Badge
              variant={getStatusVariant(order.status)}
              className={
                order.status === "EXECUTED"
                  ? "bg-green-600 hover:bg-green-700"
                  : ""
              }
            >
              {getStatusLabel(order.status)}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            {order.recipeName || "Producción General"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => navigate("/manufactura")}>
            <ChevronLeft className="mr-2 h-4 w-4" /> VOLVER
          </Button>
          {canExecute && (
            <Button onClick={handleExecute} disabled={isExecuting}>
              {isExecuting ? (
                "Procesando..."
              ) : (
                <>
                  <PlayCircle className="mr-2 h-4 w-4" /> EJECUTAR PRODUCCIÓN
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Read Only Alert */}
          {isReadOnly && (
            <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-950/50 dark:border-blue-800">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <AlertTitle className="text-blue-800 dark:text-blue-300">
                Orden {order.status === "EXECUTED" ? "completada" : "cancelada"}
              </AlertTitle>
              <AlertDescription className="text-blue-700 dark:text-blue-400">
                Esta orden no puede ser modificada. Los movimientos de stock
                generados son inmutables.
              </AlertDescription>
            </Alert>
          )}

          {/* Insumos */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <ArrowDownCircle className="h-5 w-5 text-red-500" />
                <CardTitle className="text-base">Insumos Consumidos</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">
                      {isReadOnly ? "Costo Real" : "Costo Est."}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.inputs.map((item, idx) => {
                    const cost =
                      item.unitCost ??
                      (item.product?.cost || item.product?.price || 0);
                    return (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">
                          {item.product?.name || "Desconocido"}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {item.product?.code || "-"}
                        </TableCell>
                        <TableCell className="text-right font-bold text-red-600">
                          -{item.quantity} {item.product?.unit || "u"}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatPrice(cost)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="p-4 flex justify-end bg-muted/20">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    Costo Total Insumos
                  </p>
                  <p className="text-lg font-bold">
                    {formatPrice(estimatedCosts.input)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Productos Generados */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <ArrowUpCircle className="h-5 w-5 text-green-500" />
                <CardTitle className="text-base">Productos Generados</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Dist. Costo</TableHead>
                    <TableHead className="text-right">Precio Venta</TableHead>
                    <TableHead className="text-right">
                      Total Venta Est.
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.outputs.map((item, idx) => {
                    const price = item.product?.price || 0;
                    return (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">
                          {item.product?.name || "Desconocido"}
                        </TableCell>
                        <TableCell className="text-right font-bold text-green-600">
                          +{item.quantity} {item.product?.unit || "u"}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.costPercent ? (
                            <Badge variant="secondary" className="text-xs">
                              {item.costPercent}%
                            </Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatPrice(price)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatPrice(price * item.quantity)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="p-4 flex justify-end bg-muted/20">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    Valor Venta Estimado (Total)
                  </p>
                  <p className="text-lg font-bold text-green-600">
                    {formatPrice(estimatedCosts.output)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar (1 col) */}
        <div className="space-y-6">
          {/* Estado */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Estado de la Orden</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Estado</span>
                <Badge
                  variant={getStatusVariant(order.status)}
                  className={order.status === "EXECUTED" ? "bg-green-600" : ""}
                >
                  {getStatusLabel(order.status)}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Fecha Producción
                </span>
                <span className="text-sm font-medium">
                  {formatDate(productionDate)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Resumen Financiero */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resumen Financiero</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Costo Insumos
                </span>
                <span className="text-sm font-medium">
                  {formatPrice(estimatedCosts.input)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <span className="text-sm">Valor Venta Est.</span>
                  <Info className="h-3 w-3" />
                </div>
                <span className="text-sm font-medium text-green-600">
                  {formatPrice(estimatedCosts.output)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-bold">Ganancia Potencial</span>
                {(() => {
                  const profit = estimatedCosts.output - estimatedCosts.input;
                  const margin =
                    estimatedCosts.output > 0
                      ? (profit / estimatedCosts.output) * 100
                      : 0;
                  return (
                    <div
                      className={`text-right ${profit >= 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      <div className="font-bold">{formatPrice(profit)}</div>
                      <div className="text-xs">{margin.toFixed(2)}%</div>
                    </div>
                  );
                })()}
              </div>
            </CardContent>
          </Card>

          {/* Informacion */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Información</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Creado por:</span>
                <span className="font-medium ml-auto">{creatorName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Creado:</span>
                <span className="font-medium ml-auto">
                  {formatDateTime(order.createdAt)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Observaciones */}
          {order.notes && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <CardTitle className="text-base">Observaciones</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic">
                  {order.notes}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Accesos Rapidos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Accesos Rápidos</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate("/stock")}
              >
                <Package className="mr-2 h-4 w-4" />
                Ver Stock
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ManufacturingDetail;
