import { useState, useMemo } from "react";
import { Search, ChevronDown, Package } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function ComboboxProduct({
  products = [],
  value,
  onChange,
  placeholder = "Seleccionar producto...",
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    if (!search) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [products, search]);

  // Handle value being an ID or an object
  const selectedProduct = useMemo(() => {
    if (!value) return null;
    return products.find(
      (p) =>
        (p._id?.$oid || p._id) ===
        (typeof value === "object" ? value._id?.$oid || value._id : value),
    );
  }, [products, value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "w-full flex items-center justify-between bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-2 text-xs transition-all h-9 group hover:border-[#dba100]",
            !selectedProduct
              ? "text-zinc-500 font-bold"
              : "text-zinc-200 font-bold",
          )}
        >
          <span className="truncate flex items-center gap-2">
            {selectedProduct ? (
              <>
                <span className="text-[#dba100] font-mono opacity-50">
                  {selectedProduct.sku}
                </span>
                {selectedProduct.name}
              </>
            ) : (
              placeholder
            )}
          </span>
          <ChevronDown className="h-3 w-3 shrink-0 opacity-50 text-zinc-500 group-hover:text-[#dba100]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[300px] p-0 bg-[#0a0a0a] border-zinc-800 shadow-2xl"
        align="start"
      >
        <div className="p-2 border-b border-zinc-900 bg-zinc-950/50">
          <div className="relative group">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-500 group-focus-within:text-[#dba100] transition-colors" />
            <Input
              placeholder="Buscar por nombre o SKU..."
              className="pl-8 bg-zinc-900 border-zinc-800 h-8 text-xs transition-all focus:border-[#dba100]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <ScrollArea className="h-[250px]">
          <div className="p-1">
            {filteredProducts.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-500 font-bold uppercase tracking-widest">
                No hay resultados
              </div>
            ) : (
              filteredProducts.map((p) => (
                <button
                  key={p._id?.$oid || p._id}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md text-xs transition-all mb-0.5 group flex items-center justify-between",
                    selectedProduct?._id === (p._id?.$oid || p._id) ||
                      selectedProduct?._id?.$oid === (p._id?.$oid || p._id)
                      ? "bg-[#dba100] text-black font-bold"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-white",
                  )}
                  onClick={() => {
                    onChange(p._id?.$oid || p._id); // Return ID
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="truncate">{p.name}</div>
                    <div
                      className={cn(
                        "text-[10px] font-mono",
                        selectedProduct?._id === (p._id?.$oid || p._id)
                          ? "text-black/60"
                          : "text-zinc-600",
                      )}
                    >
                      {p.sku || "S/C"}
                    </div>
                  </div>
                  {(p.stockAvailable ?? p.stockActual ?? 0) > 0 && (
                    <span
                      className={cn(
                        "text-[9px] font-black uppercase px-1.5 py-0.5 rounded ml-2",
                        selectedProduct?._id === (p._id?.$oid || p._id)
                          ? "bg-black/10 text-black"
                          : "bg-zinc-800 text-zinc-500",
                      )}
                    >
                      Stock: {p.stockAvailable ?? p.stockActual ?? 0}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
