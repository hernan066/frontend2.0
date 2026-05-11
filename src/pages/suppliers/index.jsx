import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGetSuppliersQuery,
  useDeleteSuppliersMutation,
  usePutSuppliersMutation,
} from "@/api/supplierApi";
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
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  Filter,
  Users,
  CheckCircle,
  XCircle,
  Calendar,
  Eye,
  Edit2,
  Power,
  Trash2,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";
import Swal from "sweetalert2";

// Toast Configuration
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

function MetricCard({
  title,
  value,
  change,
  icon: Icon,
  trend,
  subtext,
  highlight,
}) {
  const isPositive = change?.startsWith("+");

  return (
    <Card className="bg-zinc-950 border-zinc-800 text-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-zinc-400">
          {title}
        </CardTitle>
        <div className="bg-zinc-900 p-2 rounded-lg border border-zinc-800">
          <Icon
            className={
              highlight ? "h-4 w-4 text-primary" : "h-4 w-4 text-zinc-400"
            }
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change && (
          <div className="mt-4 flex items-center text-sm">
            <span
              className={
                isPositive
                  ? "text-primary font-medium mr-1"
                  : "text-red-500 font-medium mr-1"
              }
            >
              {change}
            </span>
            <span className="text-zinc-500">{subtext}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Suppliers() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [provinceFilter, setProvinceFilter] = useState("all");

  const { data: suppliersData, isLoading, error } = useGetSuppliersQuery();
  const [deleteSupplier] = useDeleteSuppliersMutation();
  const [updateSupplier] = usePutSuppliersMutation();

  // Metrics
  const metrics = useMemo(() => {
    if (!suppliersData?.data?.suppliers)
      return { total: 0, active: 0, inactive: 0, newThisMonth: 0 };
    const suppliers = suppliersData.data.suppliers;
    const total = suppliers.length;
    const active = suppliers.filter((s) => s.state).length;
    const inactive = total - active;

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newThisMonth = suppliers.filter(
      (s) => new Date(s.createdAt) >= firstDayOfMonth
    ).length;

    return { total, active, inactive, newThisMonth };
  }, [suppliersData]);

  // Filtering
  const filteredSuppliers = useMemo(() => {
    if (!suppliersData?.data?.suppliers) return [];
    let suppliers = suppliersData.data.suppliers;

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      suppliers = suppliers.filter(
        (s) =>
          s.businessName?.toLowerCase().includes(lower) ||
          s.cuit?.includes(lower) ||
          s.email?.toLowerCase().includes(lower)
      );
    }

    if (statusFilter !== "all") {
      const isActive = statusFilter === "active";
      suppliers = suppliers.filter((s) => s.state === isActive);
    }

    if (provinceFilter !== "all") {
      suppliers = suppliers.filter((s) => s.province === provinceFilter);
    }

    return suppliers;
  }, [suppliersData, searchTerm, statusFilter, provinceFilter]);

  // Unique provinces for filter
  const provinces = useMemo(() => {
    if (!suppliersData?.data?.suppliers) return [];
    const unique = [
      ...new Set(
        suppliersData.data.suppliers.map((s) => s.province).filter(Boolean)
      ),
    ];
    return unique.sort();
  }, [suppliersData]);

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: `Vas a eliminar al proveedor ${name}. Esta acción no se puede deshacer.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      background: "#09090b",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        await deleteSupplier(id).unwrap();
        Toast.fire({
          icon: "success",
          title: "Proveedor eliminado",
        });
      } catch (err) {
        Toast.fire({
          icon: "error",
          title: "Error al eliminar",
        });
      }
    }
  };

  const handleToggleState = async (id, currentState) => {
    try {
      await updateSupplier({ id, state: !currentState }).unwrap();
      Toast.fire({
        icon: "success",
        title: `Proveedor ${!currentState ? "activado" : "desactivado"}`,
      });
    } catch (err) {
      Toast.fire({
        icon: "error",
        title: "Error al cambiar estado",
      });
    }
  };

  if (isLoading) return <DRLoading />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
        <p>Error al cargar proveedores.</p>
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
          className="mt-4 border-zinc-800 text-zinc-400"
        >
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">
            Proveedores
          </h1>
          <p className="text-zinc-400">
            Gestión centralizada de la red de suministro y entidades
            comerciales.
          </p>
        </div>
        <Button
          className="bg-primary text-zinc-950 hover:bg-primary/90 font-bold"
          onClick={() => navigate("/proveedores/nuevo")}
        >
          <Plus className="mr-2 h-4 w-4" /> Nuevo proveedor
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Proveedores"
          value={metrics.total.toLocaleString()}
          change="+0%"
          subtext="este mes"
          icon={Users}
        />
        <MetricCard
          title="Activos"
          value={metrics.active.toLocaleString()}
          change="+5%"
          subtext="vs mes ant."
          icon={CheckCircle}
          highlight
        />
        <MetricCard
          title="Inactivos"
          value={metrics.inactive.toLocaleString()}
          change="-2%"
          subtext="vs mes ant."
          icon={XCircle}
        />
        <MetricCard
          title="Nuevos este mes"
          value={metrics.newThisMonth.toLocaleString()}
          change="+15%"
          subtext="vs mes ant."
          icon={Calendar}
        />
      </div>

      {/* Table Card */}
      <Card className="bg-zinc-950 border-zinc-800">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Buscar por razón social, CUIT o email..."
                className="pl-10 bg-zinc-900 border-zinc-800 text-white focus-visible:ring-primary"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <select
                className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-primary h-10 w-full md:w-40"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Estado: Todos</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
              <select
                className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-primary h-10 w-full md:w-40"
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value)}
              >
                <option value="all">Provincia: Todas</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                className="bg-zinc-900 border-zinc-800 text-zinc-400"
              >
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                <TableHead className="text-zinc-400 font-bold">
                  RAZÓN SOCIAL
                </TableHead>
                <TableHead className="text-zinc-400 font-bold">CUIT</TableHead>
                <TableHead className="text-zinc-400 font-bold">
                  EMAIL / TELÉFONO
                </TableHead>
                <TableHead className="text-zinc-400 font-bold">
                  UBICACIÓN
                </TableHead>
                <TableHead className="text-zinc-400 font-bold text-center">
                  ESTADO
                </TableHead>
                <TableHead className="text-zinc-400 font-bold text-right">
                  ACCIONES
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-zinc-500"
                  >
                    No se encontraron proveedores.
                  </TableCell>
                </TableRow>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <TableRow
                    key={supplier._id}
                    className="border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                  >
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-zinc-100">
                          {supplier.businessName}
                        </span>
                        <span className="text-xs text-zinc-500">
                          Categoría: Suministros
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {supplier.cuit}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center text-xs text-zinc-300">
                          <Mail className="h-3 w-3 mr-2 text-zinc-500" />
                          {supplier.email}
                        </div>
                        <div className="flex items-center text-xs text-zinc-500">
                          <Phone className="h-3 w-3 mr-2 text-zinc-500" />
                          {supplier.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-xs text-zinc-300 bg-zinc-900/50 w-fit px-2 py-1 rounded border border-zinc-800">
                        <MapPin className="h-3 w-3 mr-2 text-primary" />
                        <span>
                          {supplier.city}, {supplier.province}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        className={
                          supplier.state
                            ? "bg-primary/20 text-primary border-primary/30 hover:bg-primary/30"
                            : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-700"
                        }
                      >
                        {supplier.state ? "ACTIVO" : "INACTIVO"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800"
                          onClick={() =>
                            navigate(`/proveedores/detalle/${supplier._id}`)
                          }
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800"
                          onClick={() =>
                            navigate(`/proveedores/editar/${supplier._id}`)
                          }
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-8 w-8 ${
                            supplier.state ? "text-primary" : "text-zinc-400"
                          } hover:text-white hover:bg-zinc-800`}
                          onClick={() =>
                            handleToggleState(supplier._id, supplier.state)
                          }
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-400 hover:text-red-500 hover:bg-zinc-800"
                          onClick={() =>
                            handleDelete(supplier._id, supplier.businessName)
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
        {/* Pagination placeholder */}
        <div className="p-4 border-t border-zinc-800 flex justify-between items-center bg-zinc-950/50 rounded-b-lg">
          <span className="text-sm text-zinc-500">
            Mostrando 1 a {filteredSuppliers.length} de{" "}
            {filteredSuppliers.length} proveedores
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              className="bg-zinc-900 border-zinc-800 text-zinc-500 w-8 p-0"
              disabled
            >
              1
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
