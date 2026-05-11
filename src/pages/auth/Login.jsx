import { useClerk } from "@clerk/clerk-react";
import {
  Package2,
  ShoppingCart,
  BarChart3,
  Truck,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  const { openSignIn } = useClerk();

  return (
    <div className="min-h-screen w-full bg-zinc-950 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Gradients/Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>

      <div className="z-10 flex flex-col items-center max-w-[1000px] w-full px-4">
        {/* Logo */}
        <div className="flex flex-col items-center mb-12">
          <img
            src="/icono.png"
            alt="OurMarket Logo"
            className="w-16 h-16 mb-4"
          />
          <h1 className="text-4xl font-bold text-white tracking-tight">
            OurMarket
          </h1>
          <div className="h-1 w-24 bg-primary mt-4 rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 w-full items-center">
          {/* Left Side - Text */}
          <div className="text-center md:text-left space-y-6">
            <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
              Sistema de Gestión{" "}
              <span className="text-primary">Empresarial</span>
            </h2>
            <p className="text-zinc-400 text-lg max-w-md mx-auto md:mx-0">
              La solución completa para controlar tu inventario, ventas y
              distribución en un solo lugar.
            </p>

            <Button
              size="lg"
              onClick={() => openSignIn()}
              className="bg-primary hover:bg-primary/90 text-zinc-950 font-bold text-lg px-8 py-6 rounded-xl shadow-[0_0_20px_rgba(220,161,0,0.3)] transition-all hover:scale-105"
            >
              Acceder al Sistema
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          {/* Right Side - Features */}
          <div className="grid grid-cols-2 gap-4">
            <FeatureCard icon={Package2} title="Inventario" />
            <FeatureCard icon={ShoppingCart} title="Punto de Venta" />
            <FeatureCard icon={BarChart3} title="Análisis" />
            <FeatureCard icon={Truck} title="Distribución" />
          </div>
        </div>

        <div className="mt-16 text-zinc-500 text-sm">
          <p>© 2026 OurMarket. Soluciones Informáticas Profesionales.</p>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title }) {
  return (
    <Card className="bg-zinc-900/50 border-zinc-800 hover:border-primary/50 transition-colors duration-300 backdrop-blur-sm">
      <CardContent className="p-6 flex flex-col items-center text-center gap-4">
        <div className="p-3 bg-zinc-800 rounded-lg text-primary group-hover:bg-primary group-hover:text-zinc-950 transition-colors">
          <Icon className="h-8 w-8" />
        </div>
        <h3 className="text-zinc-200 font-semibold">{title}</h3>
      </CardContent>
    </Card>
  );
}
