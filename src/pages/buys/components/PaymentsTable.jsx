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
import { Input } from "@/components/ui/input";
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
import { Eye, Search, Filter, X } from "lucide-react";
import { format, startOfDay, endOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { DRLoading } from "@/components/DRLoading";
import { cn } from "@/lib/utils";
import { formatPrice as originalFormatPrice } from "@/utils/formaPrice";

const formatPrice = (val) => originalFormatPrice(val || 0);

export function PaymentsTable({ payments, isLoading }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });

  const [methodFilter, setMethodFilter] = useState("all");

  const itemsPerPage = 10;

  if (isLoading) return <DRLoading />;

  const paymentsList =
    payments?.data || (Array.isArray(payments) ? payments : []) || [];

  // Filter Logic
  const filteredPayments = paymentsList.filter((payment) => {
    // 1. Search (Supplier, Reference, Method)
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      payment.reference?.toLowerCase().includes(searchLower) ||
      payment.paymentMethod?.toLowerCase().includes(searchLower) ||
      payment.supplier?.name?.toLowerCase().includes(searchLower) ||
      payment.supplier?.businessName?.toLowerCase().includes(searchLower);

    // 2. Date Range
    let matchesDate = true;
    if (dateRange?.from) {
      const paymentDate = new Date(payment.date);
      const start = startOfDay(dateRange.from);
      const end = dateRange.to
        ? endOfDay(dateRange.to)
        : endOfDay(dateRange.from);

      matchesDate = paymentDate >= start && paymentDate <= end;
    }

    // 3. Method
    const matchesMethod =
      methodFilter === "all" || payment.paymentMethod === methodFilter;

    return matchesSearch && matchesDate && matchesMethod;
  });

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);

  const currentPayments = filteredPayments.slice(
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
    setMethodFilter("all");
    setCurrentPage(1);
    setIsFilterOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
        <div className="flex flex-1 gap-4 w-full md:w-auto items-center">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar pago..."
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
                {(dateRange?.from ? 1 : 0) + (methodFilter !== "all" ? 1 : 0) >
                  0 && (
                  <Badge
                    variant="secondary"
                    className="ml-2 bg-primary/20 text-primary hover:bg-primary/30"
                  >
                    {(dateRange?.from ? 1 : 0) +
                      (methodFilter !== "all" ? 1 : 0)}
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] bg-zinc-950 border-zinc-800 text-zinc-200">
              <DialogHeader>
                <DialogTitle>Filtrar Pagos</DialogTitle>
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
                    Método de Pago
                  </label>
                  <Select value={methodFilter} onValueChange={setMethodFilter}>
                    <SelectTrigger className="bg-zinc-900 border-zinc-800">
                      <SelectValue placeholder="Todos los métodos" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-200">
                      <SelectItem value="all">Todos los métodos</SelectItem>
                      <SelectItem value="Efectivo">Efectivo</SelectItem>
                      <SelectItem value="Banco">Banco</SelectItem>
                      <SelectItem value="Transferencia">
                        Transferencia
                      </SelectItem>
                      <SelectItem value="Tarjeta">Tarjeta</SelectItem>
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

          {(searchTerm || dateRange?.from || methodFilter !== "all") && (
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

      <div className="rounded-md border border-zinc-800 bg-zinc-950">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
              <TableHead className="text-zinc-400">Fecha Pago</TableHead>
              <TableHead className="text-zinc-400">Proveedor</TableHead>
              <TableHead className="text-zinc-400">Método</TableHead>
              <TableHead className="text-zinc-400 text-right">Monto</TableHead>
              <TableHead className="text-zinc-400 text-center">
                Referencia
              </TableHead>
              <TableHead className="text-zinc-400 text-right">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentPayments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-zinc-500"
                >
                  {searchTerm || dateRange?.from || methodFilter !== "all"
                    ? "No se encontraron pagos con los filtros aplicados."
                    : "No hay pagos registrados."}
                </TableCell>
              </TableRow>
            ) : (
              currentPayments.map((payment) => (
                <TableRow
                  key={payment._id || payment.id}
                  className="border-zinc-800 hover:bg-zinc-900/50"
                >
                  <TableCell className="text-zinc-300">
                    {payment.date
                      ? format(new Date(payment.date), "dd MMM yyyy", {
                          locale: es,
                        })
                      : "-"}
                  </TableCell>
                  <TableCell className="font-medium text-zinc-200">
                    {payment.supplier?.businessName ||
                      payment.supplier?.name ||
                      "Desconocido"}
                  </TableCell>
                  <TableCell className="text-zinc-400 capitalize">
                    <Badge
                      variant="outline"
                      className="text-zinc-400 border-zinc-700"
                    >
                      {payment.paymentMethod || "Efectivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold text-primary">
                    {formatPrice(payment.amount)}
                  </TableCell>
                  <TableCell className="text-center text-zinc-500 font-mono text-xs">
                    {payment.reference || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="h-8 w-8 text-zinc-400 hover:text-white"
                    >
                      <Link to={`/compras/pagos/${payment._id || payment.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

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
