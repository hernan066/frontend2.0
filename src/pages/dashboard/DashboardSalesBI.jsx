import React from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  Legend
} from "recharts";
import { 
  TrendingUp, 
  Users, 
  Package, 
  Layers,
  Search,
  ArrowUpRight,
  Target,
  BarChart3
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
import { useGetCommercialStatsQuery } from "@/api/apiDashboard";
import { formatPrice } from "@/utils/formaPrice";

const COLORS = ["#dba100", "#f59e0b", "#71717a", "#3f3f46", "#18181b"];

export default function DashboardSalesBI() {
  const { data, isLoading } = useGetCommercialStatsQuery();
  const stats = data?.data;

  if (isLoading) return <DRLoading />;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-zinc-500 mb-2 font-black uppercase tracking-widest text-[10px]">
          Business Intelligence / Comercial
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">
          Análisis de <span className="text-[#dba100]">Ventas</span>
        </h1>
        <p className="text-zinc-500 text-sm font-medium">
          Rendimiento, rankings y tendencias comerciales.
        </p>
      </div>

      {/* Main Grid: Trends & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart (Area) */}
        <Card className="lg:col-span-2 bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#dba100]" /> Tendencia de Ingresos vs Utilidad
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Evolución de los últimos 6 meses
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.monthlyTrend}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#dba100" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#dba100" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  itemStyle={{ fontSize: "12px", color: "#fff" }}
                  labelStyle={{ color: "#a1a1aa", fontSize: "10px", fontWeight: "bold" }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "10px", textTransform: "uppercase", fontWeight: "bold", paddingTop: "20px" }} />
                <Area 
                  name="Ingresos"
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#dba100" 
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                  strokeWidth={3}
                />
                <Area 
                  name="Utilidad"
                  type="monotone" 
                  dataKey="profit" 
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#colorProfit)" 
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Categories Pie Chart */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#dba100]" /> Ventas por Categoría
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Distribución de ingresos (90 días)
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex flex-col justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats?.categoryBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "12px" }}
                  formatter={(value) => formatPrice(value)}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "10px", fontWeight: "bold" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Rankings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Package className="h-4 w-4 text-[#dba100]" /> Top 5 Productos
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Por volumen de ventas histórico
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.topProducts} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  width={100}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "12px" }}
                  formatter={(value, name, props) => [formatPrice(value), `Monto (Qty: ${props.payload.qty})`]}
                />
                <Bar 
                  dataKey="value" 
                  fill="#dba100" 
                  radius={[0, 4, 4, 0]} 
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Clients */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Target className="h-4 w-4 text-[#dba100]" /> Mejores Clientes
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Por facturación acumulada
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.topClients}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                   stroke="#52525b" 
                   fontSize={10} 
                   tickLine={false} 
                   axisLine={false}
                   tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "12px" }}
                  formatter={(value) => formatPrice(value)}
                />
                <Bar 
                  dataKey="value" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
