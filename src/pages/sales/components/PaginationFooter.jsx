import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PaginationFooter = ({ page, setPage, totalPages, totalItems }) => {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-900 bg-zinc-950/30">
      <div className="flex items-center gap-2">
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
          Página <span className="text-white">{page}</span> de{" "}
          <span className="text-white">{totalPages || 1}</span>
        </p>
        <div className="h-4 w-px bg-zinc-800 mx-2" />
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
          Total: <span className="text-white">{totalItems || 0}</span> órdenes
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0 border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white hover:border-[#dba100] disabled:opacity-30 transition-all rounded-lg"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0 border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white hover:border-[#dba100] disabled:opacity-30 transition-all rounded-lg"
          onClick={() => setPage((p) => Math.min(totalPages || 1, p + 1))}
          disabled={page >= (totalPages || 1)}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default PaginationFooter;
