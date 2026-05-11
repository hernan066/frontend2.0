import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProductGrid from "./ProductGrid";
import CartSidebar from "./CartSidebar";
import TPVNavbar from "../TPVNavbar";
import ClientSelectorModal from "../modals/ClientSelectorModal";
import PriceEditModal from "../modals/PriceEditModal";
import { toast } from "sonner";
import { useLocation } from "react-router-dom";
import { useGetProductsQuery } from "@/api/productApi";

const TPVSales = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingPriceItem, setEditingPriceItem] = useState(null);
  const [barcodeBuffer, setBarcodeBuffer] = useState("");

  const { data: productsData } = useGetProductsQuery({ includeCost: true });
  const products = productsData?.products || [];

  // Handle Cart Management from Checkout Navigation (Clear or Restore)
  useEffect(() => {
    if (location.state?.clearCart) {
      setCart([]);
      setSelectedClient(null);
      navigate(location.pathname, { replace: true, state: {} });
    } else if (location.state?.cart) {
      setCart(location.state.cart);
      if (location.state.client) {
        setSelectedClient(location.state.client);
      }
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F2") {
        e.preventDefault();
        setIsClientModalOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Barcode Scanner Listener
  useEffect(() => {
    let timeout;
    const handleKeyPress = (e) => {
      // Ignore if user is typing in an input
      if (
        document.activeElement.tagName === "INPUT" ||
        document.activeElement.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (e.key === "Enter" && barcodeBuffer.length > 0) {
        e.preventDefault();

        // Lookup product by barcode
        const scannedProduct = products.find(
          (p) => p.barcode === barcodeBuffer,
        );

        if (scannedProduct) {
          if (
            (scannedProduct.stockAvailable ?? 0) > 0 ||
            !scannedProduct.stockAvailable
          ) {
            addToCart(scannedProduct);
            toast.success(`Agregado: ${scannedProduct.name}`);
          } else {
            toast.error(`Sin stock: ${scannedProduct.name}`);
          }
        } else {
          toast.error(`Producto no encontrado: ${barcodeBuffer}`);
        }

        setBarcodeBuffer("");
      } else if (e.key.length === 1) {
        // Only add single characters to buffer
        setBarcodeBuffer((prev) => prev + e.key);
      }

      // Clear buffer if typing is too slow (not a scanner)
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        setBarcodeBuffer("");
      }, 500); // Increased timeout for slower scanners
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
      clearTimeout(timeout);
    };
  }, [barcodeBuffer, products]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { product, quantity: 1, unitPrice: product.price }];
    });
  };

  const updateUnitPrice = (productId, newPrice) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product._id === productId
          ? { ...item, unitPrice: parseFloat(newPrice) || 0 }
          : item,
      ),
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const cartTotal = cart.reduce(
    (acc, item) => acc + (item.unitPrice || item.product.price) * item.quantity,
    0,
  );

  const handleCheckout = () => {
    navigate("/pos/checkout", {
      state: {
        total: cartTotal,
        client: selectedClient,
        cart: cart,
      },
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.product._id === productId) {
          return { ...item, quantity: Math.max(1, item.quantity + delta) };
        }
        return item;
      }),
    );
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#0a0a0a] overflow-hidden">
      {/* Navbar Superior */}
      <TPVNavbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onSearchEnter={(term) => {
          if (!term) return;

          // Attempt to find product by exact barcode match
          const productByBarcode = products.find((p) => p.barcode === term);

          if (productByBarcode) {
            if (
              (productByBarcode.stockAvailable ?? 0) > 0 ||
              !productByBarcode.stockAvailable
            ) {
              addToCart(productByBarcode);
              toast.success(`Agregado: ${productByBarcode.name}`);
              setSearchTerm(""); // Clear search bar
            } else {
              toast.error(`Sin stock: ${productByBarcode.name}`);
            }
          }
        }}
      />

      {/* Modals */}
      <ClientSelectorModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onSelect={setSelectedClient}
      />

      <PriceEditModal
        isOpen={!!editingPriceItem}
        onClose={() => setEditingPriceItem(null)}
        item={editingPriceItem}
        onConfirm={updateUnitPrice}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Izquierda: Catálogo (70%) */}
        <div className="w-[70%] h-full border-r border-zinc-800">
          <ProductGrid onAddToCart={addToCart} searchTerm={searchTerm} />
        </div>

        {/* Derecha: Carrito (30%) */}
        <div className="w-[30%] h-full bg-zinc-900 border-l border-zinc-900">
          <CartSidebar
            cart={cart}
            onRemove={removeFromCart}
            onUpdateQuantity={updateQuantity}
            onUpdateUnitPrice={updateUnitPrice}
            onEditPrice={setEditingPriceItem}
            client={selectedClient}
            onOpenClientModal={() => setIsClientModalOpen(true)}
            onCheckout={handleCheckout}
          />
        </div>
      </div>

      {/* Footer System Bar */}
      <div className="h-8 bg-[#050505] border-t border-zinc-900 flex items-center justify-between px-4 text-[10px] uppercase font-bold tracking-widest text-zinc-500 select-none z-50">
        {/* Shortcuts */}
        <div className="flex items-center gap-6">
          <span className="hover:text-zinc-300 cursor-pointer transition-colors">
            <span className="text-[#dca100]">[F1]</span> BUSCAR
          </span>
          <span
            className="hover:text-zinc-300 cursor-pointer transition-colors"
            onClick={() => setIsClientModalOpen(true)}
          >
            <span className="text-[#dca100]">[F2]</span> CLIENTE
          </span>
          <span className="hover:text-zinc-300 cursor-pointer transition-colors">
            <span className="text-[#dca100]">[F5]</span> NUEVA VENTA
          </span>
          <span className="hover:text-zinc-300 cursor-pointer transition-colors">
            <span className="text-[#dca100]">[F12]</span> COBRAR
          </span>
        </div>

        {/* System Status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span>SISTEMA ONLINE</span>
            <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div>
          </div>
          <span className="opacity-50 border-l border-zinc-800 pl-4">
            V. 2.4.0
          </span>
        </div>
      </div>
    </div>
  );
};

export default TPVSales;
