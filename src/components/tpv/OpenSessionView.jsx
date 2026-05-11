import React, { useState } from "react";
import { useOpenSessionMutation } from "@/api/apiCashierSession";
import { Loader2, DollarSign, Delete, Grid, User } from "lucide-react";
import { toast } from "sonner";

const OpenSessionView = () => {
  const [amount, setAmount] = useState("");
  const [openSession, { isLoading }] = useOpenSessionMutation();

  const handleNumberClick = (num) => {
    if (amount.length > 8) return;
    setAmount((prev) => prev + num);
  };

  const handleDelete = () => {
    setAmount((prev) => prev.slice(0, -1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const initialCash = parseFloat(amount);

    if (isNaN(initialCash)) {
      toast.error("Ingresa un monto válido");
      return;
    }

    try {
      await openSession({ initialCash }).unwrap();
      toast.success("Caja abierta correctamente");
      // The SessionManager will automatically detect the change.
    } catch (error) {
      console.error(error);
      toast.error(error?.data?.msg || "Error al abrir caja");
    }
  };

  const presets = [0, 500, 1000, 2000, 5000, 10000];

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a] text-white overflow-hidden font-sans">
      {/* Left Side: Info / Branding */}
      <div className="hidden lg:flex w-1/2 bg-zinc-900 relative flex-col justify-between p-12 border-r border-zinc-800">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-[#dca100] rounded-xl">
              <Grid className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">OurMarket OS</h1>
          </div>
        </div>

        <div className="relative z-10">
          <h2 className="text-5xl font-extrabold mb-6 leading-tight">
            Inicia tu jornada <br />
            <span className="text-[#dca100]">de ventas.</span>
          </h2>
          <p className="text-xl text-zinc-400 max-w-md">
            Sistema integral para la gestión de puntos de venta y control de
            stock en tiempo real.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-sm text-zinc-500">
          <span>v2.0.4 Stable</span>
          <span className="w-1 h-1 bg-zinc-700 rounded-full"></span>
          <span>Secure Connection</span>
        </div>
      </div>

      {/* Right Side: Keypad */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 lg:p-12 relative">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-zinc-900 rounded-full mx-auto mb-4 flex items-center justify-center border border-zinc-800">
              <User className="w-10 h-10 text-[#dca100]" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Apertura de Caja
            </h2>
            <p className="text-zinc-500">
              Ingresa el fondo inicial para comenzar
            </p>
          </div>

          <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800 shadow-2xl backdrop-blur-xl">
            {/* Display */}
            <div className="flex items-center bg-zinc-950/80 border border-zinc-800 rounded-2xl p-6 mb-8 shadow-inner">
              <DollarSign className="text-[#dca100] w-8 h-8 mr-4" />
              <input
                type="text"
                readOnly
                value={
                  amount ? new Intl.NumberFormat("es-AR").format(amount) : "0"
                }
                className="bg-transparent text-4xl font-mono text-white w-full text-right focus:outline-none tracking-wider"
                placeholder="0"
              />
            </div>

            {/* Presets */}
            <div className="grid grid-cols-3 gap-2 mb-8">
              {presets.map((val) => (
                <button
                  key={val}
                  onClick={() => setAmount(val.toString())}
                  className="px-2 py-2 text-xs font-medium bg-zinc-800 text-zinc-400 rounded-lg hover:bg-zinc-700 hover:text-white transition-colors border border-transparent hover:border-zinc-600"
                >
                  + ${val}
                </button>
              ))}
            </div>

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  onClick={() => handleNumberClick(num.toString())}
                  className="bg-zinc-800 hover:bg-[#dca100] hover:text-black text-white text-2xl font-medium p-5 rounded-2xl transition-all duration-200 active:scale-95 shadow-lg shadow-black/20"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => handleNumberClick("00")}
                className="bg-zinc-800 hover:bg-zinc-700 text-white text-xl font-medium p-5 rounded-2xl transition-all"
              >
                00
              </button>
              <button
                onClick={() => handleNumberClick("0")}
                className="bg-zinc-800 hover:bg-zinc-700 text-white text-2xl font-medium p-5 rounded-2xl transition-all"
              >
                0
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-900/20 hover:bg-red-500 hover:text-white text-red-500 flex items-center justify-center p-5 rounded-2xl transition-all"
              >
                <Delete className="w-6 h-6" />
              </button>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isLoading || !amount}
              className="w-full bg-[#dca100] hover:bg-[#c99502] text-black text-xl font-bold py-5 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-[#dca100]/20 active:translate-y-1"
            >
              {isLoading ? (
                <Loader2 className="animate-spin mr-2" />
              ) : (
                "INICIAR TURNO"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenSessionView;
