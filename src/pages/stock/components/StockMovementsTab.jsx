import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  useGetStockMovementsQuery,
  useGetStockSummaryQuery,
} from "@/api/stockApi";
import { useGetProductsQuery } from "@/api/productApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import {
  ArrowDown,
  ArrowUp,
  Search,
  Package,
  AlertTriangle,
  CheckCircle,
  XCircle,
  X,
  ExternalLink,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function StockMovementsTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [productId, setProductId] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [reasonFilter, setReasonFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Query Params
  const queryParams = useMemo(
    () => ({
      search: searchTerm || undefined,
      productId: productId === "all" ? undefined : productId,
      type: typeFilter === "all" ? undefined : typeFilter,
      reason: reasonFilter === "all" ? undefined : reasonFilter,
      page: currentPage,
      limit: itemsPerPage,
    }),
    [searchTerm, productId, typeFilter, reasonFilter, currentPage]
  );

  // Data Fetching
  const { data: movementsData, isLoading: isLoadingMovements } =
    useGetStockMovementsQuery(queryParams);

  const { data: productsData } = useGetProductsQuery({ limit: 1000 }); // Fetch all for filter (optimize later if huge)
  const { data: summaryData, isLoading: isLoadingSummary } =
    useGetStockSummaryQuery();

  const movements = movementsData?.data || [];
  const totalPages = movementsData?.totalPages || 1;
  const products = productsData?.data || []; // Note: check structure if paginated
  // If useGetProductsQuery returns paginated structure by default
  const allProducts = Array.isArray(productsData)
    ? productsData
    : productsData?.data || [];

  const stats = summaryData || {
    totalProducts: 0,
    normalStockCount: 0,
    lowStockCount: 0,
    zeroStockCount: 0,
  };

  // Handlers
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setProductId("all");
    setTypeFilter("all");
    setReasonFilter("all");
    setCurrentPage(1);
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

  const getReasonLabel = ({ reason, type }) => {
    // Fallback logic for reason label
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
      case "MANUFACTURING":
        return "Producción";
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
      default:
        return reason || "-";
    }
  };

  const getDocumentLink = (reason, reference) => {
    if (!reason || !reference) return null;
    switch (reason) {
      case "BUY":
        return `/compras/detalle/${reference}`; // Legacy link? Check if these routes exist in new front
      // As per task, we are just creating the component. Links might 404 if pages not migrated.
      // Assuming we keep legacy relative paths or migrated paths.
      // For now, let's just make sure link structure is valid.
      // If reference is an ID, this should be fine.
      default:
        return null;
    }
  };

  if (isLoadingMovements && !movementsData) return <DRLoading />;

  return (
    <div className="space-y-6">
      {/* Same KPIs as Stock for Context */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Total Productos
            </CardTitle>
            <Package className="h-4 w-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {isLoadingSummary ? "..." : stats.totalProducts}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Stock Normal
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {isLoadingSummary ? "..." : stats.normalStockCount}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Stock Bajo
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">
              {isLoadingSummary ? "..." : stats.lowStockCount}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Sin Stock
            </CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {isLoadingSummary ? "..." : stats.zeroStockCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
        <div className="flex flex-1 gap-4 w-full md:w-auto items-center flex-wrap">
          <div className="relative flex-1 min-w-[200px] md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar por movimiento..."
              className="pl-9 bg-zinc-950 border-zinc-800"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <Select value={productId} onValueChange={setProductId}>
            <SelectTrigger className="w-[200px] bg-zinc-950 border-zinc-800">
              <SelectValue placeholder="Producto" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los productos</SelectItem>
              {allProducts.map((p) => (
                <SelectItem key={p._id || p.id} value={p._id || p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px] bg-zinc-950 border-zinc-800">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="IN">Ingreso</SelectItem>
              <SelectItem value="OUT">Egreso</SelectItem>
              <SelectItem value="RESERVED">Reserva</SelectItem>
              <SelectItem value="RELEASED">Liberación</SelectItem>
            </SelectContent>
          </Select>
          <Select value={reasonFilter} onValueChange={setReasonFilter}>
            <SelectTrigger className="w-[150px] bg-zinc-950 border-zinc-800">
              <SelectValue placeholder="Motivo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="BUY">Compra</SelectItem>
              <SelectItem value="SALE">Venta</SelectItem>
              <SelectItem value="ORDER">Pedido</SelectItem>
              <SelectItem value="ADJUST">Ajuste</SelectItem>
              <SelectItem value="RETURN">Devolución</SelectItem>
              <SelectItem value="MANUFACTURING">Producción</SelectItem>
            </SelectContent>
          </Select>

          {(searchTerm ||
            productId !== "all" ||
            typeFilter !== "all" ||
            reasonFilter !== "all") && (
            <Button
              variant="ghost"
              size="icon"
              onClick={clearFilters}
              className="text-zinc-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <Card className="bg-zinc-950 border-zinc-800">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                <TableHead className="text-zinc-400">Fecha</TableHead>
                <TableHead className="text-zinc-400">Nº Movimiento</TableHead>
                <TableHead className="text-zinc-400">Producto</TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Tipo
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Motivo
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Cantidad
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Usuario
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingMovements ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    Cargando movimientos...
                  </TableCell>
                </TableRow>
              ) : movements.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-zinc-500"
                  >
                    No se encontraron movimientos.
                  </TableCell>
                </TableRow>
              ) : (
                movements.map((mov) => {
                  const isOut = ["OUT", "RESERVED", "sale", "SALIDA"].includes(
                    mov.type
                  );
                  const isPositive = !isOut && mov.quantity > 0;
                  return (
                    <TableRow
                      key={mov.id || mov._id}
                      className="border-zinc-800 hover:bg-zinc-900/50"
                    >
                      <TableCell className="text-zinc-500 text-xs">
                        {mov.createdAt
                          ? format(
                              new Date(mov.createdAt),
                              "dd MMM yyyy HH:mm",
                              { locale: es }
                            )
                          : "-"}
                      </TableCell>
                      <TableCell className="font-mono text-zinc-400 text-xs">
                        {mov.code}
                      </TableCell>
                      <TableCell>
                        <Link
                          to={`/productos/detalle/${mov.productId}`}
                          className="font-medium text-zinc-200 hover:text-blue-400 hover:underline transition-colors"
                        >
                          {mov.product?.name || "Desconocido"}
                        </Link>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant="outline"
                          className={`gap-1 ${
                            isPositive
                              ? "text-green-500 border-green-500/20 bg-green-500/10"
                              : "text-red-500 border-red-500/20 bg-red-500/10"
                          }`}
                        >
                          {isPositive ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : (
                            <ArrowDown className="h-3 w-3" />
                          )}
                          {getMovementTypeLabel(mov.type)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center text-zinc-400">
                        {getReasonLabel({ reason: mov.reason, type: mov.type })}
                      </TableCell>
                      <TableCell className="text-center font-mono font-bold">
                        <span
                          className={
                            isPositive ? "text-green-500" : "text-red-500"
                          }
                        >
                          {isPositive ? "+" : "-"}
                          {Math.abs(mov.quantity)}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-zinc-400 text-xs">
                        {mov.createdBy?.name || "Sistema"}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className={
                  currentPage === 1
                    ? "pointer-events-none opacity-50 text-zinc-500"
                    : "cursor-pointer text-zinc-300 hover:bg-zinc-800 hover:text-white"
                }
              />
            </PaginationItem>
            {/* Simple Pagination Logic */}
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              // Show first, last, current, and adjacent
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 1 && page <= currentPage + 1)
              ) {
                return (
                  <PaginationItem key={page}>
                    <PaginationLink
                      isActive={page === currentPage}
                      onClick={() => setCurrentPage(page)}
                      className={
                        page === currentPage
                          ? "bg-zinc-100 text-zinc-900 font-bold" // Active
                          : "cursor-pointer text-zinc-400 hover:bg-zinc-800 hover:text-white"
                      }
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                );
              }
              if (page === currentPage - 2 || page === currentPage + 2) {
                return (
                  <PaginationEllipsis key={page} className="text-zinc-600" />
                );
              }
              return null;
            })}
            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                className={
                  currentPage === totalPages
                    ? "pointer-events-none opacity-50 text-zinc-500"
                    : "cursor-pointer text-zinc-300 hover:bg-zinc-800 hover:text-white"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
