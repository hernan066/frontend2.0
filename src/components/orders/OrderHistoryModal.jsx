import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  History,
  User,
  CheckCircle2,
  AlertCircle,
  Truck,
  Package,
  Edit,
} from "lucide-react";

export function OrderHistoryModal({ isOpen, onClose, history = [] }) {
  const getActionIcon = (action) => {
    switch (action) {
      case "CREATED":
        return <History className="w-4 h-4 text-blue-500" />;
      case "CONFIRMED":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "UPDATED":
        return <Edit className="w-4 h-4 text-yellow-500" />;
      case "CANCELLED":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "ON_ROUTE":
        return <Truck className="w-4 h-4 text-purple-500" />;
      case "DELIVERED":
      case "COMPLETED":
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      default:
        return <Package className="w-4 h-4 text-zinc-500" />;
    }
  };

  const getActionLabel = (action) => {
    const labels = {
      CREATED: "Creada",
      CONFIRMED: "Confirmada",
      UPDATED: "Actualizada",
      CANCELLED: "Cancelada",
      PREPARING: "En Preparación",
      READY: "Lista para Entrega",
      ON_ROUTE: "En Ruta",
      DELIVERED: "Entregada",
      COMPLETED: "Completada",
      ASSIGNED: "Asignada",
      REJECTED: "Rechazada",
    };
    return labels[action] || action;
  };

  // Ordenar historial del más reciente al más antiguo
  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-[#0a0a0a] border-zinc-900 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase tracking-tight">
            <History className="w-5 h-5 text-[#dba100]" />
            Historial de Cambios
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-6">
            {sortedHistory.length === 0 ? (
              <p className="text-center text-zinc-500 py-8 text-sm">
                No hay registros de historial disponibles.
              </p>
            ) : (
              sortedHistory.map((event, index) => (
                <div key={index} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 group-hover:border-[#dba100]/50 transition-colors">
                      {getActionIcon(event.action)}
                    </div>
                    {index !== sortedHistory.length - 1 && (
                      <div className="w-px h-full bg-zinc-900 group-hover:bg-zinc-800 transition-colors my-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-6">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-sm font-bold text-white">
                        {getActionLabel(event.action)}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-medium">
                        {format(new Date(event.timestamp), "dd/MM HH:mm", {
                          locale: es,
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-2 leading-relaxed">
                      {event.details}
                    </p>
                    <div className="flex items-center gap-2 bg-zinc-950/50 p-2 rounded-lg w-fit border border-zinc-900/50">
                      <Avatar className="h-4 w-4">
                        <AvatarImage src={event.user?.img} />
                        <AvatarFallback className="text-[8px] bg-zinc-800 text-zinc-400">
                          <User className="w-2 h-2" />
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-[10px] text-zinc-400 font-medium">
                        {event.user?.name || "Sistema"}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
