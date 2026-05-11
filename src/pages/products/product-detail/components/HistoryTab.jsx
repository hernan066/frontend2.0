import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, User, FileText, ArrowRight } from "lucide-react";

export default function HistoryTab({ history }) {
  const [selectedLog, setSelectedLog] = useState(null);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return format(new Date(dateString), "dd/MM/yyyy HH:mm", { locale: es });
  };

  const getActionLabel = (action) => {
    switch (action) {
      case "CREATE":
      case "create":
        return (
          <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">
            Creación
          </Badge>
        );
      case "UPDATE":
      case "update":
        return (
          <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">
            Actualización
          </Badge>
        );
      case "DELETE":
      case "delete":
        return <Badge variant="destructive">Eliminación</Badge>;
      default:
        return <Badge variant="outline">{action}</Badge>;
    }
  };

  const getChangedFields = (changes) => {
    if (!changes || changes.length === 0) return "Sin cambios registrados";
    // Assuming changes structure is array of { field, oldValue, newValue }
    // or similar structure from backend.
    // If backend returns simplified object changes, we might need to parse.
    // Based on previous code, likely `msg` or `changes`.
    // Let's assume `changes` is an array of objects.
    if (Array.isArray(changes)) {
      return changes.map((c) => c.field).join(", ");
    }
    return JSON.stringify(changes);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-zinc-800 bg-zinc-950">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
              <TableHead className="text-zinc-400">Fecha</TableHead>
              <TableHead className="text-zinc-400">Acción</TableHead>
              <TableHead className="text-zinc-400">Usuario</TableHead>
              <TableHead className="text-zinc-400">Motivo</TableHead>
              <TableHead className="text-right text-zinc-400">
                Detalles
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history && history.length > 0 ? (
              history.map((log) => (
                <TableRow
                  key={log._id || log.id}
                  className="border-zinc-800 hover:bg-zinc-900/50"
                >
                  <TableCell className="text-zinc-300 font-mono text-xs">
                    {formatDate(log.createdAt)}
                  </TableCell>
                  <TableCell>{getActionLabel(log.action)}</TableCell>
                  <TableCell className="text-zinc-300 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-3 w-3 text-zinc-500" />
                      {log.user?.name || log.createdBy?.name || "Sistema"}
                    </div>
                  </TableCell>
                  <TableCell
                    className="text-zinc-400 text-sm max-w-[200px] truncate"
                    title={log.reason}
                  >
                    {log.reason || "Sin motivo"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedLog(log)}
                      className="text-zinc-400 hover:text-white"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-zinc-500"
                >
                  No hay historial de cambios registrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={!!selectedLog}
        onOpenChange={(open) => !open && setSelectedLog(null)}
      >
        <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-200 max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalle del Cambio</DialogTitle>
            <DialogDescription>
              Realizado por{" "}
              <span className="font-bold text-white">
                {selectedLog?.user?.name || selectedLog?.createdBy?.name}
              </span>{" "}
              el {formatDate(selectedLog?.createdAt)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-zinc-900/50 p-3 rounded-md border border-zinc-800">
              <p className="text-xs font-bold text-zinc-500 uppercase mb-1">
                Motivo
              </p>
              <p className="text-sm italic text-zinc-300">
                "{selectedLog?.reason || "Sin motivo especificado"}"
              </p>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-zinc-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-zinc-950 px-2 text-zinc-500">
                  Campos Modificados
                </span>
              </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {selectedLog?.changes &&
              Object.keys(selectedLog.changes).length > 0 ? (
                Object.entries(selectedLog.changes).map(
                  ([field, values], idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-[1fr,auto,1fr] gap-2 items-center text-sm p-2 rounded-md hover:bg-zinc-900/30"
                    >
                      <div className="text-right text-red-400/80 break-all">
                        {String(values?.from ?? values?.oldValue ?? "N/A")}
                      </div>
                      <div className="flex flex-col items-center px-1">
                        <span className="text-xs font-bold text-zinc-500 mb-1 capitalize">
                          {field}
                        </span>
                        <ArrowRight className="h-4 w-4 text-zinc-600" />
                      </div>
                      <div className="text-left text-green-400/80 break-all">
                        {String(values?.to ?? values?.newValue ?? "N/A")}
                      </div>
                    </div>
                  )
                )
              ) : (
                <div className="text-center text-zinc-500 py-4">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  No hay detalles de campos específicos disponibles.
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
