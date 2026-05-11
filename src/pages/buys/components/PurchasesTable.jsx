import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Eye,
  AlertCircle,
  Search,
  Filter,
  X,
  LayoutGrid,
  List,
  Truck,
  FileText,
} from "lucide-react";
import { format, startOfDay, endOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { DRLoading } from "@/components/DRLoading";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { BUY_STATUS } from "@/data/buyStatus";
import { formatPrice as originalFormatPrice } from "@/utils/formaPrice";

const formatPrice = (val) => originalFormatPrice(val || 0);

const getReceiptStatusLabel = (status) => {
  switch (status) {
    case "COMPLETE":
      return "Completado";
    case "PARTIAL":
      return "Parcial";
    case "NONE":
      return "No recibido";
    default:
      return status;
  }
};

const getReceiptStatusColor = (status) => {
  switch (status) {
    case "COMPLETE":
      return "success";
    case "PARTIAL":
      return "warning";
    case "NONE":
      return "error";
    default:
      return "light";
  }
};

export function PurchasesTable({ buys, isLoading }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table");

  const itemsPerPage = 10;

  if (isLoading) return <DRLoading />;

  const buysList = buys?.data || (Array.isArray(buys) ? buys : []);

  // Filter Logic
  const filteredBuys = buysList.filter((buy) => {
    // 1. Search (Supplier, Invoice)
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      buy.invoiceNumber?.toLowerCase().includes(searchLower) ||
      buy.reference?.toLowerCase().includes(searchLower) ||
      buy.supplier?.name?.toLowerCase().includes(searchLower) ||
      buy.supplier?.businessName?.toLowerCase().includes(searchLower);

    // 2. Date Range
    let matchesDate = true;
    if (dateRange?.from) {
      const buyDate = new Date(buy.date);
      const start = startOfDay(dateRange.from);
      const end = dateRange.to
        ? endOfDay(dateRange.to)
        : endOfDay(dateRange.from);

      matchesDate = buyDate >= start && buyDate <= end;
    }

    // 3. Payment Status
    const totalPayments =
      buy.payments?.reduce((acc, p) => acc + p.amount, 0) || 0;
    const currentBalance = (buy.total || 0) - totalPayments;

    let matchesStatus = true;
    if (statusFilter === "paid") matchesStatus = currentBalance <= 0;
    else if (statusFilter === "pending") matchesStatus = currentBalance > 0;

    return matchesSearch && matchesDate && matchesStatus;
  });

  const totalPages = Math.ceil(filteredBuys.length / itemsPerPage);

  const currentBuys = filteredBuys.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setDateRange({ from: undefined, to: undefined });
    setStatusFilter("all");
    setCurrentPage(1);
    setIsFilterOpen(false);
  };

  const getStatusBadge = (status, balance) => {
    let config;
    if (status === "PAID") {
      config = BUY_STATUS.PAID;
    }
    if (status === "PENDING") {
      config = BUY_STATUS.PENDING;
    }
    if (status === "PARTIAL") {
      config = BUY_STATUS.PARTIAL;
    }
    return (
      <Badge
        variant={config.variant}
        className={cn("capitalize", config.color)}
      >
        {config.label}
      </Badge>
    );
  };

  const getReceiptBadge = (status) => {
    const label = getReceiptStatusLabel(status);
    const colorType = getReceiptStatusColor(status);

    const colors = {
      success: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      error: "bg-red-500/10 text-red-500 border-red-500/20",
      light: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
    };

    return (
      <Badge
        className={cn(
          "capitalize font-medium",
          colors[colorType] || colors.light
        )}
      >
        {label}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
        <div className="flex flex-1 gap-4 w-full md:w-auto items-center">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar factura o proveedor..."
              className="pl-9 bg-zinc-950 border-zinc-800"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>

          <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-900",
                  dateRange?.from && "border-primary text-primary"
                )}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filtros
                {(dateRange?.from ? 1 : 0) + (statusFilter !== "all" ? 1 : 0) >
                  0 && (
                  <Badge
                    variant="secondary"
                    className="ml-2 bg-primary/20 text-primary hover:bg-primary/30"
                  >
                    {(dateRange?.from ? 1 : 0) +
                      (statusFilter !== "all" ? 1 : 0)}
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] bg-zinc-950 border-zinc-800 text-zinc-200">
              <DialogHeader>
                <DialogTitle>Filtrar Compras</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">
                    Rango de Fechas
                  </label>
                  <div className="border border-zinc-800 rounded-md p-2 flex justify-center bg-zinc-900/50">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                      locale={es}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">
                    Estado de Pago
                  </label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="bg-zinc-900 border-zinc-800">
                      <SelectValue placeholder="Todos los estados" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-200">
                      <SelectItem value="all">Todos los estados</SelectItem>
                      <SelectItem value="paid">Pagados</SelectItem>
                      <SelectItem value="pending">
                        Pendientes de Pago
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                  className="mr-auto text-zinc-400 hover:text-white"
                >
                  Limpiar Filtros
                </Button>
                <Button
                  onClick={() => setIsFilterOpen(false)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Aplicar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {(searchTerm || dateRange?.from || statusFilter !== "all") && (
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
        <div>
          <Tabs value={viewMode} onValueChange={setViewMode} className="w-auto">
            <TabsList className="bg-zinc-950 border border-zinc-800">
              <TabsTrigger
                value="table"
                className="data-[state=active]:bg-zinc-800"
              >
                <List className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger
                value="cards"
                className="data-[state=active]:bg-zinc-800"
              >
                <LayoutGrid className="h-4 w-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Content */}
      {viewMode === "table" ? (
        <div className="rounded-md border border-zinc-800 bg-zinc-950">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                <TableHead className="text-zinc-400">Cód. Compra</TableHead>
                <TableHead className="text-zinc-400">Proveedor</TableHead>
                <TableHead className="text-zinc-400">
                  Fecha programada
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Estado Pago
                </TableHead>
                <TableHead className="text-zinc-400 text-center">
                  Recepción
                </TableHead>
                <TableHead className="text-zinc-400 text-right">
                  Total
                </TableHead>
                <TableHead className="text-zinc-400 text-right">
                  Saldo
                </TableHead>
                <TableHead className="text-zinc-400 text-right">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentBuys.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-zinc-500"
                  >
                    {searchTerm || dateRange?.from || statusFilter !== "all"
                      ? "No se encontraron compras con los filtros aplicados."
                      : "No hay compras registradas."}
                  </TableCell>
                </TableRow>
              ) : (
                currentBuys.map((buy) => {
                  const totalPayments =
                    buy.payments?.reduce((acc, p) => acc + p.amount, 0) || 0;
                  const currentBalance = (buy.total || 0) - totalPayments;

                  return (
                    <TableRow
                      key={buy._id || buy.id}
                      className="border-zinc-800 hover:bg-zinc-900/50"
                    >
                      <TableCell className="text-zinc-400 font-mono text-xs">
                        {buy.code}
                      </TableCell>
                      <TableCell className="font-medium text-zinc-200">
                        {buy.supplier?.businessName ||
                          buy.supplier?.name ||
                          "Desconocido"}
                      </TableCell>
                      <TableCell className="text-zinc-300">
                        {buy.date
                          ? format(new Date(buy.date), "dd MMM yyyy", {
                              locale: es,
                            })
                          : "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        {getStatusBadge(buy.status)}
                      </TableCell>
                      <TableCell className="text-center">
                        {getReceiptBadge(buy.receiptStatus)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-zinc-200">
                        {formatPrice(buy.total)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-medium",
                          currentBalance > 0
                            ? "text-red-400"
                            : "text-emerald-400"
                        )}
                      >
                        {formatPrice(currentBalance)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {currentBalance > 0 && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    asChild
                                    className="h-8 w-8 text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10"
                                  >
                                    <Link
                                      to={`/compras/pagos/registrar-pago/${
                                        buy._id || buy.id
                                      }`}
                                    >
                                      <AlertCircle className="h-4 w-4" />
                                    </Link>
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
                                  <p>Registrar Pago</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                          {(buy.receiptStatus === "NONE" ||
                            buy.receiptStatus === "PARTIAL") && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    asChild
                                    className="h-8 w-8 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10"
                                  >
                                    <Link
                                      to={`/compras/recepciones/nueva/${
                                        buy._id || buy.id
                                      }`}
                                    >
                                      <Truck className="h-4 w-4" />
                                    </Link>
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
                                  <p>Recibir Mercadería</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            className="h-8 w-8 text-zinc-400 hover:text-white"
                          >
                            <Link to={`/compras/detalle/${buy._id || buy.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentBuys.length === 0 ? (
            <div className="col-span-full h-24 flex items-center justify-center text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
              {searchTerm || dateRange?.from || statusFilter !== "all"
                ? "No se encontraron compras con los filtros aplicados."
                : "No hay compras registradas."}
            </div>
          ) : (
            currentBuys.map((buy) => {
              const totalPayments =
                buy.payments?.reduce((acc, p) => acc + p.amount, 0) || 0;
              const currentBalance = (buy.total || 0) - totalPayments;

              return (
                <Card
                  key={buy._id || buy.id}
                  className="bg-zinc-950 border-zinc-800 hover:border-zinc-700 transition-colors"
                >
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] text-zinc-500">
                        {buy.invoiceNumber || buy.reference || "S/Ref"}
                      </p>
                      <CardTitle className="text-lg font-bold text-zinc-100">
                        {buy.supplier?.businessName ||
                          buy.supplier?.name ||
                          "Desconocido"}
                      </CardTitle>
                    </div>
                    {getStatusBadge(null, currentBalance)}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <div className="p-1.5 rounded-md bg-zinc-900">
                        <FileText className="h-3 w-3" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-semibold text-zinc-500">
                          Fecha de Compra
                        </p>
                        <p>
                          {buy.date
                            ? format(new Date(buy.date), "dd MMM yyyy", {
                                locale: es,
                              })
                            : "-"}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {buy.items?.slice(0, 3).map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between text-xs text-zinc-400"
                        >
                          <span className="truncate max-w-[200px]">
                            {item.quantity}x {item?.nameSnapshot || "Producto"}
                          </span>
                          <span className="font-mono">
                            {formatPrice(item.unitCost * item.quantity)}
                          </span>
                        </div>
                      ))}
                      {buy.items?.length > 3 && (
                        <div className="flex justify-between items-center pt-1 border-t border-zinc-900">
                          <span className="text-[10px] text-zinc-500 italic">
                            + {buy.items.length - 3} items más
                          </span>
                          <Button
                            variant="link"
                            size="sm"
                            asChild
                            className="h-auto p-0 text-[10px] text-zinc-400 hover:text-white"
                          >
                            <Link to={`/compras/detalle/${buy._id || buy.id}`}>
                              ver todo
                            </Link>
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-zinc-800">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold text-zinc-500">
                          Saldo Pendiente
                        </span>
                        <span
                          className={cn(
                            "text-sm font-bold",
                            currentBalance > 0
                              ? "text-red-500"
                              : "text-emerald-500"
                          )}
                        >
                          {formatPrice(currentBalance)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold text-zinc-500">
                          Precio Total
                        </span>
                        <span className="text-xl font-bold text-primary">
                          {formatPrice(buy.total)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-col gap-2 pt-0">
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <Button
                        variant="secondary"
                        size="sm"
                        asChild
                        className="bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
                      >
                        <Link to={`/compras/detalle/${buy._id || buy.id}`}>
                          DETALLE
                        </Link>
                      </Button>
                      {currentBalance > 0 ? (
                        <Button
                          size="sm"
                          asChild
                          className="bg-primary hover:bg-primary/90 text-primary-foreground"
                        >
                          <Link
                            to={`/compras/pagos/registrar-pago/${
                              buy._id || buy.id
                            }`}
                          >
                            PAGAR
                          </Link>
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          disabled
                          className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 cursor-default"
                        >
                          PAGADO
                        </Button>
                      )}
                    </div>
                    {(buy.receiptStatus === "NONE" ||
                      buy.receiptStatus === "PARTIAL") && (
                      <Button
                        size="sm"
                        asChild
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Link
                          to={`/compras/recepciones/nueva/${buy._id || buy.id}`}
                        >
                          <Truck className="mr-2 h-4 w-4" /> RECIBIR MERCADERÍA
                        </Link>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination>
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

            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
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
                          ? "bg-zinc-100 text-zinc-900 font-bold"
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
