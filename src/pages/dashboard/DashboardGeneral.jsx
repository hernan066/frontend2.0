import { 
  TrendingUp, 
  TrendingDown, 
  ShoppingCart, 
  Package, 
  CreditCard, 
  AlertTriangle,
  ArrowUpRight,
  Clock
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
import { useGetUnifiedDashboardStatsQuery } from "@/api/apiDashboard";
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";

function SimpleProgress({ value, className, indicatorClassName }) {
  return (
    <div className={cn("relative h-4 w-full overflow-hidden rounded-full bg-zinc-900", className)}>
      <div 
        className={cn("h-full transition-all duration-500", indicatorClassName)} 
        style={{ width: `${value || 0}%` }}
      />
    </div>
  );
}

function KpiCard({ title, value, subValue, icon: Icon, trend, trendValue, colorClass }) {
  return (
    <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group hover:border-[#dba100]/30 transition-all duration-500">
      <div className={cn("absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-500", colorClass)}>
        <Icon size={80} />
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
          <div className={cn("p-1.5 rounded-md border border-zinc-900 bg-zinc-950", colorClass)}>
            <Icon size={12} className="text-white" />
          </div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col">
          <span className="text-2xl font-black text-white tracking-tight">
            {value}
          </span>
          <div className="flex items-center gap-2 mt-1">
            {trend && (
              <span className={cn(
                "flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-full border",
                trend === 'up' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border-rose-500/20"
              )}>
                {trend === 'up' ? <TrendingUp size={10} className="mr-1" /> : <TrendingDown size={10} className="mr-1" />}
                {trendValue}
              </span>
            )}
            <span className="text-[10px] text-zinc-600 font-medium">
              {subValue}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardGeneral() {
  const { data: statsData, isLoading } = useGetUnifiedDashboardStatsQuery();
  const stats = statsData?.data;

  if (isLoading) return <DRLoading />;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">
          Vistazo <span className="text-[#dba100]">General</span>
        </h1>
        <p className="text-zinc-500 text-sm font-medium mt-1">
          Monitor de salud del negocio en tiempo real.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          title="Ventas de Hoy"
          value={formatPrice(stats?.todaySales || 0)}
          subValue="vs ayer"
          trend={stats?.percentageChange > 0 ? 'up' : 'down'}
          trendValue={`${Math.abs(stats?.percentageChange || 0)}%`}
          icon={ShoppingCart}
          colorClass="text-emerald-500"
        />
        <KpiCard 
          title="Pedidos Activos"
          value={stats?.pendingOrders || 0}
          subValue="En proceso"
          icon={Clock}
          colorClass="text-[#dba100]"
        />
        <KpiCard 
          title="Deuda Exigible"
          value={formatPrice(stats?.totalReceivables || 0)}
          subValue="Pendiente de cobro"
          icon={CreditCard}
          colorClass="text-rose-500"
        />
        <KpiCard 
          title="Stock Crítico"
          value={stats?.criticalStockCount || 0}
          subValue="Productos en alerta"
          trend={stats?.criticalStockCount > 0 ? 'down' : 'up'}
          trendValue={stats?.criticalStockCount > 0 ? 'ALERTA' : 'OK'}
          icon={Package}
          colorClass={stats?.criticalStockCount > 0 ? "text-amber-500" : "text-emerald-500"}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Insights */}
        <Card className="lg:col-span-2 bg-[#0a0a0a] border-zinc-900 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-lg font-black uppercase tracking-tight flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#dba100]" /> Desempeño por Canal
            </CardTitle>
            <CardDescription className="text-zinc-500">
              Distribución de ventas según el punto de origen.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {stats?.channelDistribution?.map((item) => (
              <div key={item._id} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-zinc-300">{item._id || 'Venta Directa'}</span>
                  <span className="text-zinc-500">{item.count} órdenes</span>
                </div>
                <SimpleProgress 
                  value={(item.count / (stats?.pendingOrders + 1)) * 100} 
                  className="h-1.5 bg-zinc-900" 
                  indicatorClassName="bg-[#dba100]"
                />
              </div>
            ))}
            {(!stats?.channelDistribution || stats.channelDistribution.length === 0) && (
              <div className="text-center py-10 text-zinc-600 italic">
                No hay datos de distribución disponibles hoy.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Alerts & Next Steps */}
        <div className="space-y-8">
          <Card className={cn(
            "bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden",
            stats?.criticalStockCount > 0 ? "border-amber-500/20" : "border-emerald-500/20"
          )}>
             <CardHeader className="pb-2">
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className={cn("h-4 w-4", stats?.criticalStockCount > 0 ? "text-amber-500" : "text-emerald-500")} /> 
                Alertas Activas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats?.criticalStockCount > 0 ? (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 space-y-2">
                  <p className="text-xs font-bold text-amber-500 flex items-center gap-2">
                    <Package size={14} /> Stock por debajo del mínimo
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Hay {stats.criticalStockCount} productos que requieren reposición inmediata para evitar quiebres.
                  </p>
                  <Badge variant="outline" className="text-[9px] border-amber-500/20 text-amber-500 font-black tracking-widest uppercase">
                    Revisar Inventario
                  </Badge>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <p className="text-xs font-bold text-emerald-500 flex items-center gap-2">
                    <CheckCircle2 size={14} /> Niveles de stock saludables
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Todos los productos con rotación activa están por encima del stock mínimo.
                  </p>
                </div>
              )}
              
              <div className="p-4 rounded-xl bg-[#dba100]/5 border border-[#dba100]/10 space-y-2">
                <p className="text-xs font-bold text-[#dba100] flex items-center gap-2">
                  <CreditCard size={14} /> Cobranzas Pendientes
                </p>
                <p className="text-[10px] text-zinc-400">
                  Recordá revisar las cuentas corrientes para gestionar el cobro de la deuda acumulada.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-[#dba100]" /> Ticket Promedio
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-white">
                {formatPrice(stats?.avgTicket || 0)}
              </div>
              <p className="text-[10px] text-zinc-500 font-medium mt-1">
                Promedio de los últimos 30 días.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CheckCircle2({ size, className }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
      <path d="m9 12 2 2 4-4"/>
    </svg>
  );
}
