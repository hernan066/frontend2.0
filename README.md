# 🚀 OurMarket ERP & Business Intelligence — Frontend v2.0

Bienvenido al frontend de **OurMarket Software Update 2.0**, la plataforma administrativa, comercial y de inteligencia de negocios (BI) de última generación diseñada para la gestión integral de pequeñas y medianas empresas (PYMEs).

Este cliente web ha sido construido bajo un ecosistema moderno y robusto basado en **React 19**, **Vite** y **Redux Toolkit**, proporcionando una experiencia fluida, rápida y de alto rendimiento (SPA). Su interfaz cuenta con un diseño estético premium con una estética **Grayscale Dark** y acentos en **Dorado (Gold)**, completamente responsiva e interactiva.

---

## 🎨 Diseño y Estética Premium
El diseño visual está diseñado para cautivar desde el primer vistazo:
- **Esquema de Colores**: Basado en una paleta muy oscura (*Zinc/Slate Dark* `#0a0a0a`) con acentos vibrantes de color oro (`#dca100`) que guían las acciones principales.
- **Glassmorphism**: Efectos sutiles de desenfoque de fondo (`backdrop-filter`) para modales, dropdowns y elementos flotantes, logrando una sensación moderna y limpia.
- **Transiciones y Micro-animaciones**: Transiciones suaves al pasar el mouse (`hover`) e interacciones fluidas que hacen sentir viva la interfaz.
- **Alertas y Mensajes**: Integración de SweetAlert2 personalizada para complementar la paleta de colores oscuros del sistema y Sonner para notificaciones Toast ligeras.

---

## 🧩 Módulos del Sistema

Nuestra aplicación está dividida en submódulos especializados de alto rendimiento:

### 1. 📊 Centro de Inteligencia y Dashboards (BI)
- **Vistazo General**: KPIS comerciales consolidados de salud financiera, ventas y rotación de stock.
- **Ventas (BI)**: Análisis descriptivo e interactivo de ventas, tendencias de facturación, y márgenes mediante gráficos de `Recharts`.
- **Finanzas (CC)**: Estado general de cuentas corrientes, proyecciones de cobro y deudas.
- **Inventario**: Análisis de rotación de stock, valorización de inventario actual y alertas de quiebre.

### 2. 💰 Gestión de Ventas y Cuentas Corrientes (CC)
- **Punto de Venta (TPV)**: Terminal de venta rápida integrada con gestión de sesiones de caja, arqueos y retiros.
- **Órdenes de Venta**: Flujo completo de pedidos desde la cotización, carga de picking, asignación a choferes y despacho final.
- **Monitor Financiero / Caja Diaria**: Control de ingresos y egresos de efectivo en tiempo real.
- **Cuentas Corrientes**: Gestión detallada de la cuenta corriente de clientes, emisión de recibos y compensación de deudas.

### 3. 📦 Compras y Proveedores
- **Órdenes de Compra**: Ciclo completo de solicitudes de abastecimiento a proveedores con aprobaciones.
- **Recepción de Mercadería**: Comprobación física de stock recibido y registro de lotes de productos.
- **Gestión de Proveedores**: Catálogo centralizado con historial de compras, saldos acreedores y pagos realizados.

### 4. ⚙️ Manufactura y Producción (BOM)
- **Recetas / Fórmulas (BOM)**: Creación de recetas multicomponente especificando insumos necesarios y costos de producción.
- **Órdenes de Producción**: Control de lotes de manufactura en proceso y completados.
- **Simulador de Producción**: Cálculo automático de viabilidad de producción basado en el stock actual de materias primas.

### 5. 🚚 Distribución y Logística
- **Zonas y Subzonas**: Delimitación geográfica de rutas de despacho de pedidos.
- **Gestión de Choferes / Repartidores**: Control de camiones de reparto, asignación de carga de picking, control de tráfico y rendición final de viajes.

### 6. 🔐 Configuración, Usuarios y Roles
- **Control de Acceso (RBAC)**: Editor avanzado para la creación de roles personalizados con asignación minuciosa de permisos de lectura y escritura.
- **Gestión de Usuarios**: Registro, desactivación e historial de empleados mediante **Clerk Authentication**.

---

## 🛠️ Tecnologías Clave y Dependencias

| Categoría | Tecnología / Librería | Descripción |
| :--- | :--- | :--- |
| **Core** | `React v19.2`, `Vite v7.2` | Framework reactivo de última generación y empaquetador ultrarrápido. |
| **Estilos** | `Tailwind CSS v3.4`, `PostCSS`, `Lucide React` | Motor de CSS utilitario y conjunto de íconos vectoriales modernos. |
| **Estado** | `Redux Toolkit v2.11`, `React Redux` | Arquitectura de estado global predictiva y optimizada. |
| **API Cliente** | `Axios`, `RTK Query` | Clientes HTTP robustos con manejo automático de cache, reintentos e invalidación. |
| **Autenticación**| `@clerk/clerk-react`, `@clerk/localizations` | Autenticación integrada y control de sesiones multiusuario. |
| **Gráficos** | `Recharts v2.15` | Gráficos e indicadores vectoriales (SVG) interactivos e interactivos. |
| **Mapas / Geo** | `@react-google-maps/api`, `use-places-autocomplete` | Integración con Google Maps para geolocalización de clientes y optimización de rutas. |
| **Notificaciones**| `Sonner v2.0`, `SweetAlert2 v11.26` | Toasts elegantes y modales fluidos con soporte nativo de blur. |
| **Formularios** | `React Hook Form`, `Zod`, `@hookform/resolvers` | Gestión y validación declarativa de datos de entrada con tipado seguro. |
| **Fechas** | `date-fns v4.1`, `moment-timezone` | Manipulación precisa de fechas y zonas horarias en reportes dinámicos. |
| **Tiempo Real** | `socket.io-client` | Conectividad bidireccional instantánea para recibir notificaciones del servidor. |

