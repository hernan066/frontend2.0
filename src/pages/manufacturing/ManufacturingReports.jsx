import { useState, useMemo } from "react";
import {
  Loader2,
  Factory,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle,
  Eye,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// API
import { useGetManufacturingOrdersQuery } from "@/api/manufacturingOrderApi";
import { useGetProductsQuery } from "@/api/productApi";

// Utils
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#a855f7"];

const ManufacturingReports = () => {
  const [period, setPeriod] = useState("all");
  const [showInputsModal, setShowInputsModal] = useState(false);
  const [showOutputsModal, setShowOutputsModal] = useState(false);

  // API Calls
  const { data: ordersData, isLoading: isLoadingOrders } =
    useGetManufacturingOrdersQuery({
      limit: 1000,
      status: "CLOSED",
    });

  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery();

  const orders = ordersData?.data || [];
  const products = productsData?.products || [];

  // --- Processing Logic ---
  const stats = useMemo(() => {
    if (!orders.length || !products.length)
      return {
        count: 0,
        inputCost: 0,
        outputValue: 0,
        margin: 0,
        marginPercent: 0,
        topInputs: [],
        monthlyData: [],
        pieData: [],
        allInputs: [],
        allOutputs: [],
      };

    let filteredOrders = [...orders];
    const now = new Date();

    // Date Filtering
    if (period !== "all") {
      filteredOrders = filteredOrders.filter((o) => {
        const d = new Date(o.createdAt);
        if (period === "today") {
          return (
            d.getDate() === now.getDate() &&
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
          );
        }
        if (period === "month")
          return (
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
          );
        if (period === "year") return d.getFullYear() === now.getFullYear();
        if (period === "week") {
          const oneWeekAgo = new Date();
          oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
          return d >= oneWeekAgo;
        }
        return true;
      });
    }

    // Calculations
    let totalInputCost = 0;
    let totalOutputValue = 0;
    const inputsMap = {};
    const outputsMap = {};
    const monthlyStats = {};
    const productsValueMap = {};

    filteredOrders.forEach((order) => {
      // 1. Inputs Cost (Real Historical)
      totalInputCost += order.totalInputCost || 0;

      // 2. Output Value (Estimated at Current Prices)
      let orderOutputValue = 0;
      order.outputs.forEach((out) => {
        const prod = products.find(
          (p) => p._id === out.product?._id || p._id === out.product,
        );
        const currentPrice = prod?.price || 0;
        const val = currentPrice * out.quantity;
        orderOutputValue += val;

        // Pie Chart Aggregation (Value)
        const pId = prod?._id || "unknown";
        const pName = prod?.name || "Desconocido";
        if (!productsValueMap[pId]) {
          productsValueMap[pId] = { name: pName, value: 0 };
        }
        productsValueMap[pId].value += val;

        // Output Map Aggregation (Quantity)
        if (!outputsMap[pId]) {
          outputsMap[pId] = {
            id: pId,
            name: pName,
            quantity: 0,
            unit: prod?.unit || "u",
          };
        }
        outputsMap[pId].quantity += out.quantity;
      });
      totalOutputValue += orderOutputValue;

      // 3. Top Inputs Aggregation
      order.inputs.forEach((inItem) => {
        const pid = inItem.product?._id || inItem.product;
        const pname = inItem.product?.name || "Desconocido";
        const prod = products.find((p) => p._id === pid);
        if (!inputsMap[pid]) {
          inputsMap[pid] = {
            id: pid,
            name: pname,
            quantity: 0,
            cost: 0,
            unit: prod?.unit || "u",
          };
        }
        inputsMap[pid].quantity += inItem.quantity;
        inputsMap[pid].cost += (inItem.unitCost || 0) * inItem.quantity; // Historical cost
      });

      // 4. Monthly Evolution
      const date = new Date(order.createdAt);
      let timeLabel = date.toLocaleString("es-ES", { month: "short" });

      if (period === "today") {
        timeLabel = "Hoy"; // Or hours if needed
      }

      if (!monthlyStats[timeLabel]) {
        monthlyStats[timeLabel] = {
          month: timeLabel,
          ordenes: 0,
          costo: 0,
          venta: 0,
        };
      }
      monthlyStats[timeLabel].ordenes += 1;
      monthlyStats[timeLabel].costo += order.totalInputCost || 0;
      monthlyStats[timeLabel].venta += orderOutputValue;
    });

    const margin = totalOutputValue - totalInputCost;
    const marginPercent =
      totalOutputValue > 0 ? (margin / totalOutputValue) * 100 : 0;

    const topInputs = Object.values(inputsMap)
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5);

    // Process Pie Data
    let pieDataRaw = Object.values(productsValueMap).sort(
      (a, b) => b.value - a.value,
    );
    const topProducts = pieDataRaw.slice(0, 5);
    const otherProducts = pieDataRaw.slice(5);
    if (otherProducts.length > 0) {
      const otherValue = otherProducts.reduce(
        (sum, item) => sum + item.value,
        0,
      );
      topProducts.push({ name: "Otros", value: otherValue });
    }

    const monthlyData = Object.values(monthlyStats);

    const allInputs = Object.values(inputsMap).sort(
      (a, b) => b.quantity - a.quantity,
    );
    const allOutputs = Object.values(outputsMap).sort(
      (a, b) => b.quantity - a.quantity,
    );

    return {
      count: filteredOrders.length,
      inputCost: totalInputCost,
      outputValue: totalOutputValue,
      margin,
      marginPercent,
      topInputs,
      monthlyData,
      pieData: topProducts,
      allInputs,
      allOutputs,
    };
  }, [orders, products, period]);

  if (isLoadingOrders || isLoadingProducts) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reportes de Producción
          </h1>
          <p className="text-muted-foreground">
            Análisis financiero y operativo de manufactura
          </p>
        </div>
        <div className="w-[200px]">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger>
              <SelectValue placeholder="Periodo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Hoy</SelectItem>
              <SelectItem value="week">Esta Semana</SelectItem>
              <SelectItem value="month">Este Mes</SelectItem>
              <SelectItem value="year">Este Año</SelectItem>
              <SelectItem value="all">Histórico Completo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ordenes Ejecutadas
            </CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.count}</div>
            <p className="text-xs text-muted-foreground">
              en el período seleccionado
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Costo Insumos</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              -{formatPrice(stats.inputCost)}
            </div>
            <p className="text-xs text-muted-foreground">
              Costo histórico real
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Valor Producción
            </CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatPrice(stats.outputValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Valor venta estimado
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margen Bruto</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                "text-2xl font-bold",
                stats.margin >= 0 ? "text-green-600" : "text-red-600",
              )}
            >
              {formatPrice(stats.margin)}
            </div>
            <p
              className={cn(
                "text-xs font-medium",
                stats.margin >= 0 ? "text-green-600" : "text-red-600",
              )}
            >
              {stats.marginPercent.toFixed(1)}% rentabilidad
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts & Tables */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Financial Chart */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChartIcon className="h-5 w-5" /> Evolución Financiera
            </CardTitle>
            <CardDescription>
              Comparativa Costo vs Venta Estimada
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="month"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <RechartsTooltip
                  formatter={(val) => formatPrice(val)}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="costo"
                  stroke="#ef4444"
                  strokeWidth={3}
                  name="Costo Insumos"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="venta"
                  stroke="#22c55e"
                  strokeWidth={3}
                  name="Venta Estimada"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Inputs Summary */}
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ArrowDownCircle className="h-5 w-5 text-red-500" /> Entradas
                (Insumos)
              </CardTitle>
              <CardDescription>Lo que se consumió</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowInputsModal(true)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Insumo</TableHead>
                  <TableHead className="text-right">Cant.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.allInputs.slice(0, 5).map((input) => (
                  <TableRow key={input.id}>
                    <TableCell className="font-medium">{input.name}</TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {input.quantity.toFixed(2)} {input.unit}
                    </TableCell>
                  </TableRow>
                ))}
                {stats.allInputs.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-center py-4 text-muted-foreground"
                    >
                      Sin datos
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Outputs Summary */}
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ArrowUpCircle className="h-5 w-5 text-green-500" /> Salidas
                (Productos)
              </CardTitle>
              <CardDescription>Lo que se produjo</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowOutputsModal(true)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead className="text-right">Cant.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.allOutputs.slice(0, 5).map((output) => (
                  <TableRow key={output.id}>
                    <TableCell className="font-medium">{output.name}</TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {output.quantity.toFixed(2)} {output.unit}
                    </TableCell>
                  </TableRow>
                ))}
                {stats.allOutputs.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-center py-4 text-muted-foreground"
                    >
                      Sin datos
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Top Cost Inputs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-500" /> Top Insumos
              Costosos
            </CardTitle>
            <CardDescription>
              Mayor impacto en costo de producción
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Insumo</TableHead>
                  <TableHead className="text-right">Costo Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.topInputs.map((input) => (
                  <TableRow key={input.id}>
                    <TableCell className="font-medium">{input.name}</TableCell>
                    <TableCell className="text-right font-bold">
                      {formatPrice(input.cost)}
                    </TableCell>
                  </TableRow>
                ))}
                {stats.topInputs.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-center py-4 text-muted-foreground"
                    >
                      Sin datos
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Products Value Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-blue-500" /> Valor Generado
            </CardTitle>
            <CardDescription>
              Distribución de valor de venta por producto
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(val) => formatPrice(val)} />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* DETAILS DIALOGS */}
      <Dialog open={showInputsModal} onOpenChange={setShowInputsModal}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Detalle Completo de Insumos</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Insumo</TableHead>
                  <TableHead className="text-right">Cantidad Total</TableHead>
                  <TableHead className="text-right">Costo Acumulado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.allInputs.map((input) => (
                  <TableRow key={input.id}>
                    <TableCell>{input.name}</TableCell>
                    <TableCell className="text-right">
                      {input.quantity.toFixed(2)} {input.unit}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatPrice(input.cost)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <Dialog open={showOutputsModal} onOpenChange={setShowOutputsModal}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Detalle Completo de Productos</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead className="text-right">
                    Cantidad Producida
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.allOutputs.map((output) => (
                  <TableRow key={output.id}>
                    <TableCell>{output.name}</TableCell>
                    <TableCell className="text-right">
                      {output.quantity.toFixed(2)} {output.unit}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManufacturingReports;
