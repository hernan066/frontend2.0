import DashboardGeneral from "@/pages/dashboard/DashboardGeneral";
import DashboardSalesBI from "@/pages/dashboard/DashboardSalesBI";
import DashboardFinance from "@/pages/dashboard/DashboardFinance";
import DashboardInventory from "@/pages/dashboard/DashboardInventory";
import IntelligenceDashboard from "@/pages/dashboard/IntelligenceDashboard";
import ClientMatrix from "@/pages/businness/ClientMatrix";
import BusinessProfile from "@/pages/businness/BusinessProfile";
import BusinessCreate from "@/pages/businness/BusinessCreate";
import BusinessEdit from "@/pages/businness/BusinessEdit";

import ListUsers from "@/pages/users/list-users";
import CreateNewUser from "@/pages/users/new-user";
import EditUser from "@/pages/users/edit-user";
import Products from "@/pages/products";
import ProductDetail from "@/pages/products/product-detail";
import CreateProduct from "@/pages/products/product-create";
import EditProduct from "@/pages/products/product-edit";
// Distribution
import TrucksList from "../pages/distribution/trucks/TrucksList";
import ZonesList from "../pages/distribution/zones/ZonesList";
import ZoneEditor from "../pages/distribution/zones/ZoneEditor";
import RoleList from "@/pages/config/roles/RoleList";
import RoleEditor from "@/pages/config/roles/RoleEditor";
import KpiSettings from "@/pages/config/intelligence/KpiSettings";
import Stock from "@/pages/stock";
import StockAdjustments from "@/pages/stock/StockAdjustments";
import Buys from "@/pages/buys";

// Sales Module Components
import SalesDashboard from "@/pages/sales/SalesDashboard";
import OrdersList from "@/pages/sales/OrdersList";
import SalesNewOrder from "@/pages/sales/SalesNewOrder";
import OrderDetail from "@/pages/sales/OrderDetail";
import TrafficControl from "@/pages/sales/TrafficControl";
import WarehouseLoading from "@/pages/sales/WarehouseLoading";
import WarehousePicking from "@/pages/sales/WarehousePicking";
import DriverRoute from "@/pages/sales/DriverRoute";
import SalesHistory from "@/pages/sales/SalesHistory";
import CashSessionHistory from "@/pages/sales/CashSessionHistory";
import SessionDetail from "@/pages/sales/SessionDetail";
import SaleDetail from "@/pages/sales/SaleDetail";
import QuickOrder from "@/pages/sales/QuickOrder";
import EditSalesOrder from "@/pages/sales/EditSalesOrder";
import OrderManagement from "@/pages/sales/order-management/OrderManagement";
import ShipmentSettlement from "@/pages/sales/ShipmentSettlement";
import FinanceOverview from "@/pages/finance/FinanceOverview";
import TreasuryManagement from "@/pages/finance/TreasuryManagement";
import ClientAccounts from "@/pages/sales/accounts/ClientAccounts";
import ClientAccountDetail from "@/pages/sales/accounts/ClientAccountDetail";

// Buys Module Components
import NewOrder from "@/pages/buys/orders/order-new";
import EditOrder from "@/pages/buys/orders/order-edit";
import OrderBuyDetails from "@/pages/buys/orders/order-detail";
import NewBuy from "@/pages/buys/buys/buy-new";
import BuyDetail from "@/pages/buys/buys/buy-detail";
import NewReceipt from "@/pages/buys/buys/receipt-new";
import NewPayment from "@/pages/buys/payments/payment-new";
import PaymentDetail from "@/pages/buys/payments/payment-detail";
import PaymentByBuyId from "@/pages/buys/payments/payment-by-buy";
import NewAdjustment from "@/pages/buys/adjustments/adjustment-new";
import AdjustmentDetail from "@/pages/buys/adjustments/adjustment-detail";

// Suppliers Module Components
import Suppliers from "@/pages/suppliers";
import NewSupplier from "@/pages/suppliers/supplier-new";
import EditSupplier from "@/pages/suppliers/supplier-edit";
import SupplierDetail from "@/pages/suppliers/supplier-detail";

// Manufacturing Module Components
import Manufacturing from "@/pages/manufacturing/Manufacturing";
import ManufacturingDetail from "@/pages/manufacturing/ManufacturingDetail";
import NewProduction from "@/pages/manufacturing/NewProduction";
import Recipes from "@/pages/manufacturing/Recipes";
import NewRecipe from "@/pages/manufacturing/NewRecipe";
import ProductionSimulation from "@/pages/manufacturing/ProductionSimulation";
import ManufacturingReports from "@/pages/manufacturing/ManufacturingReports";

