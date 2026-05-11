import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Factory,
  Receipt,
  Truck,
  BarChart,
  Store,
  CreditCard,
  Settings,
} from "lucide-react";

export const menuList_dr = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    key: "dashboard",
    subRoutes: [
      {
        name: "Vistazo General",
        url: "/dashboard/general",
      },
      {
        name: "Ventas (BI)",
        url: "/dashboard/ventas",
      },
      {
        name: "Finanzas (CC)",
        url: "/dashboard/finanzas",
      },
      {
        name: "Inventario",
        url: "/dashboard/inventario",
      },
    ],
  },
  {
    name: "Proveedores",
    icon: Truck,
    key: "proveedores",
    url: "/proveedores",
  },
  {
    name: "Usuarios",
    icon: Users,
    key: "usuarios",
    subRoutes: [
      {
        name: "Lista usuarios",
        url: "/usuarios/lista",
      },
    ],
  },
  {
    name: "Productos",
    icon: Package,
    key: "productos",
    subRoutes: [
      {
        name: "Productos",
        url: "/productos",
      },
      {
        name: "Stock",
        url: "/stock",
      },
      {
        name: "Ajustes de Stock",
        url: "/stock/ajustes",
      },
    ],
  },
  {
    name: "Clientes",
    icon: Users,
    key: "clientes",
    subRoutes: [
      {
        name: "Client Matrix",
        url: "/intelligence/matrix",
      },
    ],
  },

  {
    name: "Compras",
    icon: ShoppingCart,
    key: "compras",
    subRoutes: [
      {
        name: "Compras",
        url: "/compras",
      },
    ],
  },
  {
    name: "Ventas",
    icon: CreditCard,
    key: "ventas",
    subRoutes: [
      {
        name: "Dashboard",
        url: "/ventas/dashboard",
      },
      {
        name: "Órdenes Central",
        url: "/ventas/ordenes",
      },
      {
        name: "Gestión de Ordenes",
        url: "/ventas/gestion",
      },
      {
        name: "Centro de Picking",
        url: "/ventas/picking",
      },
      {
        name: "Logística de Envíos",
        url: "/ventas/asignacion",
      },
      {
        name: "Rendición de Rutas",
        url: "/ventas/rendiciones",
      },
      {
        name: "Monitor Financiero",
        url: "/ventas/caja-diaria",
      },
      {
        name: "Tesorería Central",
        url: "/finanzas/tesoreria",
      },
      {
        name: "Ctas. Corrientes",
        url: "/ventas/cuentas",
      },
      {
        name: "Historial de Ventas",
        url: "/ventas/historial",
      },
      {
        name: "Historial de Cajas",
        url: "/ventas/historial-cajas",
      },
    ],
  },
  {
    name: "Manufactura",
    icon: Factory,
    key: "manufactura",
    subRoutes: [
      {
        name: "Órdenes de Producción",
        url: "/manufactura",
      },
      {
        name: "Nueva Producción",
        url: "/manufactura/nueva",
      },
      {
        name: "Recetas (BOM)",
        url: "/manufactura/recetas",
      },
      {
        name: "Simulación",
        url: "/manufactura/simulacion",
      },
      {
        name: "Reportes",
        url: "/manufactura/reportes",
      },
    ],
  },
  {
    name: "Gastos",
    icon: Receipt,
    key: "gastos",
    subRoutes: [
      {
        name: "Nuevo gasto",
        url: "/gastos/nuevo",
      },
      {
        name: "Lista gastos",
        url: "/gastos/lista",
      },
    ],
  },
  {
    name: "Distribución",
    icon: Truck,
    key: "distribucion",
    subRoutes: [
      {
        name: "Repartidores",
        url: "/distribucion/repartidores/lista",
      },
      {
        name: "Zonas reparto",
        url: "/distribucion/zonas/lista",
      },
    ],
  },
  {
    name: "Reportes",
    icon: BarChart,
    key: "reportes",
    subRoutes: [
      {
        name: "Rango de ventas",
        url: "/reportes/productos-vendidos-por-rango",
      },
    ],
  },

  {
    name: "Configuración",
    icon: Settings,
    key: "configuracion",
    subRoutes: [
      {
        name: "Roles y Permisos",
        url: "/configuracion/roles/lista",
      },
      {
        name: "Ajustes de Inteligencia",
        url: "/configuracion/inteligencia",
      },
    ],
  },
];
