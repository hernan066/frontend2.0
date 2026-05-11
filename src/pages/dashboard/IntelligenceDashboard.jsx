import { useState } from "react";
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
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Activity,
  Brain,
  LayoutDashboard,
} from "lucide-react";
import { AtRiskAccounts } from "@/components/dashboard/AtRiskAccounts";
import {
  useGetGlobalOverviewQuery,
  useGetRevenueTrendQuery,
  useGetLifecycleFunnelQuery,
} from "@/api/analyticsApi";
import { formatPrice } from "@/utils/formaPrice";

function MetricCard({ title, value, change, trend, icon: Icon, isLoading }) {
  const isPositive = trend === "up";

  if (isLoading)
    return <Card className="bg-zinc-950 border-zinc-800 animate-pulse h-32" />;

  return (
    <Card className="bg-zinc-950 border-zinc-800 text-white shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
          {title}
        </CardTitle>
        <div className="bg-zinc-900 p-2 rounded-lg border border-zinc-800">
          <Icon className="h-4 w-4 text-zinc-400" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-2xl font-bold tracking-tight">{value}</div>
          <div
            className={`flex items-center text-[10px] font-bold ${
              isPositive ? "text-emerald-500" : "text-rose-500"
            }`}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3 mr-0.5" />
            ) : (
              <TrendingDown className="h-3 w-3 mr-0.5" />
            )}
            {change}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const funnelConfig = [
  { label: "LEADS", color: "bg-amber-500", key: "lead" },
  { label: "MQL", color: "bg-amber-600", key: "prospect" }, // Mapping to existing stages
  { label: "SQL", color: "bg-amber-700", key: "qualified" },
  {
    label: "WON",
    color: "bg-zinc-800 border border-amber-900/50",
    key: "client",
  },
  {
    label: "CHURN",
    color: "bg-rose-950/30 text-rose-500 border border-rose-500/20",
    key: "lost",
  },
];

export default function IntelligenceDashboard() {
  const [interval, setInterval] = useState("month");

  const { data: overview, isLoading: loadingOverview } =
    useGetGlobalOverviewQuery();
  const { data: trendData } = useGetRevenueTrendQuery({ interval });
  const { data: funnelData } = useGetLifecycleFunnelQuery();

  const formattedTrend =
    trendData?.map((item) => ({
      date: item._id,
      revenue: item.revenue,
    })) || [];

  return (
    <div className="p-1 space-y-8 animate-in fade-in duration-500">
      {/* KPI Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Businesses"
          value={overview?.totalBusinesses?.toLocaleString() || "0"}
          change="+12%"
          trend="up"
          icon={Activity}
          isLoading={loadingOverview}
        />
        <MetricCard
          title="Active Clients"
          value={overview?.activeClients?.toLocaleString() || "0"}
          change="+5%"
          trend="up"
          icon={Users}
          isLoading={loadingOverview}
        />
        <MetricCard
          title="Total Revenue"
          value={formatPrice(overview?.totalRevenue || 0)}
          change="+18%"
          trend="up"
          icon={DollarSign}
          isLoading={loadingOverview}
        />
        <MetricCard
          title="Engagement Score"
          value={`${overview?.averageEngagementScore?.toFixed(1) || 0}%`}
          change="-2.4%"
          trend="down"
          icon={Brain}
          isLoading={loadingOverview}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        {/* Main Chart Area */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-zinc-950 border-zinc-800 text-white shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold">
                  Revenue Trend Analysis
                </CardTitle>
                <CardDescription className="text-zinc-500">
                  Global performance across all segments
                </CardDescription>
              </div>
              <Tabs value={interval} onValueChange={setInterval}>
                <TabsList className="bg-zinc-900 border border-zinc-800">
                  <TabsTrigger
                    value="month"
                    className="text-[10px] data-[state=active]:bg-amber-500 data-[state=active]:text-black"
                  >
                    Monthly
                  </TabsTrigger>
                  <TabsTrigger
                    value="quarter"
                    className="text-[10px] data-[state=active]:bg-amber-500 data-[state=active]:text-black"
                  >
                    Quarterly
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={formattedTrend}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#f59e0b"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#f59e0b"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      stroke="#18181b"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#52525b", fontSize: 10 }}
                      tickMargin={10}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#09090b",
                        border: "1px solid #27272a",
                        borderRadius: "8px",
                      }}
                      itemStyle={{ color: "#f59e0b" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#f59e0b"
                      fillOpacity={1}
                      fill="url(#colorRev)"
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Funnel Section */}
          <Card className="bg-zinc-950 border-zinc-800 text-white shadow-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-xl font-bold">
                Revenue Lifecycle Funnel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-1 h-32">
                {funnelConfig.map((stage, i) => {
                  const count =
                    funnelData?.find((d) => d._id === stage.key)?.count || 0;
                  return (
                    <div key={stage.key} className="relative flex-1 group">
                      <div
                        className={`h-full flex flex-col justify-center items-center p-4 transition-all duration-300 ${stage.color} rounded-lg relative z-10`}
                      >
                        <div className="text-xl font-black">
                          {count > 1000
                            ? `${(count / 1000).toFixed(1)}k`
                            : count}
                        </div>
                        <div className="text-[9px] font-bold opacity-70 tracking-tighter">
                          {stage.label}
                        </div>
                      </div>
                      {/* Funnel Connector Arrow */}
                      {i < funnelConfig.length - 1 && (
                        <div className="absolute top-1/2 -right-2 transform -translate-y-1/2 z-20 pointer-events-none">
                          <div className="w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[12px] border-l-inherit opacity-20" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Area */}
        <div className="lg:col-span-2">
          <AtRiskAccounts />
        </div>
      </div>

      <footer className="pt-8 border-t border-zinc-900 flex justify-between items-center text-[10px] text-zinc-600 font-medium">
        <div>© 2024 INTELCORE INTELLIGENCE CRM • V4.2.0</div>
        <div className="flex gap-4">
          <span className="hover:text-zinc-400 cursor-pointer">
            HELP CENTER
          </span>
          <span className="hover:text-zinc-400 cursor-pointer">API DOCS</span>
        </div>
      </footer>
    </div>
  );
}
