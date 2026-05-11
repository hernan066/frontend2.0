import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  Clock,
  FileText,
  CreditCard,
  Settings,
  Wallet,
} from "lucide-react";
import {
  useGetBuysQuery,
  useGetBuysSummaryQuery,
  useGetBuyPaymentsQuery,
} from "@/api/buyApi";
import { useGetPurchaseOrdersQuery } from "@/api/purchaseOrderApi";
import { useGetPurchaseAdjustmentsQuery } from "@/api/purchaseAdjustmentApi";

// Tables
import { OrderBuyTable } from "./components/OrderBuyTable";
import { PurchasesTable } from "./components/PurchasesTable";
import { PaymentsTable } from "./components/PaymentsTable";
import { AdjustmentsTable } from "./components/AdjustmentsTable";

export default function Buys() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "orders"
  );

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (value) => {
    setActiveTab(value);
    setSearchParams({ tab: value });
  };

  // Queries
  const { data: purchaseOrders, isLoading: l1 } = useGetPurchaseOrdersQuery();
  const { data: dataBuys, isLoading: l2 } = useGetBuysQuery();
  const { data: dataPayments, isLoading: l3 } = useGetBuyPaymentsQuery();
  const { data: dataAdjustments, isLoading: l4 } =
    useGetPurchaseAdjustmentsQuery();
  const { data: summaryData, isLoading: l5 } = useGetBuysSummaryQuery();

  const stats = summaryData || {
    pendingApproval: 0,
    pendingPayment: 0,
    currentMonthTotal: 0,
    percentageVariation: 0,
  };

  const totalDebt = (
    dataBuys?.data || (Array.isArray(dataBuys) ? dataBuys : [])
  ).reduce((acc, buy) => {
    const totalPayments =
      buy.payments?.reduce((pAcc, p) => pAcc + p.amount, 0) || 0;
    const balance = (buy.total || 0) - totalPayments;
    return acc + (balance > 0 ? balance : 0);
  }, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Compras
          </h1>
          <p className="text-zinc-400">
            Gestioná todo el flujo de compras, desde la orden hasta el pago.
          </p>
        </div>
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Nuevo
                </Button>
              </DropdownMenuTrigger>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-zinc-950 border-zinc-800 text-zinc-200"
            >
              <DropdownMenuLabel>Crear nuevo...</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-zinc-800" />
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-zinc-800 focus:text-white"
              >
                <Link to="/compras/ordenes/nueva">
                  <FileText className="mr-2 h-4 w-4 text-zinc-400" />
                  Orden de Compra
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-zinc-800 focus:text-white"
              >
                <Link to="/compras/nueva">
                  <ShoppingBag className="mr-2 h-4 w-4 text-zinc-400" />
                  Compra Directa (Factura)
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-zinc-800 focus:text-white"
              >
                <Link to="/compras/pagos/nuevo">
                  <CreditCard className="mr-2 h-4 w-4 text-zinc-400" />
                  Pago a Proveedor
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Pendientes de Aprobación
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">
              {l5 ? "..." : stats.pendingApproval}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Órdenes esperando revisión
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Pendientes de Pago
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {l5 ? "..." : stats.pendingPayment}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Compras Facturadas sin saldar
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Deuda a Proveedores
            </CardTitle>
            <Wallet className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">
              {l2
                ? "..."
                : new Intl.NumberFormat("es-AR", {
                    style: "currency",
                    currency: "ARS",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  }).format(totalDebt || 0)}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Total acumulado pendiente
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-950 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-200">
              Comprado este Mes
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {l5
                ? "..."
                : new Intl.NumberFormat("es-AR", {
                    style: "currency",
                    currency: "ARS",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  }).format(stats.currentMonthTotal || 0)}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              <span
                className={
                  stats.percentageVariation >= 0
                    ? "text-green-500"
                    : "text-red-500"
                }
              >
                {stats.percentageVariation > 0 ? "+" : ""}
                {stats.percentageVariation}%
              </span>{" "}
              vs mes anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Data */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="space-y-4"
      >
        <TabsList className="bg-zinc-900 border-zinc-800 w-full justify-start h-auto p-1 flex-wrap">
          <TabsTrigger
            value="orders"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
          >
            <FileText className="mr-2 h-4 w-4" />
            Planificadas ({purchaseOrders?.data?.length || 0})
          </TabsTrigger>
          <TabsTrigger
            value="buys"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            Realizadas (
            {dataBuys?.data?.length ||
              (Array.isArray(dataBuys) ? dataBuys.length : 0)}
            )
          </TabsTrigger>
          <TabsTrigger
            value="payments"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Pagos (
            {dataPayments?.data?.length ||
              (Array.isArray(dataPayments) ? dataPayments.length : 0)}
            )
          </TabsTrigger>
          <TabsTrigger
            value="adjustments"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
          >
            <Settings className="mr-2 h-4 w-4" />
            Ajustes (
            {dataAdjustments?.data?.length ||
              (Array.isArray(dataAdjustments) ? dataAdjustments.length : 0)}
            )
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="orders"
          className="space-y-4 focus-visible:outline-none"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-white">
              Órdenes de Compra
            </h3>
            <p className="text-sm text-zinc-500">
              Planifica tus compras y solicita aprobación.
            </p>
          </div>
          <OrderBuyTable orders={purchaseOrders} isLoading={l1} />
        </TabsContent>

        <TabsContent
          value="buys"
          className="space-y-4 focus-visible:outline-none"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-white">
              Compras Registradas
            </h3>
            <p className="text-sm text-zinc-500">
              Historial de facturas y recepciones de mercadería.
            </p>
          </div>
          <PurchasesTable buys={dataBuys} isLoading={l2} />
        </TabsContent>

        <TabsContent
          value="payments"
          className="space-y-4 focus-visible:outline-none"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-white">Pagos Realizados</h3>
            <p className="text-sm text-zinc-500">
              Registro de salidas de dinero a proveedores.
            </p>
          </div>
          <PaymentsTable payments={dataPayments} isLoading={l3} />
        </TabsContent>

        <TabsContent
          value="adjustments"
          className="space-y-4 focus-visible:outline-none"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-white">
              Ajustes y Devoluciones
            </h3>
            <p className="text-sm text-zinc-500">
              Notas de crédito, devoluciones y correcciones.
            </p>
          </div>
          <AdjustmentsTable adjustments={dataAdjustments} isLoading={l4} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
