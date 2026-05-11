import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Loader2,
  Plus,
  Search,
  FilterX,
  RefreshCw,
  MoreHorizontal,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  Menu,
  ArrowRight,
  Package,
  ArrowDown,
  Info as InfoIcon,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

// API
import {
  useGetBomsQuery,
  useToggleBomActiveMutation,
  useDeleteBomMutation,
} from "@/api/bomApi";

// Utils
import { formatPrice } from "@/utils/formaPrice";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const Recipes = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all', 'true', 'false'
  const [page, setPage] = useState(1);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Helper to handle select change which returns string "true"/"false" or "all"
  const apiStatusFilter = statusFilter === "all" ? "" : statusFilter;

  const { data, isLoading, isError, refetch } = useGetBomsQuery({
    page,
    limit: 100, // Temporarily high limit as pagination UI is simple for now
    search,
    isActive: apiStatusFilter,
  });

  // Provide a safe default array
  const recipes = data?.data || [];

  const [toggleActive] = useToggleBomActiveMutation();
  const [deleteBom] = useDeleteBomMutation();

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await toggleActive(id).unwrap();
      // Toast handled by global or simple generic feedback
      // Optimistic update is handled by RTK Query tags usually,
      // but showing a small sweetalert toast is consistent with legacy
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
      Toast.fire({
        icon: "success",
        title: `Receta ${!currentStatus ? "activada" : "desactivada"}`,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo cambiar el estado",
      });
    }
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: `¿Eliminar receta: ${name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ef4444",
    });

    if (result.isConfirmed) {
      try {
        await deleteBom(id).unwrap();
        Swal.fire("Eliminado", "La receta ha sido eliminada.", "success");
      } catch (error) {
        Swal.fire(
          "Error",
          error?.data?.message || "No se pudo eliminar la receta",
          "error",
        );
      }
    }
  };

  const calculateRecipeCost = (recipe) => {
    if (!recipe?.inputs) return 0;
    return recipe.inputs.reduce(
      (sum, input) =>
        sum +
        (input.product?.unitCost || input.product?.cost || 0) * input.quantity,
      0,
    );
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Gestión de Recetas (BOM)
          </h1>
          <p className="text-muted-foreground">
            Fórmulas de producción y estándares de costos
          </p>
        </div>
        <Button onClick={() => navigate("/manufactura/recetas/nueva")}>
          <Plus className="mr-2 h-4 w-4" /> Nueva Receta
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, código..."
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="true">Activas</SelectItem>
                <SelectItem value="false">Inactivas</SelectItem>
              </SelectContent>
            </Select>
            {(search || statusFilter !== "all") && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
              >
                <FilterX className="mr-2 h-4 w-4" /> Limpiar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : isError ? (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            No se pudieron cargar las recetas.
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => refetch()}
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Producto Principal</TableHead>
                  <TableHead className="text-center">Rendimiento</TableHead>
                  <TableHead className="text-center">Insumos</TableHead>
                  <TableHead className="text-center">Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recipes.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No se encontraron recetas
                    </TableCell>
                  </TableRow>
                ) : (
                  recipes.map((recipe) => (
                    <TableRow key={recipe._id}>
                      <TableCell className="font-mono text-xs">
                        {recipe.code}
                      </TableCell>
                      <TableCell className="font-medium">
                        {recipe.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          <span>{recipe.product?.name || "N/A"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {recipe.yieldQuantity}{" "}
                        <span className="text-xs text-muted-foreground">
                          {recipe.product?.unit}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {recipe.inputs?.length || 0}
                      </TableCell>
                      <TableCell className="text-center">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge
                                variant={
                                  recipe.isActive ? "default" : "secondary"
                                }
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() =>
                                  handleToggleActive(
                                    recipe._id,
                                    recipe.isActive,
                                  )
                                }
                              >
                                {recipe.isActive ? "Activa" : "Inactiva"}
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              Click para cambiar estado
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Abrir menú</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => setSelectedRecipe(recipe)}
                            >
                              <Eye className="mr-2 h-4 w-4" /> Ver Detalle
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                navigate(`/manufactura/recetas/${recipe._id}`)
                              }
                            >
                              <Menu className="mr-2 h-4 w-4" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600 focus:text-red-600"
                              onClick={() =>
                                handleDelete(recipe._id, recipe.name)
                              }
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Eliminar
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
      )}

      <Alert className="bg-muted/50 border-dashed">
        <InfoIcon className="h-4 w-4" />
        <AlertDescription>
          Las recetas son plantillas que definen qué insumos se requieren para
          producir un producto. No generan movimientos de stock hasta que se
          ejecutan.
        </AlertDescription>
      </Alert>

      {/* Detail Dialog */}
      <Dialog
        open={!!selectedRecipe}
        onOpenChange={(open) => !open && setSelectedRecipe(null)}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          {selectedRecipe && (
            <>
              <DialogHeader className="p-6 pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <Package className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <DialogTitle className="text-xl">
                        {selectedRecipe.name}
                      </DialogTitle>
                      <DialogDescription>
                        {selectedRecipe.code}
                      </DialogDescription>
                    </div>
                  </div>
                  <Badge
                    variant={selectedRecipe.isActive ? "default" : "secondary"}
                  >
                    {selectedRecipe.isActive ? "ACTIVA" : "INACTIVA"}
                  </Badge>
                </div>
                {selectedRecipe.notes && (
                  <p className="text-sm text-muted-foreground mt-2 bg-muted p-2 rounded border">
                    {selectedRecipe.notes}
                  </p>
                )}
              </DialogHeader>

              <ScrollArea className="flex-1 p-6 pt-0">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Outputs */}
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center text-green-600">
                      <CheckCircle2 className="mr-2 h-4 w-4" /> Productos
                      (Salida)
                    </h3>
                    <Card>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Producto</TableHead>
                              <TableHead className="text-right">
                                Cant.
                              </TableHead>
                              <TableHead className="text-right">
                                % Costo
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedRecipe.outputs?.length > 0 ? (
                              selectedRecipe.outputs.map((out) => (
                                <TableRow key={out._id || Math.random()}>
                                  <TableCell>
                                    <div className="font-medium">
                                      {out.product?.name}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      {out.product?.code}
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {out.expectedQuantity} {out.product?.unit}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {out.costPercent}%
                                  </TableCell>
                                </TableRow>
                              ))
                            ) : (
                              // Fallback for legacy simple recipes
                              <TableRow>
                                <TableCell>
                                  <div className="font-medium">
                                    {selectedRecipe.product?.name}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">
                                  {selectedRecipe.yieldQuantity}{" "}
                                  {selectedRecipe.product?.unit}
                                </TableCell>
                                <TableCell className="text-right">
                                  100%
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Inputs */}
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center text-red-600">
                      <ArrowDown className="mr-2 h-4 w-4" /> Insumos (Entrada)
                    </h3>
                    <Card>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Insumo</TableHead>
                              <TableHead className="text-right">
                                Cant.
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedRecipe.inputs?.map((input) => (
                              <TableRow key={input._id || Math.random()}>
                                <TableCell>
                                  <div className="font-medium">
                                    {input.product?.name}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {input.product?.code}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">
                                  {input.quantity} {input.product?.unit}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>

                    <div className="bg-muted p-4 rounded-lg flex justify-between items-center">
                      <span className="text-sm font-medium text-muted-foreground">
                        Costo Estimado Insumos
                      </span>
                      <span className="text-xl font-bold">
                        {formatPrice(calculateRecipeCost(selectedRecipe))}
                      </span>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />
                <div className="text-xs text-muted-foreground text-center">
                  Receta creada el{" "}
                  {selectedRecipe.createdAt
                    ? format(
                        new Date(selectedRecipe.createdAt),
                        "dd 'de' MMMM, yyyy",
                        { locale: es },
                      )
                    : "Fecha desconocida"}
                </div>
              </ScrollArea>

              <DialogFooter className="p-6 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedRecipe(null)}
                >
                  Cerrar
                </Button>
                <Button
                  onClick={() => {
                    setSelectedRecipe(null);
                    navigate("/manufactura/nueva-production", {
                      state: { recipeId: selectedRecipe._id },
                    });
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" /> Usar en Producción
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Recipes;
