import { useMemo } from "react";
import { format as formatDate } from "date-fns";
import { es } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Package,
  DollarSign,
  TrendingUp,
  Calendar,
  User,
  Clock,
  FileText,
} from "lucide-react";

export default function ProductInfo({ product, totalSell, totalSell30Days }) {
  // Metrics calculation
  const metrics = useMemo(() => {
    const historicalTotal = totalSell?.data?.report?.total || 0;
    const historicalCount = totalSell?.data?.report?.count || 0;
    const historicalProfit = totalSell?.data?.report?.totalProfits || 0;
    const historicalMargin =
      historicalTotal > 0 ? (historicalProfit / historicalTotal) * 100 : 0;

    const recentTotal = totalSell30Days?.data?.report?.total || 0;
    const recentCount = totalSell30Days?.data?.report?.count || 0;
    const recentProfit = totalSell30Days?.data?.report?.totalProfits || 0;

    return {
      historical: {
        total: historicalTotal,
        count: historicalCount,
        margin: historicalMargin.toFixed(1),
      },
      recent: { total: recentTotal, count: recentCount, profit: recentProfit },
    };
  }, [totalSell, totalSell30Days]);

  // Chart Data Preparation
  const chartData = useMemo(() => {
    const reports = totalSell?.data?.byMonth || [];
    // Transform backend data (usually array of {_id: {month, year}, total: ..., count: ...}) to Chart format
    // Assuming backend returns sorted data or we sort it.
    // Let's assume the structure is compatible or map it.
    // Example structure based on common aggregations: { _id: "2023-01", total: 100 } or similar.
    // If reports is array of objects:
    return reports.map((item) => ({
      name: `${item.month}/${item.year}`, // Simplified date label
      Ventas: item.total || 0,
      Unidades: item.count || 0,
    }));
  }, [totalSell]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(value);

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    return new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  return (
    <div>
      {/* Top Section: Image & Basic Status */}
      <div className="grid gap-6 md:grid-cols-3 mb-6">
        {/* Product Image Card */}
        <Card className="md:col-span-1 bg-zinc-950 border-zinc-800 overflow-hidden flex flex-col h-full">
          <div className="relative flex items-center justify-center bg-white/5 p-4 min-h-[300px] flex-1">
            {product.img ? (
              <img
                src={product.img}
                alt={product.name}
                className="w-full h-full object-contain max-h-[300px] rounded-md transition-all hover:scale-105"
              />
            ) : (
              <div className="flex flex-col items-center text-zinc-500">
                <Package className="h-12 w-12 mb-2 opacity-50" />
                <span className="text-sm">Sin imagen</span>
              </div>
            )}
          </div>
          <CardContent className="p-4 bg-zinc-900/50">
            {/* ... price info same as before ... */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-400">Precio Lista</span>
                <span
                  className={`font-mono font-bold ${
                    product.hasOffer
                      ? "line-through text-zinc-500"
                      : "text-zinc-200"
                  }`}
                >
                  {formatCurrency(product.price)}
                </span>
              </div>
              {product.hasOffer && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Oferta Activa</span>
                  <span className="font-mono font-bold text-green-500">
                    {formatCurrency(product.offerPrice)}
                  </span>
                </div>
              )}
              <Separator className="bg-zinc-800 my-2" />
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-400">Stock</span>
                <span
                  className={`font-mono font-bold ${
                    (product.stockAvailable || 0) < 10
                      ? "text-red-500"
                      : "text-zinc-200"
                  }`}
                >
                  {product.stockAvailable} u.
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-400">Marca</span>
                <span className="text-zinc-200 font-medium capitalize">
                  {product.brand || "Sin Marca"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info & Metrics */}
        <div className="md:col-span-2 space-y-6">
          {/* Quick Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* ... metrics cards keep same ... */}
            <Card className="bg-zinc-950 border-zinc-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-zinc-400">
                  Últimos 30 días
                </CardTitle>
                <Calendar className="h-4 w-4 text-zinc-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">
                  {metrics.recent.count} u.
                </div>
                <p className="text-xs text-zinc-500 mt-1">
                  {formatCurrency(metrics.recent.total)} en ventas
                </p>
                <div className="mt-3 flex items-center text-xs text-green-500">
                  <TrendingUp className="mr-1 h-3 w-3" />+
                  {formatCurrency(metrics.recent.profit)} ganancia
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-950 border-zinc-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-zinc-400">
                  Histórico Total
                </CardTitle>
                <DollarSign className="h-4 w-4 text-zinc-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">
                  {metrics.historical.count} u.
                </div>
                <p className="text-xs text-zinc-500 mt-1">
                  {formatCurrency(metrics.historical.total)} total acumulado
                </p>
                <div className="mt-3 text-xs text-zinc-400">
                  Margen promedio:{" "}
                  <span className="text-zinc-200">
                    {metrics.historical.margin}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Description & Details Card */}
            <Card className="bg-zinc-950 border-zinc-800 sm:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-zinc-200 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-zinc-500" />
                  Detalles del Producto
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold text-zinc-500 uppercase block mb-1">
                      Descripción
                    </span>
                    <p className="text-sm text-zinc-300 leading-relaxed max-h-[120px] overflow-y-auto custom-scrollbar bg-zinc-900/30 p-2 rounded-md border border-zinc-900/50">
                      {product.description ||
                        "Este producto no tiene una descripción detallada."}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm border-b border-zinc-900 pb-2">
                    <span className="text-zinc-500">Categoría</span>
                    <span className="text-zinc-200 font-medium">
                      {product.category?.name || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-zinc-900 pb-2">
                    <span className="text-zinc-500">Tipo</span>
                    <span className="text-zinc-200 font-medium">
                      {product.type || "Producto"} ({product.unit || "Unidad"})
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-zinc-900 pb-2">
                    <span className="text-zinc-500">Marca</span>
                    <span className="text-zinc-200 font-medium whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">
                      {product.brand || "Sin Marca"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm pt-1">
                    <span className="text-zinc-500">Costo Unitario</span>
                    <span className="text-zinc-200 font-mono">
                      {formatCurrency(product.cost || 0)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Audit Info Card */}
            <Card className="bg-zinc-950 border-zinc-800 sm:col-span-2">
              <CardHeader>
                <CardTitle className="text-base text-zinc-200">
                  Auditoría de Registro
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 p-2 bg-blue-500/10 rounded-full">
                      <User className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-zinc-400 uppercase">
                        Creado por
                      </p>
                      <p className="text-sm text-zinc-200 mt-0.5">
                        {product.createdBy?.name || "Sistema"}{" "}
                        {product.createdBy?.lastName || ""}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-zinc-500">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(product.createdAt)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 p-2 bg-orange-500/10 rounded-full">
                      <TrendingUp className="h-4 w-4 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-zinc-400 uppercase">
                        Última Edición
                      </p>
                      <p className="text-sm text-zinc-200 mt-0.5">
                        {product.lastUpdatedBy?.name || "N/A"}{" "}
                        {product.lastUpdatedBy?.lastName || ""}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-zinc-500">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(product.updatedAt)}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <Card className="bg-zinc-950 border-zinc-800 col-span-3">
        <CardHeader>
          <CardTitle className="text-zinc-200">Evolución de Ventas</CardTitle>
          <CardDescription>Historial de ingresos mensuales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#27272a"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    stroke="#71717a"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      border: "1px solid #27272a",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                    itemStyle={{ color: "#fff" }}
                    labelStyle={{ color: "#a1a1aa", marginBottom: "4px" }}
                    formatter={(value) => formatCurrency(value)}
                  />
                  <Bar dataKey="Ventas" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500">
                No hay datos suficientes para mostrar el gráfico.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
