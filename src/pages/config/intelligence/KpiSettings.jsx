import React, { useState, useEffect } from "react";
import { 
  Settings, Save, Activity, Star, Loader2, Info
} from "lucide-react";
import { toast } from "sonner";
import { 
  useGetSettingsQuery, 
  useUpdateKpiConfigMutation 
} from "@/api/settingsApi";

export default function KpiSettings() {
  const { data: response, isLoading } = useGetSettingsQuery();
  const [updateConfig, { isLoading: isSaving }] = useUpdateKpiConfigMutation();

  const [form, setForm] = useState({
    healthScoreDays: {
      excellent: 30,
      good: 60,
      fair: 90,
      poor: 180,
    },
    potentialScoreAvgTicket: {
      fiveStars: 250000,
      fourStars: 100000,
      threeStars: 50000,
      twoStars: 20000,
    },
  });

  // Cargar estado inicial
  useEffect(() => {
    if (response?.data?.kpiConfig) {
      setForm(response.data.kpiConfig);
    }
  }, [response]);

  const handleHealthChange = (e, key) => {
    setForm(prev => ({
      ...prev,
      healthScoreDays: {
        ...prev.healthScoreDays,
        [key]: parseInt(e.target.value) || 0
      }
    }));
  };

  const handleTicketChange = (e, key) => {
    setForm(prev => ({
      ...prev,
      potentialScoreAvgTicket: {
        ...prev.potentialScoreAvgTicket,
        [key]: parseInt(e.target.value) || 0
      }
    }));
  };

  const handleSave = async () => {
    try {
      await updateConfig(form).unwrap();
      toast.success("Configuración de inteligencia guardada. Los cálculos se visualizarán en unos minutos.");
    } catch (err) {
      toast.error(err?.data?.msg || "Ocurrió un error guardando la configuración.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center -mt-20">
         <Loader2 className="w-8 h-8 animate-spin text-[#dba100]" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-zinc-800 pb-6">
        <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
          <Settings className="w-8 h-8 text-[#dba100]" />
          Ajustes de Inteligencia
        </h1>
        <p className="text-sm font-medium text-zinc-400">
          Configura los umbrales dinámicos que utiliza el sistema para asignar puntajes de "Salud" y "Potencial" a tus clientes en el Perfil 360°.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Panel Salud / HealthScore */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-500" />
            <h2 className="font-bold text-white uppercase text-sm tracking-wider">Salud del Negocio</h2>
          </div>
          <div className="p-5 space-y-5 flex-1">
            <div className="flex items-start gap-2 bg-emerald-500/10 text-emerald-400 p-3 rounded-lg border border-emerald-500/20 text-xs">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <p>Define la cantidad máxima de <strong>días de inactividad</strong> (sin compras) para que un cliente caiga en estos porcentajes.</p>
            </div>

            <div className="space-y-4">
              {/* 100% */}
              <div>
                <label className="flex items-center justify-between text-xs font-bold text-zinc-300 mb-1">
                  <span>100% (Excelente)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={form.healthScoreDays.excellent}
                    onChange={(e) => handleHealthChange(e, 'excellent')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                  <span className="absolute right-3 top-2 text-xs text-zinc-500">días</span>
                </div>
              </div>

              {/* 75% */}
              <div>
                <label className="flex items-center justify-between text-xs font-bold text-zinc-300 mb-1">
                  <span>75% (Bueno)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={form.healthScoreDays.good}
                    onChange={(e) => handleHealthChange(e, 'good')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                  <span className="absolute right-3 top-2 text-xs text-zinc-500">días</span>
                </div>
              </div>

              {/* 50% */}
              <div>
                <label className="flex items-center justify-between text-xs font-bold text-zinc-300 mb-1">
                  <span>50% (Regular)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={form.healthScoreDays.fair}
                    onChange={(e) => handleHealthChange(e, 'fair')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                  <span className="absolute right-3 top-2 text-xs text-zinc-500">días</span>
                </div>
              </div>

              {/* 25% */}
              <div>
                <label className="flex items-center justify-between text-xs font-bold text-zinc-300 mb-1">
                  <span>25% (Crítico)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={form.healthScoreDays.poor}
                    onChange={(e) => handleHealthChange(e, 'poor')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                  <span className="absolute right-3 top-2 text-xs text-zinc-500">días</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Panel Estrellas / PotentialScore */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-white uppercase text-sm tracking-wider">Potencial (Estrellas)</h2>
          </div>
          <div className="p-5 space-y-5 flex-1">
            <div className="flex items-start gap-2 bg-amber-500/10 text-amber-400 p-3 rounded-lg border border-amber-500/20 text-xs">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <p>Clasifica a los clientes según su <strong>Ticket Promedio</strong> (Volumen de Dinero / Cantidad de Pedidos). Define el monto mínimo para cada nivel.</p>
            </div>

             <div className="space-y-4">
              {/* 5 Estrellas */}
              <div>
                <label className="flex items-center text-xs font-bold text-amber-400 mb-1">
                  ⭐⭐⭐⭐⭐ (Top Tier)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-zinc-500">$</span>
                  <input
                    type="number"
                    value={form.potentialScoreAvgTicket.fiveStars}
                    onChange={(e) => handleTicketChange(e, 'fiveStars')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 pl-6 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                </div>
              </div>

              {/* 4 Estrellas */}
              <div>
                <label className="flex items-center text-xs font-bold text-amber-400 mb-1">
                  ⭐⭐⭐⭐
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-zinc-500">$</span>
                  <input
                    type="number"
                    value={form.potentialScoreAvgTicket.fourStars}
                    onChange={(e) => handleTicketChange(e, 'fourStars')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 pl-6 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                </div>
              </div>

              {/* 3 Estrellas */}
              <div>
                <label className="flex items-center text-xs font-bold text-amber-400 mb-1">
                  ⭐⭐⭐
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-zinc-500">$</span>
                  <input
                    type="number"
                    value={form.potentialScoreAvgTicket.threeStars}
                    onChange={(e) => handleTicketChange(e, 'threeStars')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 pl-6 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                </div>
              </div>

              {/* 2 Estrellas */}
              <div>
                <label className="flex items-center text-xs font-bold text-amber-400 mb-1">
                  ⭐⭐
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-zinc-500">$</span>
                  <input
                    type="number"
                    value={form.potentialScoreAvgTicket.twoStars}
                    onChange={(e) => handleTicketChange(e, 'twoStars')}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 pl-6 text-white outline-none focus:border-[#dba100] text-sm"
                  />
                </div>
              </div>
              
              {/* 1 Estrella */}
               <div className="text-xs text-zinc-500 block mt-4 border-t border-zinc-800 pt-3">
                 Nota: ⭐ (1 Estrella) se asigna por defecto a cualquier cliente con historial o prospectos que no cumplen con los requisitos mínimos de 2 estrellas.
               </div>
            </div>
          </div>
        </div>

      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-[#dba100] hover:bg-yellow-500 text-black px-6 py-2.5 rounded-lg font-black uppercase tracking-wider text-xs transition-colors disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? "Guardando..." : "Guardar Cambios"}
        </button>
      </div>

    </div>
  );
}
