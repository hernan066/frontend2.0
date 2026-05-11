import { useState, useMemo, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useGetProductsQuery, usePutProductMutation } from "@/api/productApi";
import {
  useGetCategoriesQuery,
  usePutCategoryMutation,
} from "@/api/categoryApi";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  MoreHorizontal,
  Plus,
  Search,
  Package,
  Tags,
  DollarSign,
  AlertTriangle,
  FolderOpen,
  TrendingUp,
  Archive,
  Filter,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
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

export default function Products() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("products");
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filters State
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 100000]); // Example max
  const [stockFilter, setStockFilter] = useState("all"); // all, low, ok
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all"); // all, active, inactive, featured

  // Reset pagination when any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    activeTab,
    priceRange,
    stockFilter,
    categoryFilter,
    statusFilter,
  ]);

  // --- API Queries ---
  const {
    data: productsData,
    isLoading: isLoadingProducts,
    error: errorProducts,
  } = useGetProductsQuery({ includeCost: true });

  const {
    data: categoriesData,
    isLoading: isLoadingCategories,
    error: errorCategories,
  } = useGetCategoriesQuery();

  // --- Mutations ---
  const [updateProduct] = usePutProductMutation();
  const [updateCategory] = usePutCategoryMutation();

  // --- Reason Modal State ---
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
  const [updateReason, setUpdateReason] = useState("");
  const [pendingUpdate, setPendingUpdate] = useState(null); // { id, field, value }

  // --- Handlers ---
  const confirmUpdateProduct = async () => {
    if (!pendingUpdate || !updateReason.trim()) return;

    try {
      setIsReasonModalOpen(false); // Close first for better UX
      Toast.fire({
        icon: "info",
        title: "Guardando cambios...",
        timer: false,
      });

      await updateProduct({
        id: pendingUpdate.id,
        [pendingUpdate.field]: pendingUpdate.value,
        reason: updateReason,
      }).unwrap();

      Toast.fire({
        icon: "success",
        title: "Producto actualizado",
      });

      // Reset
      setPendingUpdate(null);
      setUpdateReason("");
    } catch (err) {
      console.error("Failed to update product", err);
      Toast.fire({
        icon: "error",
        title: "Error al actualizar",
      });
      // Optional: Revert UI change if needed, but table usually reflects data from server re-fetch or optimistically.
      // Since we rely on cache invalidation/refetch, it should eventually be consistent.
    }
  };
  const handleUpdateProduct = (id, field, value) => {
    setPendingUpdate({ id, field, value });
    setUpdateReason(""); // Clear previous reason
    setIsReasonModalOpen(true);
  };

  const handleUpdateCategory = async (id, field, value) => {
    try {
      Toast.fire({
        icon: "info",
        title: "Guardando cambios...",
        timer: false,
      });

      await updateCategory({ id, [field]: value }).unwrap();

      Toast.fire({
        icon: "success",
        title: "Categoría actualizada",
      });
    } catch (err) {
      console.error("Failed to update category", err);
      Toast.fire({
        icon: "error",
        title: "Error al actualizar",
      });
    }
  };

  // --- Reset Filters ---
  const resetFilters = () => {
    setPriceRange([0, 100000]);
    setStockFilter("all");
    setCategoryFilter("all");
    setStatusFilter("all");
    setSearchTerm("");
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (stockFilter !== "all") count++;
    if (categoryFilter !== "all") count++;
    if (statusFilter !== "all") count++;
    if (priceRange[0] !== 0 || priceRange[1] !== 100000) count++;
    return count;
  }, [stockFilter, categoryFilter, statusFilter, priceRange]);

  // --- Metrics Calculation ---
  const productMetrics = useMemo(() => {
    if (!productsData?.products)
      return { total: 0, lowStock: 0, activeOffers: 0, avgPrice: 0 };
    const products = productsData.products;
    const total = products.length;
    const lowStock = products.filter(
      (p) => (p.stockAvailable || 0) < 10
    ).length; // < 10 threshold
    const activeOffers = products.filter((p) => p.hasOffer).length;
    const avgPrice =
      total > 0
        ? (
            products.reduce((acc, p) => acc + (p.price || 0), 0) / total
          ).toFixed(2)
        : 0;

    return { total, lowStock, activeOffers, avgPrice };
  }, [productsData]);

  const categoryMetrics = useMemo(() => {
    // Assuming categoriesData structure is { categories: [...] } based on previous file viewing
    if (!categoriesData?.categories) return { total: 0, active: 0 };
    const categories = categoriesData.categories;
    const total = categories.length;
    // Assuming category has some 'status' or just count total for now as basic KPI
    return { total, active: total };
  }, [categoriesData]);

  // --- Filtering & Pagination Logic ---
  const filteredProducts = useMemo(() => {
    if (!productsData?.products) return [];
    let products = productsData.products;

    // Search
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      products = products.filter(
        (p) =>
          p.name?.toLowerCase().includes(lower) ||
          p.brand?.toLowerCase().includes(lower)
      );
    }

    // Advanced Filters
    // 1. Price Range
    products = products.filter(
      (p) => (p.price || 0) >= priceRange[0] && (p.price || 0) <= priceRange[1]
    );

    // 2. Stock Filter
    if (stockFilter === "low") {
      products = products.filter((p) => (p.stockAvailable || 0) < 10);
    } else if (stockFilter === "ok") {
      products = products.filter((p) => (p.stockAvailable || 0) >= 10);
    }

    // 3. Category Filter
    if (categoryFilter !== "all") {
      products = products.filter(
        (p) => (p.category?._id || p.category) === categoryFilter
      );
    }

    // 4. Status Filter
    if (statusFilter === "active") {
      products = products.filter((p) => p.available);
    } else if (statusFilter === "inactive") {
      products = products.filter((p) => !p.available);
    } else if (statusFilter === "featured") {
      products = products.filter((p) => p.isFeatured);
    }

    return products;
  }, [
    productsData,
    searchTerm,
    priceRange,
    stockFilter,
    categoryFilter,
    statusFilter,
  ]);

  const currentProducts = useMemo(() => {
    const firstIndex = (currentPage - 1) * itemsPerPage;
    const lastIndex = firstIndex + itemsPerPage;
    return filteredProducts.slice(firstIndex, lastIndex);
  }, [filteredProducts, currentPage]);

  const totalProductPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const filteredCategories = useMemo(() => {
    if (!categoriesData?.categories) return [];
    let categories = categoriesData.categories;
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      categories = categories.filter((c) =>
        c.name?.toLowerCase().includes(lower)
      );
    }
    return categories;
  }, [categoriesData, searchTerm]);

  const currentCategories = useMemo(() => {
    const firstIndex = (currentPage - 1) * itemsPerPage;
    const lastIndex = firstIndex + itemsPerPage;
    return filteredCategories.slice(firstIndex, lastIndex);
  }, [filteredCategories, currentPage]);

  const totalCategoryPages = Math.ceil(
    filteredCategories.length / itemsPerPage
  );

  if (isLoadingProducts || isLoadingCategories) return <DRLoading />;

  if (errorProducts || errorCategories) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
        <p>Error al cargar datos.</p>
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

  // Helper for pagination controls component to reuse
  const PaginationControls = ({ totalPages, current, setPage }) => {
    if (totalPages <= 1) return null;
    return (
      <div className="p-4 border-t border-zinc-800 flex justify-between items-center">
        <span className="text-sm text-zinc-500">
          Página <span className="text-zinc-200 font-medium">{current}</span> de{" "}
          <span className="text-zinc-200 font-medium">{totalPages}</span>
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(Math.max(1, current - 1))}
            disabled={current === 1}
            className="bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-zinc-300"
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(Math.min(totalPages, current + 1))}
            disabled={current === totalPages}
            className="bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-zinc-300"
          >
            Siguiente
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          {/* Breadcrumbs link style */}
          <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
            <span
              className="cursor-pointer hover:text-white"
              onClick={() => navigate("/dashboard")}
            >
              Dashboard
            </span>
            <span>›</span>
            <span className="text-zinc-200">Productos</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">
            Catálogo de Productos
          </h1>
          <p className="text-zinc-400">
            Gestiona tu inventario, precios y categorías.
          </p>
        </div>
        <div className="flex gap-2">
          {activeTab === "products" ? (
            <Button
              className="bg-primary text-zinc-950 hover:bg-primary/90 font-bold"
              onClick={() => navigate("/productos/nuevo")} // Assuming route, otherwise placeholder
            >
              <Plus className="mr-2 h-4 w-4" /> Nuevo Producto
            </Button>
          ) : (
            <Button
              className="bg-primary text-zinc-950 hover:bg-primary/90 font-bold"
              onClick={() => navigate("/productos/categoria/nueva")} // Assuming route, otherwise placeholder
            >
              <Plus className="mr-2 h-4 w-4" /> Nueva Categoría
            </Button>
          )}
        </div>
      </div>

      {/* Tabs Control */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center mb-6 gap-4">
          <TabsList className="bg-zinc-900 border-zinc-800">
            <TabsTrigger value="products">Productos</TabsTrigger>
            <TabsTrigger value="categories">Categorías</TabsTrigger>
          </TabsList>

          <div className="flex gap-2 w-full sm:w-auto items-center">
            {activeTab === "products" && (
              <Dialog open={showFilters} onOpenChange={setShowFilters}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className={`bg-zinc-950 border-zinc-800 hover:bg-zinc-900 ${
                      activeFilterCount > 0
                        ? "text-primary border-primary/50"
                        : "text-zinc-400"
                    }`}
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Filtros
                    {activeFilterCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-2 h-5 min-w-[20px] px-1 bg-primary text-primary-foreground"
                      >
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] bg-zinc-950 border-zinc-800 text-zinc-200">
                  <DialogHeader>
                    <DialogTitle>Filtros Avanzados</DialogTitle>
                    <DialogDescription className="text-zinc-500">
                      Ajusta los parámetros para encontrar productos
                      específicos.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    {/* Category Filter */}
                    <div className="space-y-2">
                      <Label htmlFor="category">Categoría</Label>
                      <Select
                        value={categoryFilter}
                        onValueChange={setCategoryFilter}
                      >
                        <SelectTrigger className="bg-zinc-900 border-zinc-800">
                          <SelectValue placeholder="Todas las categorías" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
                          <SelectItem value="all">
                            Todas las categorías
                          </SelectItem>
                          {categoriesData?.categories?.map((cat) => (
                            <SelectItem key={cat._id} value={cat._id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Status Filter */}
                    <div className="space-y-2">
                      <Label htmlFor="status">Estado / Visibilidad</Label>
                      <Select
                        value={statusFilter}
                        onValueChange={setStatusFilter}
                      >
                        <SelectTrigger className="bg-zinc-900 border-zinc-800">
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
                          <SelectItem value="all">Todos</SelectItem>
                          <SelectItem value="active">Visibles</SelectItem>
                          <SelectItem value="inactive">No Visibles</SelectItem>
                          <SelectItem value="featured">Destacados</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Stock Filter */}
                    <div className="space-y-2">
                      <Label>Inventario</Label>
                      <Select
                        value={stockFilter}
                        onValueChange={setStockFilter}
                      >
                        <SelectTrigger className="bg-zinc-900 border-zinc-800">
                          <SelectValue placeholder="Cualquier Stock" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
                          <SelectItem value="all">Cualquier Stock</SelectItem>
                          <SelectItem value="ok">
                            Stock Saludable (+10)
                          </SelectItem>
                          <SelectItem value="low">Bajo Stock (-10)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Price Range Filter */}
                    <div className="space-y-4 pt-2">
                      <div className="flex justify-between">
                        <Label>Rango de Precio</Label>
                        <span className="text-xs text-zinc-500">
                          ${priceRange[0]} - ${priceRange[1]}
                        </span>
                      </div>
                      <Slider
                        value={priceRange}
                        min={0}
                        max={100000} // Dynamic max would be better but fixed for now
                        step={100}
                        onValueChange={setPriceRange}
                        className="pt-2"
                      />
                    </div>
                  </div>
                  <DialogFooter className="flex justify-between sm:justify-between w-full">
                    <Button
                      variant="ghost"
                      onClick={resetFilters}
                      className="text-zinc-500 hover:text-white"
                    >
                      Limpiar filtros
                    </Button>
                    <Button
                      onClick={() => setShowFilters(false)}
                      className="bg-primary text-zinc-950 hover:bg-primary/90"
                    >
                      Ver resultados
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}

            {/* Reason for Update Modal */}
            <Dialog
              open={isReasonModalOpen}
              onOpenChange={setIsReasonModalOpen}
            >
              <DialogContent className="sm:max-w-[425px] bg-zinc-950 border-zinc-800 text-zinc-200">
                <DialogHeader>
                  <DialogTitle>Motivo de la edición</DialogTitle>
                  <DialogDescription className="text-zinc-500">
                    Por favor indica por qué estás modificando este producto.
                    Esto quedará registrado en el historial.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="reason">Motivo</Label>
                    <Textarea
                      id="reason"
                      placeholder="Ej: Ajuste de inventario, corrección de precio..."
                      value={updateReason}
                      onChange={(e) => setUpdateReason(e.target.value)}
                      className="bg-zinc-900 border-zinc-800 min-h-[100px]"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsReasonModalOpen(false)}
                    className="border-zinc-800 hover:bg-zinc-900 text-zinc-300"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={confirmUpdateProduct}
                    disabled={!updateReason.trim()}
                    className="bg-primary text-zinc-950 hover:bg-primary/90"
                  >
                    Guardar Cambios
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
              <Input
                placeholder={
                  activeTab === "products"
                    ? "Buscar producto..."
                    : "Buscar categoría..."
                }
                className="pl-9 w-full sm:w-[300px] bg-zinc-950 border-zinc-800 focus-visible:ring-primary"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Products Content */}
        <TabsContent value="products" className="mt-0 space-y-6">
          {/* KPI Cards for Products */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Total Productos"
              value={productMetrics.total}
              icon={Package}
              description="En catálogo"
            />
            <MetricCard
              title="Bajo Stock"
              value={productMetrics.lowStock}
              icon={AlertTriangle}
              description="Menos de 10 unidades"
              trend="Revisar urgente"
              trendUp={false}
            />
            <MetricCard
              title="Ofertas Activas"
              value={productMetrics.activeOffers}
              icon={Tags}
              description="Productos en promoción"
              trend="Oportunidad venta"
              trendUp={true}
              highlight
            />
            <MetricCard
              title="Precio Promedio"
              value={`$${productMetrics.avgPrice}`}
              icon={DollarSign}
              description="Valor medio inventario"
            />
          </div>

          <Card className="bg-zinc-950 border-zinc-800">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead className="text-zinc-400">PRODUCTO</TableHead>
                    <TableHead className="text-zinc-400">CATEGORÍA</TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      PRECIO
                    </TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      STOCK
                    </TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      DESTACADO
                    </TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      VISIBLE
                    </TableHead>
                    <TableHead className="text-right text-zinc-400">
                      ACCIONES
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="h-24 text-center text-zinc-500"
                      >
                        No se encontraron productos.
                      </TableCell>
                    </TableRow>
                  ) : (
                    currentProducts.map((product) => (
                      <TableRow
                        key={product._id}
                        className="border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                      >
                        <TableCell>
                          <Avatar className="h-9 w-9 border border-zinc-800 rounded-md">
                            <AvatarImage src={product.img} alt={product.name} />
                            <AvatarFallback className="rounded-md bg-zinc-800 text-zinc-500">
                              <Package className="h-5 w-5" />
                            </AvatarFallback>
                          </Avatar>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Input
                              defaultValue={product.name}
                              className="h-7 w-full min-w-[150px] bg-transparent border-transparent hover:border-zinc-800 focus:bg-zinc-900 focus:border-primary p-0 px-1 font-medium text-zinc-200"
                              onBlur={(e) => {
                                if (e.target.value !== product.name) {
                                  handleUpdateProduct(
                                    product._id,
                                    "name",
                                    e.target.value
                                  );
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.target.blur();
                                }
                              }}
                            />
                            <span className="text-xs text-zinc-500 block px-1">
                              {product.brand || "Sin Marca"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className="text-sm font-medium text-zinc-300 block truncate max-w-[120px]"
                            title={product.category?.name}
                          >
                            {product.category?.name || "Sin Categoría"}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center">
                            <span className="text-zinc-400 mr-1">$</span>
                            <Input
                              type="number"
                              defaultValue={product.price}
                              className="h-7 w-20 text-center bg-transparent border-transparent hover:border-zinc-800 focus:bg-zinc-900 focus:border-primary p-0 font-bold text-green-500"
                              onBlur={(e) => {
                                const val = parseFloat(e.target.value);
                                if (val !== product.price) {
                                  handleUpdateProduct(
                                    product._id,
                                    "price",
                                    val
                                  );
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.target.blur();
                                }
                              }}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className={`${
                              (product.stockAvailable || 0) < 10
                                ? "bg-red-900/20 text-red-500 border-red-900/50"
                                : "bg-green-900/20 text-green-500 border-green-900/50"
                            }`}
                          >
                            {product.stockAvailable || 0} u.
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center">
                            <Switch
                              checked={product.isFeatured}
                              onCheckedChange={(checked) =>
                                handleUpdateProduct(
                                  product._id,
                                  "isFeatured",
                                  checked
                                )
                              }
                              className="data-[state=checked]:bg-primary"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center">
                            <Switch
                              checked={product.available}
                              onCheckedChange={(checked) =>
                                handleUpdateProduct(
                                  product._id,
                                  "available",
                                  checked
                                )
                              }
                              className="data-[state=checked]:bg-green-500"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="h-8 w-8 p-0 text-zinc-400 hover:text-white"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="bg-zinc-900 border-zinc-800 text-zinc-200"
                            >
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuItem
                                onClick={() =>
                                  navigate(`/productos/detalle/${product._id}`)
                                }
                                className="focus:bg-zinc-800 focus:text-white cursor-pointer"
                              >
                                Ver detalles
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link
                                  to={`/productos/editar/${product._id}`}
                                  className="w-full cursor-pointer focus:bg-zinc-800 focus:text-white"
                                >
                                  Editar
                                </Link>
                              </DropdownMenuItem>
                              {/* Add more actions like delete later */}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
            <PaginationControls
              totalPages={totalProductPages}
              current={currentPage}
              setPage={setCurrentPage}
            />
          </Card>
        </TabsContent>

        {/* Categories Content */}
        <TabsContent value="categories" className="mt-0 space-y-6">
          {/* KPI Cards for Categories */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Total Categorías"
              value={categoryMetrics.total}
              icon={FolderOpen}
              description="Categorías activas"
            />
            <MetricCard
              title="Cat. Más Populares"
              value="N/A"
              icon={TrendingUp}
              description="Mayor volumen venta"
              trend="Datos insuficientes"
              trendUp={false}
            />
          </div>

          <Card className="bg-zinc-950 border-zinc-800">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead className="text-zinc-400">
                      NOMBRE DE CATEGORÍA
                    </TableHead>
                    <TableHead className="text-zinc-400">ID</TableHead>
                    <TableHead className="text-zinc-400 text-center">
                      ESTADO
                    </TableHead>
                    <TableHead className="text-right text-zinc-400">
                      ACCIONES
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCategories.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-zinc-500"
                      >
                        No se encontraron categorías.
                      </TableCell>
                    </TableRow>
                  ) : (
                    currentCategories.map((category) => (
                      <TableRow
                        key={category._id}
                        className="border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                      >
                        <TableCell>
                          <Avatar className="h-9 w-9 border border-zinc-800 rounded-md bg-zinc-900 p-1">
                            <AvatarImage
                              src={category.img}
                              alt={category.name}
                            />
                            <AvatarFallback className="bg-transparent">
                              <FolderOpen className="h-5 w-5 text-zinc-400" />
                            </AvatarFallback>
                          </Avatar>
                        </TableCell>
                        <TableCell>
                          <Input
                            defaultValue={category.name}
                            className="h-8 w-full max-w-[300px] bg-transparent border-transparent hover:border-zinc-800 focus:bg-zinc-900 focus:border-primary p-0 px-2 font-medium text-zinc-200 capitalize"
                            onBlur={(e) => {
                              if (e.target.value !== category.name) {
                                handleUpdateCategory(
                                  category._id,
                                  "name",
                                  e.target.value
                                );
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.target.blur();
                              }
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-zinc-500">
                          {category._id}
                        </TableCell>
                        <TableCell className="text-center">
                          {/* Assuming all categories shown are 'active' or adding a toggle if schema supports it. 
                                     Did not see 'active' in category schema in provided file views, but usually exists. 
                                     Will use a mock badge or switch if field exists. Using Badge 'Activa' as in old component. */}
                          <Badge
                            variant="outline"
                            className="bg-green-900/20 text-green-500 border-green-900/50"
                          >
                            Activa
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="h-8 w-8 p-0 text-zinc-400 hover:text-white"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="bg-zinc-900 border-zinc-800 text-zinc-200"
                            >
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuItem
                                onClick={() =>
                                  navigate(
                                    `/productos/categoria/editar/${category._id}`
                                  )
                                }
                                className="focus:bg-zinc-800 focus:text-white cursor-pointer"
                              >
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="focus:bg-zinc-800 focus:text-red-400 text-red-500 cursor-pointer">
                                Eliminar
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
            <PaginationControls
              totalPages={totalCategoryPages}
              current={currentPage}
              setPage={setCurrentPage}
            />
          </Card>
        </TabsContent>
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
  highlight,
}) {
  return (
    <Card
      className={`bg-zinc-950 border-zinc-800 text-white ${
        highlight ? "border-primary/50 bg-primary/5" : ""
      }`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-zinc-400">
          {title}
        </CardTitle>
        <Icon
          className={`h-4 w-4 ${highlight ? "text-primary" : "text-zinc-500"}`}
        />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <div className="flex items-center mt-1">
            <span
              className={`text-xs flex items-center ${
                trendUp ? "text-green-500" : "text-red-500"
              }`}
            >
              {trendUp ? "↗" : "↘"} {trend}
            </span>
          </div>
        )}
        <p className="text-xs text-zinc-500 mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}