export const routes_dr = [
  {
    route: "/dashboard",
    component: <DashboardGeneral />,
    name: "Dashboard",
  },
  {
    route: "/dashboard/general",
    component: <DashboardGeneral />,
    name: "Vistazo General",
  },
  {
    route: "/dashboard/ventas",
    component: <DashboardSalesBI />,
    name: "Ventas (BI)",
  },
  {
    route: "/dashboard/finanzas",
    component: <DashboardFinance />,
    name: "Finanzas (CC)",
  },
  {
    route: "/dashboard/inventario",
    component: <DashboardInventory />,
    name: "Inventario",
  },
  {
    route: "/intelligence",
    component: <IntelligenceDashboard />,
    name: "Intelligence",
  },
  {
    route: "/intelligence/matrix",
    component: <ClientMatrix />,
    name: "Client Matrix",
  },
  {
    route: "/intelligence/profile/:id",
    component: <BusinessProfile />,
    name: "Perfil de Negocio",
  },
  {
    route: "/intelligence/nuevo",
    component: <BusinessCreate />,
    name: "Nuevo Negocio",
  },
  {
    route: "/intelligence/editar/:id",
    component: <BusinessEdit />,
    name: "Editar Negocio",
  },

  {
    route: "/usuarios/lista",
    component: <ListUsers />,
    name: "Lista de Usuarios",
  },
  {
    route: "/usuarios/nuevo",
    component: <CreateNewUser />,
    name: "Crear Usuario",
  },
  {
    route: "/usuarios/editar/:id",
    component: <EditUser />,
    name: "Editar Usuario",
  },
  {
    route: "/productos",
    component: <Products />,
    name: "Catálogo de Productos",
  },
  {
    route: "/productos/detalle/:id",
    component: <ProductDetail />,
    name: "Detalle de Producto",
  },
  {
    route: "/productos/nuevo",
    component: <CreateProduct />,
    name: "Nuevo Producto",
  },
  {
    route: "/productos/editar/:id",
    component: <EditProduct />,
    name: "Editar Producto",
  },
  {
    route: "/stock",
    component: <Stock />,
    name: "Stock",
  },
  {
    route: "/stock/ajustes",
    component: <StockAdjustments />,
    name: "Ajustes de Stock",
  },
  // Buys Module
  {
    route: "/compras",
    component: <Buys />,
    name: "Compras",
  },
  {
    route: "/compras/ordenes/nueva",
    component: <NewOrder />,
    name: "Nueva Orden",
  },
  {
    route: "/compras/ordenes/editar/:id",
    component: <EditOrder />,
    name: "Editar Orden",
  },
  {
    route: "/compras/ordenes/:id",
    component: <OrderBuyDetails />,
    name: "Detalle de Orden",
  },
  {
    route: "/compras/nueva",
    component: <NewBuy />,
    name: "Nueva Compra",
  },
  {
    route: "/compras/detalle/:id",
    component: <BuyDetail />,
    name: "Detalle de Compra",
  },
  {
    route: "/compras/recepciones/nueva/:id",
    component: <NewReceipt />,
    name: "Nueva Recepción",
  },
  {
    route: "/compras/pagos/nuevo",
    component: <NewPayment />,
    name: "Nuevo Pago",
  },
  {
    route: "/compras/pagos/:id",
    component: <PaymentDetail />,
    name: "Detalle de Pago",
  },
  {
    route: "/compras/pagos/registrar-pago/:id",
    component: <PaymentByBuyId />,
    name: "Registrar Pago",
  },
  {
    route: "/compras/ajustes/nuevo",
    component: <NewAdjustment />,
    name: "Nuevo Ajuste",
  },
  {
    route: "/compras/ajustes/:id",
    component: <AdjustmentDetail />,
    name: "Detalle de Ajuste",
  },
  // Suppliers Module
  {
    route: "/proveedores",
    component: <Suppliers />,
    name: "Proveedores",
  },
  {
    route: "/proveedores/nuevo",
    component: <NewSupplier />,
    name: "Nuevo Proveedor",
  },
  {
    route: "/proveedores/detalle/:id",
    component: <SupplierDetail />,
    name: "Detalle de Proveedor",
  },
  {
    route: "/proveedores/editar/:id",
    component: <EditSupplier />,
    name: "Editar Proveedor",
  },
  // Sales Module
  {
    route: "/ventas/dashboard",
    component: <SalesDashboard />,
    name: "Dashboard de Ventas",
  },
  {
    route: "/ventas/ordenes",
    component: <OrdersList />,
    name: "Listado de Órdenes",
  },
  {
    route: "/ventas/gestion",
    component: <OrderManagement />,
    name: "Gestión de Órdenes (Beta)",
  },
  {
    route: "/ventas/nueva",
    component: <SalesNewOrder />,
    name: "Nueva Orden de Venta",
  },
  {
    route: "/ventas/detalle/:id",
    component: <OrderDetail />,
    name: "Detalle de Orden",
  },
  {
    route: "/ventas/asignacion",
    component: <TrafficControl />,
    name: "Control de Tráfico",
  },
  {
    route: "/ventas/carga",
    component: <WarehouseLoading />,
    name: "Centro de Carga",
  },
  {
    route: "/ventas/picking",
    component: <WarehousePicking />,
    name: "Centro de Picking",
  },
  {
    route: "/ventas/reparto",
    component: <DriverRoute />,
    name: "Modo Reparto (Chofer)",
  },
  {
    route: "/ventas/caja-diaria",
    component: <FinanceOverview />,
    name: "Monitor Financiero",
  },
  {
    route: "/ventas/cuentas",
    component: <ClientAccounts />,
    name: "Cuentas Corrientes",
  },
  {
    route: "/ventas/cuentas/:id",
    component: <ClientAccountDetail />,
    name: "Detalle de Cuenta",
  },
  {
    route: "/finanzas/tesoreria",
    component: <TreasuryManagement />,
    name: "Tesorería Central",
  },
  {
    route: "/ventas/historial",
    component: <SalesHistory />,
    name: "Historial de Ventas",
  },
  {
    route: "/ventas/rendiciones",
    component: <ShipmentSettlement />,
    name: "Rendición de Rutas",
  },
  {
    route: "/ventas/historial/:id",
    component: <SaleDetail />,
    name: "Detalle de Venta",
  },
  {
    route: "/ventas/historial-cajas",
    component: <CashSessionHistory />,
    name: "Historial de Sesiones de Caja",
  },
  {
    route: "/ventas/historial-cajas/:id",
    component: <SessionDetail />,
    name: "Detalle de Sesión de Caja",
  },
  {
    route: "/ventas/quick-order",
    component: <QuickOrder />,
    name: "Nueva Venta Rápida",
  },
  {
    route: "/ventas/ordenes/editar/:id",
    component: <EditSalesOrder />,
    name: "Editar Orden",
  },
  // Distribution
  {
    route: "/distribucion/repartidores/lista",
    component: <TrucksList />,
    name: "Lista de Repartidores",
  },
  {
    route: "/distribucion/zonas/lista",
    component: <ZonesList />,
    name: "Lista de Zonas",
  },
  {
    route: "/distribucion/zonas/nueva",
    component: <ZoneEditor />,
    name: "Nueva Zona",
  },
  {
    route: "/distribucion/zonas/editar/:id",
    component: <ZoneEditor />,
    name: "Editar Zona",
  },

  // Config - Roles
  {
    route: "/configuracion/roles/lista",
    component: <RoleList />,
    name: "Roles y Permisos",
  },
  {
    route: "/configuracion/inteligencia",
    component: <KpiSettings />,
    name: "Ajustes de Inteligencia",
  },
  {
    route: "/configuracion/roles/nuevo",
    component: <RoleEditor />,
    name: "Nuevo Rol",
  },
  {
    route: "/configuracion/roles/editar/:id",
    component: <RoleEditor />,
    name: "Editar Rol",
  },

  // Manufacturing Module
  {
    route: "/manufactura",
    component: <Manufacturing />,
    name: "Manufactura",
  },
  {
    route: "/manufactura/detalle/:id",
    component: <ManufacturingDetail />,
    name: "Detalle de Producción",
  },
  {
    route: "/manufactura/nueva",
    component: <NewProduction />,
    name: "Nueva Producción",
  },
  {
    route: "/manufactura/recetas",
    component: <Recipes />,
    name: "Recetas",
  },
  {
    route: "/manufactura/recetas/nueva",
    component: <NewRecipe />,
    name: "Nueva Receta",
  },
  {
    route: "/manufactura/simulacion",
    component: <ProductionSimulation />,
    name: "Simulación de Producción",
  },
  {
    route: "/manufactura/reportes",
    component: <ManufacturingReports />,
    name: "Reportes de Manufactura",
  },
];
