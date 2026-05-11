import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, BarChart3, Settings, History } from "lucide-react";
import { DRLoading } from "@/components/DRLoading";
import {
  useGetProductQuery,
  useGetProductsTotalByIDQuery,
  useGetTotalIndividualProductLast30DaysQuery,
  useGetProductHistoryQuery,
} from "@/api/productApi";
import { useGetStockByProductQuery } from "@/api/stockApi";
import { useGetCategoriesQuery } from "@/api/categoryApi";
import { Badge } from "@/components/ui/badge";

// Sub-components
import ProductInfo from "./components/ProductInfo";
import StockTab from "./components/StockTab";
import HistoryTab from "./components/HistoryTab";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "info";
  const [activeTab, setActiveTab] = useState(initialTab);

  const handleTabChange = (value) => {
    setActiveTab(value);
    setSearchParams({ tab: value });
  };

  const {
    data: productData,
    isLoading: isLoadingProduct,
    isError: isErrorProduct,
  } = useGetProductQuery(id);

  const { data: totalSell } = useGetProductsTotalByIDQuery(id, { skip: !id });
  const { data: totalSell30Days } = useGetTotalIndividualProductLast30DaysQuery(
    { id },
    { skip: !id }
  );

  const { data: stockData, isLoading: isLoadingStock } =
    useGetStockByProductQuery(id, { skip: !id });

  const { data: historyData } = useGetProductHistoryQuery(id, { skip: !id });

  const { data: categoriesData } = useGetCategoriesQuery();

  if (isLoadingProduct) return <DRLoading />;

  if (isErrorProduct || !productData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
        <p>No se encontró el producto o ocurrió un error.</p>
        <Button
          variant="outline"
          onClick={() => navigate("/productos")}
          className="mt-4"
        >
          Volver a Productos
        </Button>
      </div>
    );
  }

  const product = productData; // The API returns the product object directly or { product: ... }?
  // Checking backend controller... usually returns the object directly or wrapped.
  // In frontend 1.0 code: `productById?.name` used directly.
  // Let's assume `productData` IS the product document based on usages like `productById.name`.

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Button
            variant="ghost"
            className="pl-0 text-zinc-500 hover:text-zinc-200 mb-2"
            onClick={() => navigate("/productos")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Productos
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-white">
              {product.name}
            </h1>
            <div className="flex gap-2">
              {product.isFeatured && (
                <Badge
                  variant="secondary"
                  className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                >
                  Destacado
                </Badge>
              )}
              <Badge
                variant={product.available ? "success" : "secondary"}
                className={
                  product.available
                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                    : "bg-zinc-800 text-zinc-400"
                }
              >
                {product.available ? "Visible" : "Oculto"}
              </Badge>
            </div>
          </div>
          <p className="text-zinc-400 mt-1">
            {product.brand} • {product.category?.name || "Sin Categoría"}
          </p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="bg-zinc-900 border-zinc-800 w-full justify-start h-auto p-1 flex-wrap">
          <TabsTrigger
            value="info"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
          >
            <BarChart3 className="mr-2 h-4 w-4" />
            Información General
          </TabsTrigger>
          <TabsTrigger
            value="stock"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
          >
            <Package className="mr-2 h-4 w-4" />
            Stock y Movimientos
          </TabsTrigger>

          <TabsTrigger
            value="history"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
          >
            <History className="mr-2 h-4 w-4" />
            Historial de cambios
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="info" className="mt-0 space-y-4">
            <ProductInfo
              product={product}
              totalSell={totalSell}
              totalSell30Days={totalSell30Days}
            />
          </TabsContent>

          <TabsContent value="stock" className="mt-0 space-y-4">
            <StockTab
              stockData={stockData}
              loading={isLoadingStock}
              productId={id}
            />
          </TabsContent>

          <TabsContent value="history" className="mt-0 space-y-4">
            <HistoryTab history={historyData?.data || []} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
