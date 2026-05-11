import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  History,
  ShoppingCart,
  FileText,
  Info,
  AlertTriangle,
  User,
  ArrowRight,
} from "lucide-react";
import { DRLoading } from "@/components/DRLoading";

export default function StockTab({ stockData, loading, productId }) {
  if (loading) return <DRLoading />;
  if (!stockData)
    return (
      <div className="text-red-500">No hay datos de stock disponibles.</div>
    );

  const { product, stock, lastMovements = [] } = stockData;
  const currentStock = (stock?.available || 0) + (stock?.reserved || 0);

  // Helper functions
  const getReasonLabel = (reason) => {
    switch (reason) {
      case "BUY":
        return "Compra";
      case "SALE":
        return "Venta";
      case "ORDER":
        return "Pedido";
      case "ADJUST":
        return "Ajuste";
      case "RETURN":
        return "Devolución";
      case "purchase":
        return "Compra";
      case "receipt":
        return "Recepción";
      case "adjustment":
        return "Ajuste";
      case "sale":
        return "Venta";
      case "transfer":
        return "Transferencia";
      case "correction":
        return "Corrección";
      case "MANUFACTURING":
        return "Producción";
      case "DISCARD":
        return "Descarte";
      case "INITIAL":
      case "INITIAL_LOAD":
        return "Carga Inicial";
      case "manufacturing":
        return "Producción";
      default:
        return reason;
    }
  };

  const getMovementTypeLabel = (type) => {
    switch (type?.toUpperCase()) {
      case "IN":
        return "Ingreso";
      case "OUT":
        return "Egreso";
      case "RESERVED":
        return "Reserva";
      case "RELEASED":
        return "Liberación";
      default:
        return type;
    }
  };

  const getMovementTypeBadgeVariant = (type) => {
    switch (type?.toUpperCase()) {
      case "IN":
        return "success"; // Will use custom class
      case "OUT":
        return "destructive";
      case "RESERVED":
        return "warning"; // Will use custom class
      case "RELEASED":
        return "secondary";
      default:
        return "outline";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Inventory Summary */}
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-zinc-200 flex justify-between items-center">
              Resumen de Inventario
              <Badge
                variant={
                  stock?.available < (product?.minStock || 0)
                    ? "destructive"
                    : "success"
                }
                className={
                  stock?.available < (product?.minStock || 0)
                    ? ""
                    : "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                }
              >
                {stock?.available < (product?.minStock || 0)
                  ? "Bajo Stock"
                  : "Normal"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800">
                <div className="text-center p-2">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                    Disponible
                  </span>
                  <span className="text-4xl font-bold text-green-500">
                    {stock?.available || 0}
                  </span>
                </div>
                <div className="text-center p-2">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                    Reservado
                  </span>
                  <span className="text-4xl font-bold text-yellow-500">
                    {stock?.reserved || 0}
                  </span>
                </div>
                <div className="text-center p-2">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                    Total Físico
                  </span>
                  <span className="text-4xl font-bold text-zinc-200">
                    {currentStock}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs text-zinc-500 italic flex items-center gap-1">
              <Info className="h-3 w-3" />
              El stock disponible es el que puede venderse inmediatamente. El
              reservado pertenece a pedidos pendientes.
            </p>
          </CardContent>
        </Card>

        {/* Movements Table */}
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="space-y-1">
              <CardTitle className="text-zinc-200">
                Últimos Movimientos
              </CardTitle>
              <CardDescription>
                Registro reciente de entradas y salidas
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => console.log("View all")}
            >
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                  <TableHead className="text-zinc-400">Fecha</TableHead>
                  <TableHead className="text-zinc-400">Tipo</TableHead>
                  <TableHead className="text-zinc-400">Motivo</TableHead>
                  <TableHead className="text-center text-zinc-400">
                    Cantidad
                  </TableHead>
                  <TableHead className="text-right text-zinc-400">
                    Usuario
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lastMovements.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center text-zinc-500 h-24"
                    >
                      No hay movimientos recientes.
                    </TableCell>
                  </TableRow>
                ) : (
                  lastMovements.map((move) => {
                    const isInbound =
                      move.type === "IN" ||
                      move.type === "in" ||
                      move.type === "I";
                    const isOutbound =
                      move.type === "OUT" ||
                      move.type === "out" ||
                      move.type === "O";

                    // If explicit type isn't clear, fallback to quantity (though user said quantity logic was wrong)
                    // Better to rely on type if available.
                    // Visual logic: IN = Green (+), OUT = Red (-)
                    const isPositive = isInbound;
                    const badgeVariant = getMovementTypeBadgeVariant(move.type);

                    return (
                      <TableRow
                        key={move._id || move.code}
                        className="border-zinc-800 hover:bg-zinc-900/50"
                      >
                        <TableCell className="text-zinc-300 text-sm">
                          {formatDate(move.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              badgeVariant === "success"
                                ? "default"
                                : badgeVariant
                            }
                            className={`${
                              badgeVariant === "success"
                                ? "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                                : ""
                            } 
                                                       ${
                                                         badgeVariant ===
                                                         "warning"
                                                           ? "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20"
                                                           : ""
                                                       }`}
                          >
                            {getMovementTypeLabel(move.type)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-zinc-400 text-sm capitalize">
                          {getReasonLabel(move.reason)}
                        </TableCell>
                        <TableCell
                          className={`text-center font-bold ${
                            isPositive ? "text-green-500" : "text-red-500"
                          }`}
                        >
                          {isOutbound ? "-" : "+"}
                          {Math.abs(move.quantity)}
                        </TableCell>
                        <TableCell className="text-right text-zinc-400 text-sm flex justify-end items-center gap-1">
                          <User className="h-3 w-3" />
                          {move.createdBy?.name || "Sistema"}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Info Logistica */}
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-zinc-200 flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-500" />
              Información Logística
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Unidad de Medida</span>
              <span className="text-zinc-200 font-medium capitalize">
                {product?.unit || "Unidad"}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Stock Mínimo</span>
              <span className="text-red-400 font-bold flex items-center">
                <AlertTriangle className="h-3 w-3 mr-1" />
                {product?.minStock || 0}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Categoría</span>
              <span className="text-zinc-200 font-medium capitalize">
                {product?.category?.name || "N/A"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-zinc-200">
              Accesos Rápidos
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-900 border-zinc-800"
              asChild
            >
              <Link to="/compras">
                <ShoppingCart className="mr-2 h-4 w-4" /> Ver compras
                relacionadas
              </Link>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-900 border-zinc-800"
              asChild
            >
              <Link to="/productos/ajustes">
                <FileText className="mr-2 h-4 w-4" /> Realizar ajuste de stock
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Last Movement Detail Card */}
        {lastMovements[0] && (
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-zinc-200 flex items-center gap-2">
                <History className="h-4 w-4 text-zinc-500" />
                Último Movimiento
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Fecha</span>
                <span className="text-zinc-300">
                  {formatDate(lastMovements[0].createdAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Tipo</span>
                <span className="text-zinc-300 font-medium">
                  {getMovementTypeLabel(lastMovements[0].type)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Cantidad</span>
                <span
                  className={`font-bold ${
                    lastMovements[0].type === "OUT" ||
                    lastMovements[0].type === "out" ||
                    lastMovements[0].type === "O"
                      ? "text-red-500"
                      : "text-green-500"
                  }`}
                >
                  {lastMovements[0].type === "OUT" ||
                  lastMovements[0].type === "out" ||
                  lastMovements[0].type === "O"
                    ? "-"
                    : "+"}
                  {Math.abs(lastMovements[0].quantity)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Usuario</span>
                <span className="text-zinc-300">
                  {lastMovements[0].createdBy?.name || "Sistema"}
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
