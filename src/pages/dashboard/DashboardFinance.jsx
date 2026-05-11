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
  Legend,
  AreaChart,
  Area
} from "recharts";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { 
  CreditCard, 
  AlertCircle, 
  TrendingUp, 
  ArrowUpRight,
  UserX,
  Clock,
  Briefcase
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
import { useGetFinanceStatsQuery } from "@/api/apiDashboard";
import { formatPrice } from "@/utils/formaPrice";

const COLORS = ["#dba100", "#f59e0b", "#71717a", "#3f3f46"];

export default function DashboardFinance() {
  const { data, isLoading } = useGetFinanceStatsQuery();
  const stats = data?.data;

  if (isLoading) return <DRLoading />;

  const summary = stats?.summary || { totalDebt: 0, totalPaid: 0, totalClients: 0 };
  const collectionTotal = (summary.totalPaid + summary.totalDebt) || 1;
  const collectionRatio = ((summary.totalPaid / collectionTotal) * 100).toFixed(1);

  const pieData = [
    { name: "Cobrado", value: summary.totalPaid },
    { name: "Pendiente", value: summary.totalDebt }
  ];

  const chartConfig = {
    value: {
      label: "Saldo Acumulado",
      color: "hsl(var(--chart-1))",
    },
  };

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-zinc-500 mb-2 font-black uppercase tracking-widest text-[10px]">
          Finanzas / Cuentas Corrientes
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">
          Control de <span className="text-[#dba100]">Cobranza</span>
        </h1>
        <p className="text-zinc-500 text-sm font-medium">
          Estado global de deudas, antigüedad y recuperación de capital.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <CreditCard className="h-12 w-12 text-[#dba100]" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">
              Deuda Total Exigible
            </CardDescription>
            <CardTitle className="text-2xl font-black text-white">
              {formatPrice(summary.totalDebt)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-bold uppercase">
              <span className="text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> Pendiente de Cobro
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingUp className="h-12 w-12 text-emerald-500" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">
              Capital Recuperado
            </CardDescription>
            <CardTitle className="text-2xl font-black text-white">
              {formatPrice(summary.totalPaid)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-bold uppercase">
              <span className="text-emerald-500 flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3" /> Histórico Cobrado
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Briefcase className="h-12 w-12 text-blue-500" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">
              Ratio de Cobranza
            </CardDescription>
            <CardTitle className="text-2xl font-black text-white">
              {collectionRatio}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-zinc-900 h-1.5 rounded-full mt-1">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
                style={{ width: `${collectionRatio}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Debt Evolution Chart (Shadcn Style) */}
      <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
        <CardHeader className="border-b border-zinc-900/50 bg-zinc-950/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#dba100]/10 rounded-lg">
              <TrendingUp className="h-5 w-5 text-[#dba100]" />
            </div>
            <div>
              <CardTitle className="text-zinc-100 text-lg font-black uppercase tracking-tight">
                Evolución del Saldo
              </CardTitle>
              <CardDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-0.5">
                Histórico de deuda acumulada (365 días)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <ChartContainer config={chartConfig} className="h-[350px] w-full">
            <AreaChart
              data={stats?.debtHistory}
              margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#dba100" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#dba100" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#27272a" strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                stroke="#52525b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                minTickGap={60}
                tickFormatter={(value) => value}
              />
              <YAxis
                stroke="#52525b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <ChartTooltip
                cursor={{ stroke: '#dba100', strokeWidth: 1 }}
                content={<ChartTooltipContent hideLabel indicator="line" labelKey="value" />}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#dba100"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorDebt)"
                animationDuration={2000}
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Aging Debt Chart */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#dba100]" /> Antigüedad de la Deuda
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Distribucíon de saldos por días de atraso
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.debtAging}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis 
                  dataKey="range" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => `${val} días`}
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
                  fill="#dba100" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                  animationBegin={200}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Collection Status Pie */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#dba100]" /> Composición de Movimientos
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Relación cobrado vs adeudado histórico
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#10b981" stroke="none" />
                  <Cell fill="#ef4444" stroke="none" />
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "12px" }}
                  formatter={(value) => formatPrice(value)}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "10px", fontWeight: "bold" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Debtors Ranking */}
        <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <UserX className="h-4 w-4 text-red-500" /> Mayores Deudores Actuales
            </CardTitle>
            <CardDescription className="text-zinc-500 text-[10px] font-medium uppercase tracking-wider">
              Top 5 Clientes con saldo pendiente exigible
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.topDebtors} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  width={150}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "12px" }}
                  formatter={(value) => formatPrice(value)}
                />
                <Bar 
                  dataKey="value" 
                  fill="#ef4444" 
                  radius={[0, 4, 4, 0]} 
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
