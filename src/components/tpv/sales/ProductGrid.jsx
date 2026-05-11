import React, { useState } from "react";
import {
  Search,
  Loader2,
  ChevronLeft,
  Package,
  Grid,
  LayoutGrid,
} from "lucide-react";
import { useGetProductsQuery } from "@/api/productApi";
import { useGetCategoriesQuery } from "@/api/categoryApi";
import ProductCard from "./ProductCard";

const ProductGrid = ({ onAddToCart, searchTerm }) => {
  const [activeCategory, setActiveCategory] = useState(null);

  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery({ includeCost: true });
  const { data: categoriesData, isLoading: isLoadingCategories } =
    useGetCategoriesQuery();

  const products = productsData?.products || [];
  const categories = categoriesData?.categories || [];

  const filteredProducts = products.filter((p) => {
    // 1. Stock Filter
    if ((p.stockAvailable ?? 0) <= 0) return false;

    // 2. Search Filter (Global)
    if (searchTerm.length > 0) {
      const matchName = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchBrand =
        typeof p.brand === "object"
          ? p.brand?.name?.toLowerCase().includes(searchTerm.toLowerCase())
          : p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchBarcode = p.barcode
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchName || matchBrand || matchBarcode;
    }

    // 3. Category Filter
    if (activeCategory) {
      const catId =
        typeof p.category === "object" ? p.category._id : p.category;
      return catId === activeCategory._id;
    }

    return false;
  });

  const isLoading = isLoadingProducts || isLoadingCategories;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#0a0a0a]">
        <Loader2 className="w-12 h-12 text-[#dca100] animate-spin mb-4" />
        <p className="text-zinc-500 animate-pulse font-medium tracking-wide">
          Cargando catálogo...
        </p>
      </div>
    );
  }

  // --- RENDER HELPERS ---

  const renderCategoryGrid = () => (
    <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-zinc-800">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <LayoutGrid className="text-[#dca100] w-6 h-6" />
          Categorías
        </h2>
        <span className="text-sm text-zinc-500 font-medium bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
          {categories.length} Disponibles
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setActiveCategory(cat)}
            className="group relative overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 transition-all duration-300 hover:border-[#dca100] hover:shadow-xl hover:shadow-[#dca100]/10 text-left h-48 flex flex-col"
          >
            {/* Image Area - 60% height */}
            <div className="h-[60%] w-full bg-zinc-950 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/90 to-transparent z-10" />
              {cat.img ? (
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center opacity-20">
                  <Package className="w-12 h-12 text-zinc-500" />
                </div>
              )}
            </div>

            {/* Content Area - 40% height */}
            <div className="h-[40%] p-4 flex flex-col justify-center relative z-20">
              <h3 className="text-lg font-bold text-zinc-100 group-hover:text-[#dca100] transition-colors leading-tight line-clamp-1">
                {cat.name}
              </h3>
              <p className="text-xs text-zinc-500 mt-1 font-medium group-hover:text-zinc-400 transition-colors">
                Ver productos
              </p>

              {/* Hover Indicator */}
              <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                <ChevronLeft className="w-5 h-5 text-[#dca100] rotate-180" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderProductGrid = () => (
    <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-zinc-800">
      {/* Header */}
      {!searchTerm && (
        <div className="flex items-center gap-4 mb-8 sticky top-0 z-20 pt-2 pb-4 bg-[#0a0a0a]/95 backdrop-blur">
          <button
            onClick={() => setActiveCategory(null)}
            className="group flex items-center gap-2 pr-4 py-2 pl-2 bg-zinc-900 rounded-lg hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-all"
          >
            <ChevronLeft className="w-5 h-5 text-zinc-400 group-hover:text-white" />
            <span className="text-sm font-medium text-zinc-400 group-hover:text-white">
              Volver
            </span>
          </button>

          <div className="h-8 w-px bg-zinc-800 mx-2"></div>

          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {activeCategory?.name}
            </h2>
            <span className="text-xs text-[#dca100] font-medium bg-[#dca100]/10 px-2 py-0.5 rounded border border-[#dca100]/20">
              {filteredProducts.length} Productos
            </span>
          </div>
        </div>
      )}

      {/* Grid */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-zinc-500 animate-in fade-in zoom-in duration-300">
          <div className="bg-zinc-900/50 p-6 rounded-full mb-4">
            <Package className="w-12 h-12 opacity-50" />
          </div>
          <p className="text-lg font-medium">No hay productos con stock</p>
          <p className="text-sm opacity-60">Intenta en otra categoría</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {filteredProducts.map((p) => (
            <ProductCard key={p._id} product={p} onAdd={onAddToCart} />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a]">
      {/* Search Bar Removed - Moved to Navbar */}

      {searchTerm || activeCategory
        ? renderProductGrid()
        : renderCategoryGrid()}
    </div>
  );
};

export default ProductGrid;
