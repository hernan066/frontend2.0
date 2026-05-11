import React from "react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import { 
  Package, 
  AlertTriangle, 
  DollarSign, 
  Layers,
  ArrowRight,
  ChevronRight,
  Box
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DRLoading } from "@/components/DRLoading";
import { useGetInventoryStatsQuery } from "@/api/apiDashboard";
import { formatPrice } from "@/utils/formaPrice";

const COLORS = ["#dba100", "#7cpx8b", "#f59e0b", "#d97706", "#b45309", "#92400e", "#78350f"];

export default function DashboardInventory() {
  const { data, isLoading } = useGetInventoryStatsQuery();
  const stats = data?.data;

  if (isLoading) return <DRLoading />;

  const summary = stats?.summary || { totalUnits: 0, totalValue: 0, criticalItemsCount: 0 };
  const criticalItems = stats?.criticalItems || [];
  const categoryData = stats?.categoryDistribution || [];

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-zinc-500 mb-2 font-black uppercase tracking-widest text-[10px]">
          Almacén / Existencias
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">
          Control de <span className="text-[#dba100]">Inventario</span>
        </h1>
        <p className="text-zinc-500 text-sm font-medium">
          Valorización de stock, alertas críticas y distribución por categorías.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Package className="h-12 w-12 text-[#dba100]" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">
              Unidades en Stock
            </CardDescription>
            <CardTitle className="text-2xl font-black text-white">
              {summary.totalUnits.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className="bg-zinc-900 text-zinc-400 border-zinc-800 text-[9px] font-black tracking-tighter uppercase px-2">
              Existencia Física
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <DollarSign className="h-12 w-12 text-blue-500" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">
              Valorización Total
            </CardDescription>
            <CardTitle className="text-2xl font-black text-white">
              {formatPrice(summary.totalValue)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[9px] font-black tracking-tighter uppercase px-2">
              Capital en Almacén
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <AlertTriangle className="h-12 w-12 text-red-500" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">
              Alertas de Quiebre
            </CardDescription>
            <CardTitle className="text-2xl font-black text-white">
              {summary.criticalItemsCount}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[9px] font-black tracking-tighter uppercase px-2">
              Stock Crítico
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution Bar */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#dba100]" /> Distribución por categoría
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Volumen de unidades por familia de producto
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  width={120}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "12px" }}
                />
                <Bar 
                  dataKey="value" 
                  fill="#dba100" 
                  radius={[0, 4, 4, 0]} 
                  barSize={15}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Critical Stock Items List */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <Box className="h-4 w-4 text-red-500" /> Reposición Prioritaria
                </CardTitle>
                <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
                  Productos por debajo del stock mínimo
                </CardDescription>
              </div>
              <Badge variant="outline" className="border-red-500/30 text-red-500 text-[9px] px-2 py-0">
                CRÍTICO
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {criticalItems.length > 0 ? (
                criticalItems.map((item) => (
                  <div key={item._id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/40 border border-zinc-900 hover:border-zinc-800 transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-md overflow-hidden bg-zinc-950 border border-zinc-800 shrink-0">
                        {item.img && (
                          <img src={item.img} alt={item.name} className="h-full w-full object-contain p-1" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-zinc-200 group-hover:text-white transition-colors capitalize">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase">
                          Mínimo: {item.minStock} {item.unit}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-red-500">
                        {item.stockAvailable}
                      </div>
                      <div className="text-[9px] text-zinc-600 font-black uppercase tracking-tighter">
                        En Stock
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-[200px] text-zinc-600">
                  <Package className="h-12 w-12 mb-2 opacity-10" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No hay quiebres de stock</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
