import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  useUser,
  useClerk,
} from "@clerk/clerk-react";
import {
  Zap,
  CheckCircle2,
  ArrowRight,
  Store,
  User as UserIcon,
  Loader2,
  ShieldCheck,
  Star,
  Phone,
  FileText,
  Building2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useGetPublicBusinessEntityByIdQuery,
  useDigitalJoinMutation,
} from "@/api/businessEntityApi";
import Swal from "sweetalert2";

export default function DigitalJoin() {
  const { id } = useParams(); // Puede ser undefined si es QR genérico
  const navigate = useNavigate();
  const { user } = useUser();
  const { signOut } = useClerk();

  // Solo buscamos entidad si hay ID
  const { data: entity, isLoading: isEntityLoading } =
    useGetPublicBusinessEntityByIdQuery(id, { skip: !id });

  const [digitalJoin, { isLoading: isLinking }] = useDigitalJoinMutation();

  const [formData, setFormData] = useState({
    taxId: "",
    phone: "",
  });

  const handleLinking = async (e) => {
    if (e) e.preventDefault();

    if (!formData.taxId || !formData.phone) {
      Swal.fire({
        icon: "warning",
        title: "Campos requeridos",
        text: "Por favor, completa tu DNI/CUIT y WhatsApp.",
        background: "#18181b",
        color: "#fff",
      });
      return;
    }

    try {
      const result = await digitalJoin({
        ...formData,
        entityId: id, // El ID que viene del QR (si existe)
      }).unwrap();

      Swal.fire({
        icon: "success",
        title: "¡Registro Exitoso!",
        text:
          result.entity.entityType === "person"
            ? "Bienvenido al sistema. Tu perfil ha sido creado."
            : `Te has vinculado correctamente con ${result.entity.legalName}.`,
        background: "#18181b",
        color: "#fff",
        confirmButtonColor: "#dba100",
        timer: 4000,
        showConfirmButton: false,
      });

      // Redirigir según sea necesario
      setTimeout(() => navigate("/dashboard"), 4000);
    } catch (err) {
      console.error("Error linking:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          err?.data?.message || "Ocurrió un error al procesar tu solicitud.",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  if (isEntityLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#dba100] animate-spin" />
      </div>
    );
  }

  // Si se proveyó un ID pero no se encontró la entidad, mostramos error
  if (id && !entity && !isEntityLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
        <Zap className="w-16 h-16 text-zinc-800 mb-4" />
        <h1 className="text-2xl font-black mb-2 uppercase tracking-tighter">
          Enlace caducado
        </h1>
        <p className="text-zinc-500 max-w-xs">
          El código QR específico ya no es válido o ha sido eliminado. Pide uno
          nuevo o usa la registración general.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-[#dba100] selection:text-black flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#dba100]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#dba100] to-[#8a6500] shadow-[0_0_20px_rgba(219,161,0,0.3)] mb-2">
            <Zap className="w-8 h-8 text-black stroke-[2.5]" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight uppercase italic italic-none">
            Our<span className="text-[#dba100]">Market</span>
          </h1>
          <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest">
            {id ? "Vinculación de Cuenta" : "Unirse a la Red"}
          </p>
        </div>

        <Card className="p-8 bg-zinc-950/50 border-zinc-800/50 backdrop-blur-xl rounded-3xl shadow-2xl space-y-8">
          {/* Header Info (Entity specific or Generic) */}
          <div className="text-center space-y-2">
            {entity ? (
              <>
                <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-4 overflow-hidden relative group">
                  <img
                    src="https://picsum.photos/seed/market/400/400"
                    className="absolute inset-0 object-cover opacity-20 group-hover:opacity-40 transition-opacity"
                  />
                  <Store className="w-8 h-8 text-[#dba100] relative z-10" />
                </div>
                <h2 className="text-xl font-black text-white">
                  {entity.legalName}
                </h2>
                <div className="flex items-center justify-center gap-2">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i <= (entity.potentialScore || 3)
                            ? "fill-[#dba100] text-[#dba100]"
                            : "text-zinc-800"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                    • Perfil Verificado
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-2xl bg-[#dba100]/10 border border-[#dba100]/20 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-[#dba100]" />
                </div>
                <h2 className="text-xl font-black text-white uppercase italic">
                  Bienvenido a la Preventa
                </h2>
                <p className="text-xs text-zinc-500 max-w-[250px] mx-auto">
                  Únete a nuestra plataforma digital y gestiona tus pedidos con
                  beneficios exclusivos.
                </p>
              </>
            )}
          </div>

          <SignedOut>
            <div className="space-y-6">
              <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800/50 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#dba100]/10 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#dba100]" />
                  </div>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed">
                    Sincronización instantánea con Google/Apple.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#dba100]/10 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#dba100]" />
                  </div>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed">
                    Acceso a catálogos dinámicos y precios preferenciales.
                  </p>
                </div>
              </div>

              <SignInButton mode="modal">
                <Button className="w-full h-14 bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black text-base rounded-2xl group transition-all">
                  IDENTIFICARSE AHORA
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </SignInButton>

              <p className="text-[10px] text-center text-zinc-600 font-medium italic uppercase tracking-wider">
                Un solo toque para empezar.
              </p>
            </div>
          </SignedOut>

          <SignedIn>
            <form onSubmit={handleLinking} className="space-y-6">
              <div className="space-y-4">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4 text-center">
                  Completa tus datos para finalizar
                </p>

                <div className="space-y-2">
                  <div className="relative">
                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                    <Input
                      placeholder="DNI o CUIT"
                      value={formData.taxId}
                      onChange={(e) =>
                        setFormData({ ...formData, taxId: e.target.value })
                      }
                      className="h-14 pl-12 bg-zinc-900 border-zinc-800 rounded-2xl text-white placeholder:text-zinc-600 focus:border-[#dba100] transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                    <Input
                      placeholder="WhatsApp (ej: 1122334455)"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="h-14 pl-12 bg-zinc-900 border-zinc-800 rounded-2xl text-white placeholder:text-zinc-600 focus:border-[#dba100] transition-colors"
                    />
                  </div>
                </div>

                <div className="p-4 bg-[#dba100]/5 border border-[#dba100]/10 rounded-2xl space-y-1">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                    Registrándote como:
                  </p>
                  <p className="text-xs text-white font-black">
                    {user?.fullName || user?.primaryEmailAddress?.emailAddress}
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLinking}
                className="w-full h-14 bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black text-base rounded-2xl disabled:opacity-50"
              >
                {isLinking ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : entity ? (
                  "CONFIRMAR VINCULACIÓN"
                ) : (
                  "UNIRSE AL SISTEMA"
                )}
              </Button>

              <button
                type="button"
                onClick={() => signOut()}
                className="w-full text-[10px] text-zinc-600 font-bold uppercase tracking-widest hover:text-zinc-400 transition-colors"
              >
                ¿No eres tú? Cerrar Sesión
              </button>
            </form>
          </SignedIn>
        </Card>

        {/* Footer Info */}
        <div className="flex items-center justify-center gap-6 text-[10px] font-black text-zinc-700 uppercase tracking-widest">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3 h-3" /> SSL SECURE
          </div>
          <div className="w-1 h-1 bg-zinc-800 rounded-full" />
          <div className="flex items-center gap-1.5">
            <Zap className="w-3 h-3" /> POWERED BY OURMARKET
          </div>
        </div>
      </div>
    </div>
  );
}
