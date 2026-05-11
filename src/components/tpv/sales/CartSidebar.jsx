import React from "react";
import { Trash2, Plus, Minus, User } from "lucide-react";

const CartSidebar = ({
  cart,
  onRemove,
  onUpdateQuantity,
  onUpdateUnitPrice,
  onEditPrice,
  client,
  onOpenClientModal,
  onCheckout,
}) => {
  const total = cart.reduce(
    (acc, item) => acc + (item.unitPrice || item.product.price) * item.quantity,
    0,
  );

  return (
    <div className="flex flex-col h-full bg-zinc-900 border-l border-zinc-800">
      {/* Header Cliente */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-zinc-800 p-2 rounded-full">
            <User className="w-5 h-5 text-zinc-400" />
          </div>
          <div>
            <h4 className="text-white font-medium text-sm">
              {client ? client.alias || client.legalName : "Consumidor Final"}
            </h4>
            <p className="text-xs text-zinc-500">
              {client ? client.taxId || "Sin Identif." : "Venta anónima"}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenClientModal}
          className="text-[#dca100] text-xs font-bold hover:underline"
        >
          CAMBIAR
        </button>
      </div>

      {/* Lista Items */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 opacity-50">
            <p>Carrito vacío</p>
            <p className="text-xs">Agrega productos para comenzar</p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.product._id}
              className="bg-zinc-950 p-3 rounded-lg flex items-center justify-between group"
            >
              <div className="flex-1">
                <p className="text-sm text-white line-clamp-1">
                  {item.product.name}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    onClick={() => onEditPrice(item)}
                    className="flex items-center gap-1 group/price cursor-pointer hover:bg-zinc-800 px-2 py-1 rounded transition-colors"
                  >
                    <span className="text-xs text-zinc-500">$</span>
                    <span className="text-xs text-zinc-300 font-mono">
                      {new Intl.NumberFormat("es-AR").format(item.unitPrice)}
                    </span>
                  </button>
                  <span className="text-[#dca100] text-sm font-bold ml-auto">
                    $
                    {new Intl.NumberFormat("es-AR").format(
                      (item.unitPrice || item.product.price) * item.quantity,
                    )}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-zinc-900 rounded-lg p-1 ml-2">
                <button
                  onClick={() => onUpdateQuantity(item.product._id, -1)}
                  className="p-1 hover:text-[#dca100] text-zinc-400"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-mono w-6 text-center">
                  {item.quantity}
                </span>
                <button
                  onClick={() => onUpdateQuantity(item.product._id, 1)}
                  className="p-1 hover:text-[#dca100] text-zinc-400"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => onRemove(item.product._id)}
                className="ml-2 p-2 text-zinc-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Totales y Acciones */}
      <div className="p-4 bg-zinc-950 border-t border-zinc-800">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-zinc-400 text-sm">
            <span>Subtotal</span>
            <span>${new Intl.NumberFormat("es-AR").format(total)}</span>
          </div>
          <div className="flex justify-between text-white text-xl font-bold">
            <span>Total</span>
            <span className="text-[#dca100]">
              ${new Intl.NumberFormat("es-AR").format(total)}
            </span>
          </div>
        </div>

        <button
          onClick={onCheckout}
          disabled={cart.length === 0}
          className="w-full bg-[#dca100] hover:bg-[#b08000] text-black font-bold py-4 rounded-xl text-xl shadow-lg shadow-yellow-900/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          COBRAR
        </button>
      </div>
    </div>
  );
};

export default CartSidebar;
