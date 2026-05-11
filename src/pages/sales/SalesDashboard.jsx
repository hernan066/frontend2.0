import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Briefcase,
  DollarSign,
  TrendingUp,
  Clock,
  ChevronRight,
  Filter,
  Package,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGetOrdersQuery, useGetDashboardStatsQuery } from "@/api/salesApi";
import { formatPrice } from "@/utils/formaPrice";
import { useNavigate } from "react-router-dom";

function StatCard({ title, value, subtext, icon: Icon, color }) {
  return (
    <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden group">
      <div
        className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-${color}-500/5 blur-3xl rounded-full transition-all group-hover:bg-${color}-500/10`}
      />
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
          {title}
        </CardTitle>
        <div
          className={`p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-${color}-500`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-black text-white tracking-tight">
          {value}
        </div>
        <p className="text-[10px] text-zinc-600 mt-1 font-bold uppercase tracking-widest">
          {subtext}
        </p>
      </CardContent>
    </Card>
  );
}

export default function SalesDashboard() {
  const navigate = useNavigate();
  const { data: recentOrders, isLoading: loadingOrders } = useGetOrdersQuery({
    limit: 5,
  });
  const { data: statsData, isLoading: loadingStats } =
    useGetDashboardStatsQuery();

  const dashboardStats = statsData?.data || {};

  const stats = [
    {
      title: "Ventas Totales (Hoy)",
      value: loadingStats ? "..." : formatPrice(dashboardStats.todaySales || 0),
      subtext: loadingStats
        ? "Calculando..."
        : `${
            Number(dashboardStats.percentageChange) > 0 ? "+" : ""
          }${dashboardStats.percentageChange}% vs ayer`,
      icon: DollarSign,
      color: "emerald",
    },
    {
      title: "Órdenes Pendientes",
      value: loadingStats ? "..." : dashboardStats.pendingOrders || 0,
      subtext: "Por procesar",
      icon: Clock,
      color: "amber",
    },
    {
      title: "Tasa de Conversión",
      value: "N/A", // Placeholder until conversion logic is solid
      subtext: "Prospecto -> Cliente",
      icon: Zap,
      color: "blue",
    },
    {
      title: "Ticket Promedio",
      value: loadingStats ? "..." : formatPrice(dashboardStats.avgTicket || 0),
      subtext: "Últimos 30 días",
      icon: TrendingUp,
      color: "purple",
    },
  ];

  const sourceColors = {
    TPV: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    DASHBOARD: "bg-zinc-500/10 text-zinc-400 border-zinc-800",
    WEB: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    BOT: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    PRE_SALES: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  };

  const sourceBgColors = {
    TPV: "bg-blue-500",
    DASHBOARD: "bg-zinc-500",
    WEB: "bg-emerald-500",
    BOT: "bg-purple-500",
    PRE_SALES: "bg-amber-500",
  };

  // Calculate total for percentages
  const totalDistributed =
    dashboardStats.channelDistribution?.reduce(
      (acc, curr) => acc + curr.count,
      0,
    ) || 1;

  return (
    <div className="space-y-8 p-4 md:p-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Sales <span className="text-[#dba100]">Control Center</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Monitoreo en tiempo real de órdenes multi-canal y rendimiento
            comercial.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white"
            onClick={() => navigate("/ventas/ordenes")}
          >
            <Filter className="w-4 h-4 mr-2" /> Filtros Avanzados
          </Button>
          <Button
            className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black"
            onClick={() => navigate("/ventas/nueva")}
          >
            <Plus className="w-4 h-4 mr-2" /> Nueva Orden
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity / Pending Orders */}
        <Card className="lg:col-span-2 bg-[#0a0a0a] border-zinc-900 overflow-hidden shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-900/50 pb-4">
            <div>
              <CardTitle className="text-lg font-black text-white">
                Órdenes Recientes
              </CardTitle>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                Últimas transacciones registradas
              </p>
            </div>
            <Button
              variant="ghost"
              className="text-[10px] text-[#dba100] font-black uppercase tracking-widest hover:bg-[#dba100]/5"
            >
              Ver Todas <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-zinc-950">
              {loadingOrders ? (
                <div className="p-8 text-center text-zinc-600">
                  Cargando flujos...
                </div>
              ) : (
                (recentOrders?.data?.orders?.length > 0
                  ? recentOrders.data.orders
                  : []
                ).map((order, i) => (
                  <div
                    key={i}
                    className="p-4 hover:bg-zinc-900/30 transition-colors flex items-center justify-between group cursor-pointer"
                    onClick={() =>
                      order?._id && navigate(`/ventas/detalle/${order?._id}`)
                    }
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-500 font-bold group-hover:border-[#dba100]/30 transition-all">
                        {order?.orderGenerationType === "BOT" ? (
                          <MessageSquare className="w-4 h-4" />
                        ) : (
                          <Package className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white mb-0.5">
                          {order?.customer?.legalName ||
                            order?.business?.legalName ||
                            "Venta Rápida / TPV"}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            className={`text-[8px] font-black uppercase tracking-tighter ${
                              sourceColors[order?.orderGenerationType] ||
                              sourceColors.DASHBOARD
                            }`}
                          >
                            {order?.orderGenerationType || "TPV"}
                          </Badge>
                          <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                            #{order?.code || "1029"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-white">
                        {formatPrice(order?.totals?.amount || 0)}
                      </div>
                      <div
                        className={`text-[10px] font-black uppercase tracking-widest ${
                          order?.status === "OPEN"
                            ? "text-amber-500"
                            : "text-emerald-500"
                        }`}
                      >
                        {order?.status || "PENDIENTE"}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Channels / Quick Actions */}
        <div className="space-y-6">
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl p-6">
            <CardTitle className="text-sm font-black text-white uppercase tracking-widest mb-6 border-b border-zinc-900 pb-4">
              Distribución por Canal
            </CardTitle>
            <div className="space-y-4">
              {loadingStats ? (
                <p className="text-zinc-600 text-xs">Cargando...</p>
              ) : (
                dashboardStats.channelDistribution?.map((c, i) => {
                  const percentage = Math.round(
                    (c.count / totalDistributed) * 100,
                  );
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-bold">
                        <span className="text-zinc-500 uppercase tracking-widest">
                          {c._id || "DESCONOCIDO"}
                        </span>
                        <span className="text-white">
                          {percentage}% ({c.count})
                        </span>
                      </div>
                      <div className="h-1 w-full bg-zinc-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${sourceBgColors[c._id] || "bg-zinc-500"} rounded-full`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-[#dba100]/10 to-transparent border-[#dba100]/20 p-6 relative overflow-hidden group">
            <div className="relative z-10">
              <Zap className="w-8 h-8 text-[#dba100] mb-4" />
              <h3 className="text-lg font-black text-white mb-2 leading-tight">
                Acceso Rápido <br /> Inteligencia de Ventas
              </h3>
              <p className="text-xs text-zinc-500 mb-4 font-medium leading-relaxed">
                Analiza el rendimiento por zona, repartidor y categoría de
                producto en tiempo real.
              </p>
              <Button className="w-full bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-tighter text-xs h-10">
                Lanzar Reporte BI
              </Button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#dba100]/5 -mr-8 -mt-8 rotate-45 group-hover:bg-[#dba100]/10 transition-all" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function Plus({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}

function MessageSquare({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  );
}
