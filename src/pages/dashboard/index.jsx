import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { TrendingUp, TrendingDown, ArrowUpRight } from "lucide-react";

// Mock Data
const chartData = [
  { date: "23 Jun", ventas: 1200000 },
  { date: "24 Jun", ventas: 1800000 },
  { date: "25 Jun", ventas: 2800000 },
  { date: "26 Jun", ventas: 2400000 },
  { date: "27 Jun", ventas: 1600000 },
  { date: "28 Jun", ventas: 2000000 },
  { date: "29 Jun", ventas: 3000000 },
];

const chartConfig = {
  ventas: {
    label: "Ventas",
    color: "hsl(var(--primary))",
  },
};

function MetricCard({ title, value, change, trend, trendLabel, subtext }) {
  const isPositive = change.startsWith("+");

  return (
    <Card className="bg-zinc-950 border-zinc-800 text-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-zinc-400">
          {title}
        </CardTitle>
        <div
          className={`flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
            isPositive
              ? "bg-zinc-900 text-zinc-100 border border-zinc-800"
              : "bg-zinc-900 text-zinc-100 border border-zinc-800"
          }`}
        >
          {isPositive ? (
            <TrendingUp className="mr-1 h-3 w-3 text-primary" />
          ) : (
            <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
          )}
          {change}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="mt-4 flex items-center text-sm text-zinc-400">
          {isPositive ? (
            <ArrowUpRight className="mr-1 h-4 w-4 text-primary" />
          ) : (
            <TrendingDown className="mr-1 h-4 w-4 text-primary" />
          )}
          <span className="text-zinc-200 font-medium mr-1">{trendLabel}</span>
        </div>
        <p className="text-xs text-zinc-500 mt-1">{subtext}</p>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Ingresos Totales"
          value="$ 12.450.000"
          change="+12.5%"
          trend="up"
          trendLabel="Tendencia al alza"
          subtext="Comparado con el mes anterior"
        />
        <MetricCard
          title="Nuevos Clientes"
          value="45"
          change="-5%"
          trend="down"
          trendLabel="Baja leve"
          subtext="Necesita atención en adquisición"
        />
        <MetricCard
          title="Pedidos Activos"
          value="128"
          change="+8.2%"
          trend="up"
          trendLabel="Alta demanda"
          subtext="En proceso de entrega"
        />
        <MetricCard
          title="Tasa de Crecimiento"
          value="4.5%"
          change="+4.5%"
          trend="up"
          trendLabel="Crecimiento estable"
          subtext="Cumple proyecciones mensuales"
        />
      </div>

      <Card className="bg-zinc-950 border-zinc-800 text-white col-span-4">
        <CardHeader className="flex flex-row items-center justify-between pb-8">
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold text-white">
              Ventas Totales
            </CardTitle>
            <CardDescription className="text-zinc-400">
              Resumen de los últimos 3 meses
            </CardDescription>
          </div>
          <Tabs defaultValue="last-7">
            <TabsList className="bg-zinc-900 border border-zinc-800">
              <TabsTrigger
                value="last-3m"
                className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
              >
                Últimos 3 meses
              </TabsTrigger>
              <TabsTrigger
                value="last-30d"
                className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
              >
                Últimos 30 días
              </TabsTrigger>
              <TabsTrigger
                value="last-7"
                className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
              >
                Esta semana
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[350px] w-full">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="fillVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-ventas)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-ventas)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="hsl(var(--border))"
                strokeDasharray="3 3"
                opacity={0.2}
              />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => value}
                stroke="hsl(var(--muted-foreground))"
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" hideLabel />}
              />
              <Area
                dataKey="ventas"
                type="natural"
                fill="url(#fillVentas)"
                fillOpacity={0.4}
                stroke="var(--color-ventas)"
                strokeWidth={2}
                stackId="a"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
