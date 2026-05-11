import React from "react";

const ProductCard = ({ product, onAdd }) => {
  const stock = product.stockAvailable ?? 0;
  const price = product.salePrice || product.price || 0;
  // Handle various image sources
  const imageSrc =
    product.img ||
    product.images?.[0] ||
    "https://placehold.co/200x200?text=No+Img";

  return (
    <div
      onClick={() => onAdd(product)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50 p-3 transition-all duration-300 hover:border-[#dca100] hover:bg-zinc-800 hover:shadow-xl hover:shadow-[#dca100]/10 cursor-pointer active:scale-95"
    >
      {/* Badge Stock */}
      <div className="absolute right-3 top-3 z-10">
        <span
          className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md border ${
            stock < 10
              ? "bg-red-500/10 text-red-500 border-red-500/20"
              : "bg-zinc-800/80 text-zinc-400 border-zinc-700 backdrop-blur-md"
          }`}
        >
          Stock: {stock}
        </span>
      </div>

      {/* Image Container - Square Aspect */}
      <div className="mb-3 flex aspect-square w-full items-center justify-center rounded-xl bg-zinc-950 p-4 relative overflow-hidden">
        {/* Glow effect back */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <img
          src={imageSrc}
          alt={product.name}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110 drop-shadow-2xl will-change-transform"
          loading="lazy"
        />
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 justify-end">
        <h3 className="mb-1 text-sm font-semibold leading-tight text-zinc-100 line-clamp-2 group-hover:text-white transition-colors">
          {product.name}
        </h3>
        <p className="mb-3 text-xs text-zinc-500 font-medium tracking-wide">
          {(typeof product.brand === "object"
            ? product.brand?.name
            : product.brand) || "GENÉRICO"}
        </p>

        <div className="flex items-center justify-between border-t border-dashed border-zinc-800 pt-3 mt-auto">
          <span className="text-xl font-black text-[#dca100] tracking-tight">
            ${new Intl.NumberFormat("es-AR").format(price)}
          </span>
          {/* Small visual indicator for 'Add' could go here, but card click is clear enough */}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
