import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, DollarSign, Info } from "lucide-react";

const PriceEditModal = ({ isOpen, onClose, item, onConfirm }) => {
  const [newPrice, setNewPrice] = useState("");
  const [error, setError] = useState("");

  const product = item?.product;
  const originalPrice = product?.price || 0;
  const costPrice = product?.cost || 0;
  const maxPriceAllowed = originalPrice * 1.3;

  useEffect(() => {
    if (isOpen && item) {
      setNewPrice(item.unitPrice.toString());
      setError("");
    }
  }, [isOpen, item]);

  const handleConfirm = () => {
    const priceVal = parseFloat(newPrice);

    if (isNaN(priceVal)) {
      setError("Ingresa un precio válido");
      return;
    }

    if (priceVal < costPrice) {
      setError(
        `El precio no puede ser menor al costo ($${new Intl.NumberFormat("es-AR").format(costPrice)})`,
      );
      return;
    }

    if (priceVal > maxPriceAllowed) {
      setError(
        `El precio no puede exceder el 30% del original ($${new Intl.NumberFormat("es-AR").format(maxPriceAllowed)})`,
      );
      return;
    }

    onConfirm(item.product._id, priceVal);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] bg-[#0a0a0a] border-zinc-800 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#dca100]">
            <DollarSign className="w-5 h-5" />
            Editar Precio Unitario
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">
            <p className="text-sm font-bold text-zinc-100 mb-1">
              {product?.name}
            </p>
            <div className="flex justify-between text-xs text-zinc-500">
              <span>
                Precio Base: $
                {new Intl.NumberFormat("es-AR").format(originalPrice)}
              </span>
              <span>
                Costo: ${new Intl.NumberFormat("es-AR").format(costPrice)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price" className="text-zinc-400 text-xs">
              Nuevo Precio Unitario
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">
                $
              </span>
              <Input
                id="price"
                type="number"
                value={newPrice}
                onChange={(e) => {
                  setNewPrice(e.target.value);
                  setError("");
                }}
                className="pl-7 bg-zinc-900 border-zinc-800 focus-visible:ring-[#dca100] text-lg font-mono"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleConfirm();
                }}
              />
            </div>
          </div>

          {error ? (
            <div className="flex items-start gap-2 text-red-400 text-xs bg-red-500/10 p-2 rounded border border-red-500/20 animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-zinc-500 text-[10px] bg-zinc-900/30 p-2 rounded">
              <Info className="w-4 h-4 shrink-0" />
              <p>
                El precio debe estar entre $
                {new Intl.NumberFormat("es-AR").format(costPrice)} y $
                {new Intl.NumberFormat("es-AR").format(maxPriceAllowed)}.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            className="bg-[#dca100] hover:bg-[#b08000] text-black font-bold"
          >
            Aplicar Cambio
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PriceEditModal;
