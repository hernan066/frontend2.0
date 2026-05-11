import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useGetUsersQuery } from "@/api/userApi";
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  MoreHorizontal,
  Plus,
  Search,
  Users,
  UserPlus,
  UserCheck,
  TrendingUp,
} from "lucide-react";
import Swal from "sweetalert2";

export default function ListUsers() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useGetUsersQuery();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [activeTab, setActiveTab] = useState("all"); // all, employee, client

  // --- Metrics Calculation ---
  const metrics = useMemo(() => {
    if (!data?.data?.users) return { total: 0, new: 0, active: 0, growth: 0 };
    const users = data.data.users;
    const total = users.length;

    // New users in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const newUsers = users.filter(
      (u) => new Date(u.createdAt) > thirtyDaysAgo
    ).length;

    // Active users (state === true)
    const active = users.filter((u) => u.clerkId).length;

    // Growth calculation (mock logic or simple percentage of new users)
    const growth = total > 0 ? ((newUsers / total) * 100).toFixed(1) : 0;

    return { total, new: newUsers, active, growth };
  }, [data]);

  // --- Filtering & Pagination ---
  const filteredUsers = useMemo(() => {
    if (!data?.data?.users) return [];
    let users = data.data.users;

    // Tab Filter
    if (activeTab === "employee") {
      users = users.filter((u) => u.role?.type === "employee");
    } else if (activeTab === "client") {
      users = users.filter((u) => u.role?.type === "client");
    }

    // Search Filter
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      users = users.filter(
        (u) =>
          u.name?.toLowerCase().includes(lower) ||
          u.lastName?.toLowerCase().includes(lower) ||
          u.email?.toLowerCase().includes(lower)
      );
    }
    return users;
  }, [data, activeTab, searchTerm]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ""}${
      lastName?.charAt(0) || ""
    }`.toUpperCase();
  };

  if (isLoading) return <DRLoading />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
        <p>Error al cargar usuarios.</p>
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
          className="mt-4"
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
            Usuarios
          </h1>
          <p className="text-zinc-400">
            Administra los accesos y roles de tu plataforma.
          </p>
        </div>
        <Button
          className="bg-primary text-zinc-950 hover:bg-primary/90 font-bold"
          onClick={() => navigate("/usuarios/nuevo")}
        >
          <Plus className="mr-2 h-4 w-4" /> Nuevo Usuario
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Usuarios"
          value={metrics.total}
          icon={Users}
          description="Total registrados"
          trend="+12.5% vs mes anterior"
          trendUp={true}
        />
        <MetricCard
          title="Nuevos Clientes"
          value={metrics.new}
          icon={UserPlus}
          description="Últimos 30 días"
          trend="-5% vs semana anterior"
          trendUp={false}
        />
        <MetricCard
          title="Usuarios Activos"
          value={metrics.active}
          icon={UserCheck}
          description="Estado habilitado"
          trend="Alta demanda actual"
          trendUp={true}
          trendIcon={true}
        />
        <MetricCard
          title="Tasa Crecimiento"
          value={`${metrics.growth}%`}
          icon={TrendingUp}
          description="Crecimiento mensual"
          trend="Cumple proyecciones"
          trendUp={true} // Logic could be dynamic
          highlight={true}
        />
      </div>

      {/* Main Content (Tabs + Table) */}
      <Tabs defaultValue="all" onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
          <TabsList className="bg-zinc-900 border-zinc-800">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="employee">Empleados</TabsTrigger>
            <TabsTrigger value="client">Clientes</TabsTrigger>
          </TabsList>

          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar..."
              className="pl-9 w-full sm:w-[300px] bg-zinc-950 border-zinc-800 focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Card className="bg-zinc-950 border-zinc-800">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                  <TableHead className="text-zinc-400">USUARIO</TableHead>
                  <TableHead className="text-zinc-400">TELÉFONO</TableHead>
                  <TableHead className="text-zinc-400">ESTADO</TableHead>
                  <TableHead className="text-zinc-400">ROL</TableHead>
                  <TableHead className="text-right text-zinc-400">
                    ACCIONES
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-zinc-500"
                    >
                      No se encontraron resultados.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedUsers.map((user) => (
                    <TableRow
                      key={user._id}
                      className="border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border border-zinc-800">
                            <AvatarImage src={user.avatar} alt={user.name} />
                            <AvatarFallback className="bg-zinc-800 text-zinc-300">
                              {getInitials(user.name, user.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-medium text-zinc-200">
                              {user.name} {user.lastName}
                            </span>
                            <span className="text-xs text-zinc-500">
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-zinc-400">
                        {user.phone || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`${
                            user.clerkId
                              ? "bg-green-900/20 text-green-400 border-green-900/50"
                              : "bg-red-900/20 text-red-400 border-red-900/50"
                          }`}
                        >
                          {user.clerkId ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-400 italic">
                        {user.role?.es || user.role?.role || "Sin Rol"}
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
                            className="bg-zinc-900 border-zinc-800 text-zinc-200"
                          >
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>

                            <DropdownMenuItem
                              className="focus:bg-zinc-800 focus:text-white cursor-pointer"
                              onClick={() =>
                                navigate(`/usuarios/editar/${user._id}`)
                              }
                            >
                              Editar usuario
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-zinc-800" />
                            <DropdownMenuItem className="text-red-400 focus:bg-red-900/20 focus:text-red-300 cursor-pointer">
                              Desactivar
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-zinc-800 flex justify-between items-center">
              <span className="text-sm text-zinc-500">
                Página{" "}
                <span className="text-zinc-200 font-medium">{currentPage}</span>{" "}
                de{" "}
                <span className="text-zinc-200 font-medium">{totalPages}</span>
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-zinc-300"
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-zinc-300"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </Card>
      </Tabs>
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  trendUp,
  trendIcon,
  highlight,
}) {
  return (
    <Card className="bg-zinc-950 border-zinc-800 text-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-zinc-400">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-zinc-500" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold flex items-baseline gap-1">
          {value}
          {highlight && <span className="text-yellow-500 text-xs">★</span>}
        </div>
        <div className="flex items-center mt-1">
          <span
            className={`text-xs flex items-center ${
              trendUp ? "text-green-500" : "text-red-500"
            }`}
          >
            {trendUp ? "↗" : "↘"} {trend}
          </span>
        </div>
        <p className="text-xs text-zinc-500 mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}
