import React from "react";
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Truck,
  Store,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { DRLoading } from "@/components/DRLoading";

import { formatPrice } from "@/utils/formaPrice";
import { useGetAllActiveSessionsQuery } from "@/api/cashierApi";
import { useGetShipmentsQuery } from "@/api/salesApi";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function FinanceOverview() {
  // 1. Fetch Active TPV Sessions (Cashiers)
  const {
    data: sessionsData,
    isLoading: isLoadingSessions,
    refetch: refetchSessions,
  } = useGetAllActiveSessionsQuery();

  // 2. Fetch Active Shipments (Money in the street)
  const { data: shipmentData, isLoading: isLoadingShipments } =
    useGetShipmentsQuery();

  const activeSessions = sessionsData?.sessions || [];
  // Filter for active shipments (Money waiting to be settled)
  const activeShipments =
    shipmentData?.shipments?.filter((s) =>
      ["ON_ROUTE", "LOADING"].includes(s.status),
    ) || [];

  // --- CALCULATIONS ---
  // TPV Balance
  const totalInBox = activeSessions.reduce(
    (acc, s) => acc + (s.liveStats?.systemTotals?.balance || 0),
    0,
  );

  // Street Balance (Rough estimate)
  const totalInStreet = activeShipments.reduce((acc, s) => {
    // Calculate total order value
    return (
      acc +
      (s.orders?.reduce((oAcc, o) => oAcc + (o.totals?.amount || 0), 0) || 0)
    );
  }, 0);

  const totalCompanyAssets = totalInBox + totalInStreet;

  if (isLoadingSessions || isLoadingShipments) return <DRLoading />;

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Monitor <span className="text-[#dba100]">Financiero</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Supervisión de tesorería en tiempo real.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={refetchSessions}
          className="border-zinc-800 text-zinc-400 hover:text-white"
        >
          <RefreshCw className="size-4 mr-2" /> Actualizar
        </Button>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* TOTAL */}
        <Card className="bg-[#0a0a0a]/50 border-[#dba100]/30 shadow-[0_0_30px_rgba(219,161,0,0.05)] col-span-1 md:col-span-3 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase font-black tracking-widest text-[#dba100]">
              Total Flujo Activo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-white">
              {formatPrice(totalCompanyAssets)}
            </div>
            <p className="text-zinc-500 text-xs mt-1">
              Suma de Cajas TPV + Rutas en Calle
            </p>
          </CardContent>
        </Card>

        {/* BOXES */}
        <Card className="bg-[#0a0a0a] border-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2">
              <Store className="size-4" /> En Cajas TPV
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {formatPrice(totalInBox)}
            </div>
            <p className="text-zinc-500 text-xs mt-1">
              {activeSessions.length} Cajas Abiertas
            </p>
          </CardContent>
        </Card>

        {/* STREET */}
        <Card className="bg-[#0a0a0a] border-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2">
              <Truck className="size-4" /> En Calle (Rutas)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {formatPrice(totalInStreet)}
            </div>
            <p className="text-zinc-500 text-xs mt-1">
              {activeShipments.length} rutas activas
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ACTIVE TPV SESSIONS */}
        <Card className="bg-[#0a0a0a] border-zinc-900 h-full">
          <CardHeader>
            <CardTitle className="text-white font-bold text-lg flex items-center gap-2">
              <Store className="text-[#dba100] size-5" /> Cajas TPV Activas
            </CardTitle>
            <CardDescription>
              Sesiones de punto de venta abiertas actualmente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeSessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[200px] text-zinc-600">
                <Store className="size-10 mb-2 opacity-20" />
                <p className="text-sm font-medium">No hay cajas abiertas</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-zinc-900/50">
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase">
                      Usuario
                    </TableHead>
                    <TableHead className="text-zinc-400 font-bold text-[10px] uppercase">
                      Apertura
                    </TableHead>
                    <TableHead className="text-right text-zinc-400 font-bold text-[10px] uppercase">
                      Balance
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeSessions.map((session) => (
                    <TableRow
                      key={session._id}
                      className="border-zinc-900 hover:bg-zinc-900/40"
                    >
                      <TableCell className="font-medium text-white">
                        {session.user?.name} {session.user?.lastName}
                      </TableCell>
                      <TableCell className="text-zinc-500 text-xs">
                        {new Date(session.openedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        hs
                      </TableCell>
                      <TableCell className="text-right font-bold text-[#dba100]">
                        {formatPrice(
                          session.liveStats?.systemTotals?.balance || 0,
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* ACTIVE SHIPMENTS PREVIEW */}
        <Card className="bg-[#0a0a0a] border-zinc-900 h-full">
          <CardHeader>
            <CardTitle className="text-white font-bold text-lg flex items-center gap-2">
              <Truck className="text-[#dba100] size-5" /> Rutas en Tránsito
            </CardTitle>
            <CardDescription>
              Dinero estimado en poder de repartidores.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeShipments.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[200px] text-zinc-600">
                <Truck className="size-10 mb-2 opacity-20" />
                <p className="text-sm font-medium">No hay rutas activas</p>
              </div>
            ) : (
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-3">
                  {activeShipments.map((shipment) => {
                    // Quick calc
                    const estimated =
                      shipment.orders?.reduce(
                        (acc, o) => acc + (o.totals?.amount || 0),
                        0,
                      ) || 0;
                    return (
                      <div
                        key={shipment._id}
                        className="p-3 bg-zinc-950 rounded-lg border border-zinc-900 flex justify-between items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-bold text-sm">
                              {shipment.driver?.name}{" "}
                              {shipment.driver?.lastName}
                            </span>
                            <Badge
                              variant="outline"
                              className="text-[10px] border-zinc-800 text-zinc-500"
                            >
                              {shipment.vehicle?.patent}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-zinc-500 uppercase font-black">
                            {shipment.orders?.length} Pedidos
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="block text-white font-bold">
                            {formatPrice(estimated)}
                          </span>
                          <span className="text-[10px] text-zinc-600 uppercase">
                            Estimado
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
