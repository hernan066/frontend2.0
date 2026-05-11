import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useGetStockListQuery, useGetStockSummaryQuery } from "@/api/stockApi";
import { useGetCategoriesQuery } from "@/api/categoryApi";
import { usePutProductMutation } from "@/api/productApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  MoreHorizontal,
  Search,
  Package,
  AlertTriangle,
  CheckCircle,
  XCircle,
  X,
  Edit2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
import Swal from "sweetalert2";

export default function StockList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Edit Min Stock State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newMinStock, setNewMinStock] = useState("");
  const [editReason, setEditReason] = useState("");

  // Queries
  const { data: categoriesData } = useGetCategoriesQuery();
  const { data: summaryData, isLoading: isLoadingSummary } =
    useGetStockSummaryQuery();

  const queryParams = useMemo(
    () => ({
      query: searchTerm || undefined,
      category: categoryFilter === "all" ? undefined : categoryFilter,
      stockStatus: statusFilter === "all" ? undefined : statusFilter,
      page: currentPage,
      limit: itemsPerPage,
    }),
    [searchTerm, categoryFilter, statusFilter, currentPage]
  );

  const { data: stockData, isLoading: isLoadingStock } =
    useGetStockListQuery(queryParams);

  const [updateProduct, { isLoading: isUpdating }] = usePutProductMutation();

  const stockItems = stockData?.data || [];
  const totalPages = stockData?.totalPages || 1;
  const categories = categoriesData?.categories || [];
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

  const handleCategoryChange = (val) => {
    setCategoryFilter(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const handleEditMinStock = (item) => {
    setEditingItem(item);
    setNewMinStock(item.minStock.toString());
    setEditReason("");
    setIsEditModalOpen(true);
  };

  const confirmEditMinStock = async () => {
    if (!editingItem) return;
    if (parseFloat(newMinStock) < 0) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "warning",
        title: "Valor inválido",
        text: "El stock mínimo no puede ser negativo",
        background: "#18181b",
        color: "#fff",
        showConfirmButton: false,
        timer: 3000,
      });
      return;
    }
    if (!editReason.trim() || editReason.length < 5) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "warning",
        title: "Motivo requerido",
        text: "Debes ingresar un motivo (min 5 caracteres)",
        background: "#18181b",
        color: "#fff",
        showConfirmButton: false,
        timer: 3000,
      });
      return;
    }

    try {
      await updateProduct({
        id: editingItem.productId,
        minStock: Number(newMinStock),
        reason: editReason,
      }).unwrap();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Stock mínimo actualizado",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });
      setIsEditModalOpen(false);
      setEditingItem(null);
    } catch (error) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Error",
        text: "No se pudo actualizar el stock mínimo",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "NORMAL":
        return (
          <Badge className="bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20">
            Normal
          </Badge>
        );
      case "LOW":
        return (
          <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 hover:bg-yellow-500/20">
            Bajo
          </Badge>
        );
      case "ZERO":
        return (
          <Badge className="bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20">
            Sin Stock
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoadingStock && !stockData) return <DRLoading />;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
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

      {/* Filters & Actions */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
        <div className="flex flex-1 gap-4 w-full md:w-auto items-center">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar por nombre o código..."
              className="pl-9 bg-zinc-950 border-zinc-800"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <Select value={categoryFilter} onValueChange={handleCategoryChange}>
            <SelectTrigger className="w-[180px] bg-zinc-950 border-zinc-800">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat._id} value={cat._id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[150px] bg-zinc-950 border-zinc-800">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="NORMAL">Normal</SelectItem>
              <SelectItem value="LOW">Bajo</SelectItem>
              <SelectItem value="ZERO">Sin Stock</SelectItem>
            </SelectContent>
          </Select>
          {(searchTerm ||
            categoryFilter !== "all" ||
            statusFilter !== "all") && (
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
                <TableHead className="text-zinc-400">Código</TableHead>
                <TableHead className="text-zinc-400">Producto</TableHead>
                <TableHead className="text-zinc-400">Categoría</TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Disponible
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Reservado
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Unidad
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Min Stock
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Estado
                </TableHead>
                <TableHead className="text-zinc-400 text-right">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingStock ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center">
                    Cargando inventario...
                  </TableCell>
                </TableRow>
              ) : stockItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="h-24 text-center text-zinc-500"
                  >
                    No se encontraron productos.
                  </TableCell>
                </TableRow>
              ) : (
                stockItems.map((item) => (
                  <TableRow
                    key={item.productId}
                    className="border-zinc-800 hover:bg-zinc-900/50"
                  >
                    <TableCell className="font-mono text-xs text-zinc-500">
                      {item.code || "N/A"}
                    </TableCell>
                    <TableCell className="font-medium text-zinc-200">
                      {item.name}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {item.category?.name || "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-help font-bold text-white">
                              {item.quantityAvailable}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
                            <p>Total: {item.stockAvailable}</p>
                            <p>Reservado: {item.quantityReserved}</p>
                            <p>Disponible: {item.quantityAvailable}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell className="text-center text-zinc-400">
                      {item.quantityReserved > 0 ? item.quantityReserved : "-"}
                    </TableCell>
                    <TableCell className="text-center text-zinc-500 capitalize">
                      {item.unit}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2 group">
                        <span className="text-zinc-300">{item.minStock}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500 hover:text-blue-400 hover:bg-blue-500/10"
                          onClick={() => handleEditMinStock(item)}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {getStatusBadge(item.stockStatus)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="h-8 w-8 p-0 text-zinc-400 hover:text-white"
                          >
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="bg-zinc-950 border-zinc-800 text-zinc-200"
                        >
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link
                              to={`/productos/detalle/${item.productId}?tab=stock`}
                              className="w-full cursor-pointer focus:bg-zinc-800 focus:text-white"
                            >
                              Ver Detalle
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link
                              to={`/productos/editar/${item.productId}`}
                              className="w-full cursor-pointer focus:bg-zinc-800 focus:text-white"
                            >
                              Editar Producto
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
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

      {/* Edit Min Stock Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[425px] bg-zinc-950 border-zinc-800 text-zinc-200">
          <DialogHeader>
            <DialogTitle>Actualizar Stock Mínimo</DialogTitle>
            <DialogDescription className="text-zinc-500">
              {editingItem?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="minStock">Nuevo Stock Mínimo</Label>
              <Input
                id="minStock"
                type="number"
                value={newMinStock}
                onChange={(e) => setNewMinStock(e.target.value)}
                className="bg-zinc-900 border-zinc-700"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reason">Motivo</Label>
              <Textarea
                id="reason"
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Indica el motivo del cambio..."
                className="bg-zinc-900 border-zinc-700"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditModalOpen(false)}
              className="border-zinc-800 text-zinc-300 hover:bg-zinc-900"
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmEditMinStock}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isUpdating}
            >
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
