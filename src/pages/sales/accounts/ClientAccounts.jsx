import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Users,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Filter,
  DollarSign,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { DRLoading } from "@/components/DRLoading";
import { useGetAccountsQuery } from "@/api/clientAccountApi";
import { formatPrice } from "@/utils/formaPrice";

export default function ClientAccounts() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [filters, setFilters] = useState({
    sortField: "balance", // Default to balance
    sortOrder: "desc",
    filterType: "all",
  });

  const { data, isLoading } = useGetAccountsQuery({
    search: searchTerm,
    page,
    limit,
    ...filters,
  });

  const accounts = data?.accounts || [];
  const totalDebt = data?.globalDebt || 0;
  const globalUncollectibleDebt = data?.globalUncollectibleDebt || 0;
  const debtorCount = data?.debtorCount || 0;
  const totalSalesAll = data?.totalSalesAll || 0;
  const totalCollectedAll = data?.totalCollectedAll || 0;

  // Real collection efficiency: (Received / Sold) * 100
  const collectionEfficiency = totalSalesAll > 0 
    ? (totalCollectedAll / totalSalesAll) * 100 
    : 0;
  
  // Total pages and pagination info from root
  const pagination = {
    total: data?.total || 0,
    totalPages: data?.pages || 1
  };

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header Unificado */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 mb-2 font-black uppercase tracking-widest text-[10px]">
            Ventas / Finanzas
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Cuentas <span className="text-[#dba100]">Corrientes</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Gestión centralizada de créditos, deudas y cobranzas.
          </p>
        </div>
      </div>

      {/* KPI Cards Section (Imported from SalesPayments) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <DollarSign className="w-16 h-16 text-[#dba100]" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
              Total por Cobrar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">
              {formatPrice(totalDebt)}
            </div>
            <p className="text-[10px] text-zinc-600 mt-2 font-bold uppercase tracking-widest">
              Deuda Exigible Total
            </p>
          </CardContent>
          <div className="h-1 w-full bg-[#dba100]/20 absolute bottom-0">
            <div className="h-full bg-[#dba100] w-2/3" />
          </div>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
              Clientes Deudores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">{debtorCount}</div>
            <p className="text-[10px] text-blue-500 mt-2 font-bold uppercase tracking-widest">
              Cuentas con saldo pendiente
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl border-l-4 border-l-red-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
              Deuda Incobrable
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">
              {formatPrice(globalUncollectibleDebt)}
            </div>
            <p className="text-[10px] text-zinc-600 mt-2 font-bold uppercase tracking-widest">
              Total Histórico Perdido
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Table: Client List */}
      <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
        <CardHeader className="flex flex-col md:flex-row items-center justify-between border-b border-zinc-900/50 pb-6">
          <CardTitle className="text-white font-bold flex items-center gap-2">
            <Users className="size-5 text-[#dba100]" /> Listado de Clientes
          </CardTitle>
          <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
            <div className="relative flex-1 md:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500" />
              <Input
                placeholder="Buscar por nombre, alias..."
                className="pl-10 bg-zinc-950 border-zinc-800 text-white focus:border-[#dba100]"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1); // Reset page on search
                }}
              />
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 h-10"
                >
                  <Filter className="mr-2 h-4 w-4" /> Filtros
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-[#0a0a0a] border-zinc-900 text-white">
                <DialogHeader>
                  <DialogTitle>Filtrar Cuentas</DialogTitle>
                  <DialogDescription>
                    Ajusta los filtros para encontrar lo que buscas.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="sort">Ordenar por</Label>
                    <Select
                      value={filters.sortField}
                      onValueChange={(val) =>
                        setFilters((prev) => ({ ...prev, sortField: val }))
                      }
                    >
                      <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white">
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="createdAt">
                          Fecha de Creación
                        </SelectItem>
                        <SelectItem value="legalName">Nombre Legal</SelectItem>
                        <SelectItem value="totalSales">
                          Ventas Totales
                        </SelectItem>
                        <SelectItem value="totalPayments">
                          Pagos Totales
                        </SelectItem>
                        <SelectItem value="balance">Saldo (Deuda)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="order">Dirección</Label>
                    <Select
                      value={filters.sortOrder}
                      onValueChange={(val) =>
                        setFilters((prev) => ({ ...prev, sortOrder: val }))
                      }
                    >
                      <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white">
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asc">
                          Ascendente (A-Z / Menor a Mayor)
                        </SelectItem>
                        <SelectItem value="desc">
                          Descendente (Z-A / Mayor a Menor)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Estado Financiero</Label>
                    <Select
                      value={filters.filterType}
                      onValueChange={(val) =>
                        setFilters((prev) => ({ ...prev, filterType: val }))
                      }
                    >
                      <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white">
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="debt">
                          Con Deuda (Deudores)
                        </SelectItem>
                        <SelectItem value="solvent">
                          Sin Deuda / A Favor
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setFilters({
                        sortField: "createdAt",
                        sortOrder: "desc",
                        filterType: "all",
                      })
                    }
                    className="border-zinc-800 text-zinc-400 hover:text-white"
                  >
                    Limpiar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-zinc-950/50">
              <TableRow className="border-zinc-900/50 hover:bg-transparent">
                <TableHead className="text-zinc-500 font-black text-[10px] uppercase tracking-wider h-12 pl-6">
                  Cliente
                </TableHead>
                <TableHead className="text-zinc-500 font-black text-[10px] uppercase tracking-wider h-12">
                  Ventas Totales
                </TableHead>
                <TableHead className="text-zinc-500 font-black text-[10px] uppercase tracking-wider h-12">
                  Pagos Totales
                </TableHead>
                <TableHead className="text-zinc-500 font-black text-[10px] uppercase tracking-wider h-12">
                  D. Incobrable
                </TableHead>
                <TableHead className="text-zinc-500 font-black text-[10px] uppercase tracking-wider h-12 text-right">
                  Saldo (Deuda)
                </TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    <DRLoading />
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && accounts.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-zinc-500 text-xs"
                  >
                    No se encontraron cuentas
                  </TableCell>
                </TableRow>
              )}
              {accounts.map((acc) => (
                <TableRow
                  key={acc._id}
                  className="border-zinc-900/50 hover:bg-zinc-900/30 group cursor-pointer transition-colors"
                  onClick={() => navigate(`/ventas/cuentas/${acc._id}`)}
                >
                  <TableCell className="pl-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-white font-bold text-sm group-hover:text-[#dba100] transition-colors">
                        {acc.legalName || "Sin Nombre"}
                      </span>
                      {acc.alias && (
                        <span className="text-zinc-500 text-[10px] font-medium mt-0.5">
                          {acc.alias}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-400 text-xs tabular-nums font-medium">
                    {formatPrice(acc.totalSales)}
                  </TableCell>
                  <TableCell className="text-zinc-400 text-xs tabular-nums font-medium">
                    {formatPrice(acc.totalPayments)}
                  </TableCell>
                  <TableCell className="text-zinc-500 text-xs tabular-nums font-bold">
                    {acc.uncollectibleDebt > 0 ? formatPrice(acc.uncollectibleDebt) : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-black px-2 py-0.5 tracking-wide uppercase ${
                        acc.balance > 0
                          ? "bg-red-500/10 text-red-500 border-red-500/20"
                          : acc.balance < 0
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                            : "bg-zinc-500/10 text-zinc-500 border-zinc-500/20"
                      }`}
                    >
                      {acc.balance > 0
                        ? "Debe "
                        : acc.balance < 0
                          ? "Favor "
                          : "Al día "}
                      {acc.balance !== 0 && formatPrice(Math.abs(acc.balance))}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-zinc-600 group-hover:text-white"
                    >
                      <ArrowRight className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-900 bg-zinc-950/30">
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                Mostrando {accounts.length} de {pagination.total} clientes
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 w-8 p-0 border-zinc-800 bg-transparent text-zinc-400 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1 mx-2">
                  <span className="text-xs font-black text-[#dba100]">{page}</span>
                  <span className="text-xs text-zinc-600 font-bold">de {pagination.totalPages}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="h-8 w-8 p-0 border-zinc-800 bg-transparent text-zinc-400 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
