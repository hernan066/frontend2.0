import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  Factory,
  CheckCircle,
  FileEdit,
  DollarSign,
  Plus,
  Search,
  Eye,
  Settings,
  Calendar as CalendarIcon,
} from "lucide-react";

import { useGetManufacturingOrdersQuery } from "@/api/manufacturingOrderApi";
import { formatPrice } from "@/utils/formaPrice";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

const formatDate = (dateString) => {
  if (!dateString) return "-";
  return format(new Date(dateString), "dd/MM/yyyy", { locale: es });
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
      return "default"; // or custom class for success
    case "CANCELLED":
      return "destructive";
    default:
      return "outline";
  }
};

const Manufacturing = () => {
  const navigate = useNavigate();

  // State for filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  // API Query
  const { data, isLoading } = useGetManufacturingOrdersQuery({
    limit: 100,
    page: 1,
  });

  const orders = data?.data || [];

  // Client-side filtering
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.code?.toLowerCase().includes(search.toLowerCase()) ||
        order.outputs?.some((o) =>
          o.product?.name?.toLowerCase().includes(search.toLowerCase()),
        );

      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      let matchesDate = true;
      if (dateFilter) {
        const orderDate = new Date(order.productionDate || order.createdAt)
          .toISOString()
          .split("T")[0];
        matchesDate = orderDate >= dateFilter;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, search, statusFilter, dateFilter]);

  // Statistics Calculation
  const stats = useMemo(() => {
    const total = filteredOrders.length;
    const executed = filteredOrders.filter(
      (o) => o.status === "EXECUTED",
    ).length;
    const drafts = filteredOrders.filter((o) => o.status === "DRAFT").length;
    const inProgress = 0;

    let totalCost = 0;
    let totalUnits = 0;
    filteredOrders.forEach((o) => {
      if (o.status === "EXECUTED") {
        totalCost += o.totalOutputCost || 0;
        totalUnits +=
          o.outputs?.reduce((acc, out) => acc + (out.quantity || 0), 0) || 0;
      }
    });

    const avgCost = totalUnits > 0 ? totalCost / totalUnits : 0;

    return {
      productions: total,
      executed: executed,
      drafts: drafts,
      inProgress: inProgress,
      avgCostPerUnit: avgCost,
    };
  }, [filteredOrders]);

  const getOutputsSummary = (outputs) => {
    if (!outputs || outputs.length === 0) return "-";
    if (outputs.length === 1)
      return `${outputs[0].quantity} ${outputs[0].product?.name || "Unknown"}`;
    return `${outputs.length} productos`;
  };

  const getInputsSummary = (inputs) => {
    if (!inputs || inputs.length === 0) return "-";
    if (inputs.length === 1)
      return `${inputs[0].quantity} ${inputs[0].product?.name || "Unknown"}`;
    return `${inputs.length} insumos`;
  };

  return (
    <div className="flex w-full flex-col gap-6 p-4 md:p-8 space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Órdenes de Producción
          </h1>
          <p className="text-muted-foreground">
            Gestión de manufactura y producción
          </p>
        </div>
        <Button onClick={() => navigate("/manufactura/nueva")}>
          <Plus className="mr-2 h-4 w-4" />
          NUEVA PRODUCCIÓN
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Registros
            </CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.productions}</div>
            <p className="text-xs text-muted-foreground">órdenes listadas</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ejecutadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.executed}</div>
            <p className="text-xs text-muted-foreground">finalizadas</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Borradores</CardTitle>
            <FileEdit className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.drafts}</div>
            <p className="text-xs text-muted-foreground">pendientes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Costo Unit. Prom.
            </CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(stats.avgCostPerUnit)}
            </div>
            <p className="text-xs text-muted-foreground">sobre ejecutadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por código o producto..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="w-full md:w-[200px]">
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            <div className="w-full md:w-[200px]">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="DRAFT">Borrador</SelectItem>
                  <SelectItem value="EXECUTED">Ejecutada</SelectItem>
                  <SelectItem value="CANCELLED">Cancelada</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead>Insumos</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-[100px]" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-[80px]" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-[80px]" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-[150px]" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-[150px]" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-[100px]" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-8 w-8 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No se encontraron órdenes de producción
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow
                    key={order._id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() =>
                      navigate(`/manufactura/detalle/${order._id}`)
                    }
                  >
                    <TableCell className="font-mono font-medium">
                      {order.code}
                    </TableCell>
                    <TableCell>
                      {formatDate(order.productionDate || order.createdAt)}
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell
                      title={order.outputs
                        ?.map((o) => `${o.quantity} ${o.product?.name}`)
                        .join(", ")}
                    >
                      {getOutputsSummary(order.outputs)}
                    </TableCell>
                    <TableCell
                      title={order.inputs
                        ?.map((i) => `${i.quantity} ${i.product?.name}`)
                        .join(", ")}
                    >
                      {getInputsSummary(order.inputs)}
                    </TableCell>
                    <TableCell>
                      {order.createdBy
                        ? `${order.createdBy.name} ${order.createdBy.lastName}`
                        : "Sistema"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/manufactura/detalle/${order._id}`);
                        }}
                      >
                        {order.status === "DRAFT" ? (
                          <>
                            GESTIONAR <Settings className="ml-2 h-4 w-4" />
                          </>
                        ) : (
                          <>
                            VER <Eye className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Manufacturing;