---

## 📁 Estructura del Directorio `src`

El proyecto sigue una organización limpia orientada a componentes, vistas y manejo de estado:

```text
src/
├── api/                  # Clientes API dedicados e integración de RTK Query
├── assets/               # Recursos estáticos (imágenes, logos, etc.)
├── components/           # Componentes UI reutilizables
│   ├── layout/           # Sidebar, Navbar, Centro de Notificaciones y Layout General
│   ├── ui/               # Primitivas de Shadcn UI (botones, inputs, selectores, etc.)
│   ├── dashboard/        # Componentes dedicados para paneles BI
│   └── tpv/              # Subcomponentes exclusivos de la pantalla del Terminal Punto de Venta
├── data/                 # Constantes fijas y diccionarios de datos del negocio
├── lib/                  # Utilidades compartidas generales y manejadores de imágenes (ImageKit)
├── pages/                # Vistas principales del sistema organizadas por módulos
│   ├── auth/             # Login, perfil y recuperación de accesos
│   ├── dashboard/        # Dashboard General, BI de Ventas, CC de Finanzas, Stock
│   ├── sales/            # Órdenes de venta, despacho, picking y cuentas corrientes
│   ├── buys/             # Flujo de compras, recepciones de mercadería y pagos
│   ├── manufacturing/    # Producción, simulación y reporte de recetas
│   └── ...               # Otros módulos funcionales
├── reduxToolkit/         # Slices globales de Redux (auth, cart, map, store, ui)
├── router/               # Enrutamiento jerárquico protegido (React Router v7)
└── utils/                # Utilidades de conversión, monedas y formateo
```

---

## 🚀 Guía de Inicio Rápido

Sigue estos pasos para levantar el entorno de desarrollo local:

### 1. Requisitos Previos
Asegúrate de contar con las siguientes herramientas instaladas globalmente:
- **Node.js** (v18.0.0 o superior recomendado, compatible con v20+)
- **npm** (v10.0.0 o superior)

### 2. Clonar el repositorio e instalar dependencias
```bash
# Navega al directorio del frontend
cd frontend2.0

# Instala todas las dependencias listadas
npm install
```

### 3. Configurar Variables de Entorno
Crea un archivo `.env` en la raíz de la carpeta `frontend2.0/` basándote en el archivo de ejemplo `.env.example`:

```bash
cp .env.example .env
```

Completa las variables necesarias para el funcionamiento del ecosistema:
```env
# Configuración de ImageKit para almacenamiento y visualización de imágenes de productos
VITE_APP_IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/tu_endpoint
VITE_APP_IMAGEKIT_PUBLIC_KEY=tu_public_key
VITE_APP_IMAGEKIT_PRIVATE_KEY=tu_private_key

# Dirección de la API del Servidor Backend
VITE_APP_API_URL=http://localhost:5000/api
VITE_APP_SOCKET_URL=http://localhost:5000

# Activación del módulo de Punto de Venta (TPV)
VITE_APP_TPV=true

# Credenciales de Google Maps para asignación de rutas y geolocalización
VITE_APP_MAP_API_KEY=tu_google_maps_api_key

# Credenciales de Clerk para Autenticación del Personal
VITE_CLERK_PUBLISHABLE_KEY=pk_test_tu_clerk_publishable_key
```

### 4. Ejecutar el Servidor de Desarrollo
```bash
npm run dev
```
La aplicación se levantará localmente en [http://localhost:5173](http://localhost:5173).

---

## 📦 Scripts de Producción Disponibles

En la raíz del proyecto cuentas con los siguientes comandos configurados en el `package.json`:

- **`npm run dev`**: Levanta el entorno de desarrollo local con Vite con Hot Module Replacement (HMR).
- **`npm run build`**: Compila y optimiza el código fuente para producción, generando los archivos estáticos listos para desplegar en `/dist`.
- **`npm run lint`**: Ejecuta ESLint sobre el proyecto para auditar y asegurar la consistencia del código JavaScript y React.
- **`npm run preview`**: Levanta de forma local la compilación previa de producción generada en `/dist` para realizar pruebas de pre-despliegue.

---

## 🛡️ Estándares de Desarrollo
- **Clean Code & Single Responsibility**: Cada vista y componente de la carpeta `pages/` y `components/` debe encargarse de un único flujo funcional claro.
- **Gestión de Estado Centralizada**: Toda acción que involucre el carrito del TPV, la carga del mapa, la sesión de autenticación y modales globales debe canalizarse mediante Redux Toolkit en `reduxToolkit/`.
- **Integridad de API**: No realices llamadas a Axios ad-hoc directamente desde los componentes; en su lugar, utiliza o crea el slice/endpoint correspondiente en `src/api/` y consume sus selectores reactivos.
- **Estilos Homogéneos**: Utiliza clases utilitarias de **Tailwind CSS** respetando siempre las variables de diseño definidas en `src/index.css`.

---

Desarrollado con ❤️ para el ecosistema **OurMarket Software**. ¡Buen código!
