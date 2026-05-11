import { useState } from "react";
import {
  History,
  Search,
  Calendar,
  Filter,
  Download,
  Building2,
  ChevronRight,
  TrendingUp,
  Package,
  DollarSign,
  Briefcase,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format, subDays } from "date-fns";
import { es } from "date-fns/locale";

import { useGetSalesQuery } from "@/api/salesApi";
import { formatPrice } from "@/utils/formaPrice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DRLoading } from "@/components/DRLoading";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

export default function SalesHistory() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
    end: format(new Date(), "yyyy-MM-dd"),
  });

  const { data: salesData, isLoading } = useGetSalesQuery({
    limit: 20,
    page: currentPage,
    startDate: dateRange.start,
    endDate: dateRange.end,
    searchTerm: searchTerm.length >= 3 ? searchTerm : undefined,
  });

  const sales = salesData?.data?.sales || [];
  const pagination = {
    total: salesData?.total || 0,
    page: salesData?.page || 1,
    totalPages: salesData?.totalPages || 1,
  };

  const totalRevenue = salesData?.totalAmount || 0;
  const totalProfit = salesData?.totalProfit || 0;
  const totalQty = salesData?.totalQuantity || 0;

  if (isLoading) return <DRLoading />;

  if (!salesData?.ok && salesData !== undefined) {
    return (
      <div className="p-8 text-center text-zinc-500">
        Error al cargar el historial de ventas.
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 mb-2 font-black uppercase tracking-widest text-[10px]">
            Ventas / Auditoría
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Historial de <span className="text-[#dba100]">Ventas</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Registro inmutable de transacciones contables y rendimiento
            histórico.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-zinc-800 text-zinc-400 font-bold hover:bg-zinc-950"
          >
            <Download className="w-4 h-4 mr-2" /> Exportar Reporte
          </Button>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-emerald-500" />
              </div>
              <Badge className="bg-emerald-500/10 text-emerald-500 text-[8px] font-black">
                +18%
              </Badge>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Ingresos Totales
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {formatPrice(totalRevenue)}
            </h3>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Utilidad Estimada
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {formatPrice(totalProfit)}
            </h3>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-purple-500" />
              </div>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Volumen Despachado
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {totalQty.toLocaleString()} unid.
            </h3>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-amber-500" />
              </div>
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              Ticket Promedio
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {formatPrice(
                pagination.total > 0
                  ? totalRevenue / pagination.total
                  : 0,
              )}
            </h3>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-[#0a0a0a] border-zinc-900 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-[#dba100] transition-colors" />
            <Input
              placeholder="Buscar por código, cliente o negocio..."
              className="pl-10 bg-zinc-950 border-zinc-800 h-11"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-xl px-3 h-11">
              <Calendar className="w-4 h-4 text-zinc-500" />
              <input
                type="date"
                className="bg-transparent border-0 text-white text-xs font-bold focus:ring-0"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange({ ...dateRange, start: e.target.value })
                }
              />
              <span className="text-zinc-700">|</span>
              <input
                type="date"
                className="bg-transparent border-0 text-white text-xs font-bold focus:ring-0"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange({ ...dateRange, end: e.target.value })
                }
              />
            </div>
            <Button className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black h-11 rounded-xl uppercase tracking-widest px-6 text-xs">
              FILTRAR
            </Button>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-zinc-950/50">
              <TableRow className="border-zinc-900 hover:bg-transparent">
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 pl-8">
                  Fecha / ID
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12">
                  Cliente / Negocio
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right">
                  Items
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right">
                  Total Bruto
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right">
                  Utilidad
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 h-12 text-right pr-8">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-48 text-center bg-zinc-900/10"
                  >
                    <History className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                    <p className="text-zinc-500 font-bold uppercase tracking-widest text-sm">
                      No hay registros para este periodo
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                sales.map((sale) => (
                  <TableRow
                    key={sale._id}
                    className="border-zinc-900/50 hover:bg-zinc-900/10 transition-colors group"
                  >
                    <TableCell className="pl-8 py-5">
                      <div className="text-xs font-black text-white flex items-center gap-2">
                        {format(new Date(sale.saleDate), "dd MMM, yyyy", {
                          locale: es,
                        })}
                        {sale.isLegacy && (
                          <Badge variant="outline" className="text-[7px] border-zinc-800 text-zinc-500 py-0 px-1 font-black">LEGACY</Badge>
                        )}
                      </div>
                      <div className="text-[9px] text-zinc-600 font-bold uppercase mt-1">
                        ID: {sale._id.slice(-8)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4 text-zinc-600" />
                        </div>
                        <span className="text-xs font-bold text-zinc-200">
                          {sale.business?.legalName ||
                            sale.customer?.legalName ||
                            "Venta Directa"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-xs font-bold text-zinc-400">
                      {sale.totals?.quantity} unid.
                    </TableCell>
                    <TableCell className="text-right text-sm font-black text-white">
                      {formatPrice(sale.totals?.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-xs font-black text-emerald-500">
                        +{formatPrice(sale.totals?.profit)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-600 hover:text-white hover:bg-zinc-900 rounded-xl"
                        onClick={() =>
                          navigate(`/ventas/historial/${sale._id}`)
                        }
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination UI */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-zinc-900 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      className={cn("cursor-pointer", currentPage === 1 && "opacity-50 pointer-events-none")}
                    />
                  </PaginationItem>
                  
                  {[...Array(pagination.totalPages)].map((_, i) => {
                    const pageNum = i + 1;
                    // Mostrar solo algunas páginas si hay muchas
                    if (
                      pagination.totalPages > 7 &&
                      pageNum !== 1 &&
                      pageNum !== pagination.totalPages &&
                      Math.abs(pageNum - currentPage) > 1
                    ) {
                      if (Math.abs(pageNum - currentPage) === 2) {
                        return <PaginationItem key={pageNum}><span className="text-zinc-600">...</span></PaginationItem>;
                      }
                      return null;
                    }

                    return (
                      <PaginationItem key={pageNum}>
                        <PaginationLink
                          isActive={currentPage === pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className="cursor-pointer"
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}

                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                      className={cn("cursor-pointer", currentPage === pagination.totalPages && "opacity-50 pointer-events-none")}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
