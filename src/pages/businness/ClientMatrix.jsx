import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search,
  Filter,
  MoreHorizontal,
  ArrowUpRight,
  Skull,
  Target,
  Zap,
  MessageSquare,
  History,
  RotateCcw,
  Plus,
  Loader2,
  Edit2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  useGetBusinessEntitiesQuery,
  useToggleEntityStateMutation,
} from "@/api/businessEntityApi";
import { useCreateEventMutation } from "@/api/businessEventApi";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import Swal from "sweetalert2";

const lifecycleColors = {
  prospect: "bg-zinc-800 text-zinc-400 border-zinc-700",
  lead: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  qualified: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  client: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  inactive: "bg-zinc-800 text-zinc-500 border-zinc-800",
  lost: "bg-red-500/10 text-red-500 border-red-500/20",
};

const lifecycleLabels = {
  prospect: "Prospecto",
  lead: "Lead",
  qualified: "Calificado",
  client: "Cliente Activo",
  inactive: "Inactivo",
  lost: "Perdido",
};

const categoryLabels = {
  butcher: "Carnicería",
  poultry: "Pollería",
  grocery: "Almacén",
  kiosk: "Kiosco",
  supermarket: "Supermercado",
  restaurant: "Restaurante",
  grill: "Parrilla",
  rotisserie: "Rotisería",
  other: "Otro",
};

const potentialIcons = {
  1: "⭐",
  2: "⭐⭐",
  3: "⭐⭐⭐",
  4: "⭐⭐⭐⭐",
  5: "⭐⭐⭐⭐⭐",
};

export default function ClientMatrix() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    legalName: "",
    lifecycleStage: "all",
    potentialScore: "all",
    state: "true",
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // Modal State
  const [activityModal, setActivityModal] = useState({
    isOpen: false,
    entity: null,
    type: "note",
    title: "",
    description: "",
  });

  const { data, isLoading } = useGetBusinessEntitiesQuery({
    ...filters,
    lifecycleStage:
      filters.lifecycleStage === "all" ? undefined : filters.lifecycleStage,
    potentialScore:
      filters.potentialScore === "all" ? undefined : filters.potentialScore,
    state: filters.state === "true",
    limit: 1000,
  });

  const [toggleState] = useToggleEntityStateMutation();
  const [createEvent, { isLoading: isEventSaving }] = useCreateEventMutation();

  const entities = data?.entities || [];

  const totalPages = Math.ceil(entities.length / itemsPerPage);
  const currentEntities = entities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleArchive = async (entity) => {
    const isArchiving = entity.state;
    const result = await Swal.fire({
      title: isArchiving ? "¿Archivar entidad?" : "¿Restaurar entidad?",
      text: isArchiving
        ? "El negocio dejará de aparecer en la lista activa pero sus datos se conservarán."
        : "El negocio volverá a aparecer en la lista de gestión activa.",
      icon: isArchiving ? "warning" : "question",
      showCancelButton: true,
      confirmButtonColor: isArchiving ? "#f43f5e" : "#dba100",
      cancelButtonColor: "#27272a",
      confirmButtonText: isArchiving ? "Sí, archivar" : "Sí, restaurar",
      cancelButtonText: "Cancelar",
      background: "#09090b",
      color: "#fff",
      customClass: {
        popup: "rounded-3xl border border-zinc-800 shadow-2xl",
      },
    });

    if (result.isConfirmed) {
      try {
        await toggleState({ id: entity._id, state: !isArchiving }).unwrap();
        Swal.fire({
          title: isArchiving ? "Archivado" : "Restaurado",
          text: `La entidad ${entity.legalName} ha sido ${
            isArchiving ? "archivada" : "restaurada"
          }.`,
          icon: "success",
          background: "#09090b",
          color: "#fff",
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire(
          "Error",
          "No se pudo cambiar el estado de la entidad.",
          "error"
        );
      }
    }
  };

  const handleSaveActivity = async () => {
    if (!activityModal.title) {
      Swal.fire({
        title: "Campo requerido",
        text: "Por favor describe brevemente la actividad.",
        icon: "warning",
        background: "#09090b",
        color: "#fff",
      });
      return;
    }

    try {
      await createEvent({
        businessEntity: activityModal.entity._id,
        eventType: activityModal.type,
        title: activityModal.title,
        description: activityModal.description,
        source: "manual",
      }).unwrap();

      setActivityModal({
        ...activityModal,
        isOpen: false,
        title: "",
        description: "",
      });

      Swal.fire({
        title: "Actividad Registrada",
        icon: "success",
        background: "#09090b",
        color: "#fff",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire("Error", "No se pudo registrar la actividad.", "error");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-white tracking-tight">
            Matriz de Clientes
          </h1>
          <p className="text-zinc-500 text-sm">
            Gestión estratégica de entidades comerciales y puntuación de
            inteligencia.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() =>
              setFilters((f) => ({
                ...f,
                state: f.state === "true" ? "false" : "true",
              }))
            }
            className={`border-zinc-800 font-bold px-4 rounded-xl h-11 ${
              filters.state === "false"
                ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                : "bg-zinc-900 text-zinc-400"
            }`}
          >
            {filters.state === "false" ? (
              <History className="w-4 h-4 mr-2" />
            ) : (
              <Skull className="w-4 h-4 mr-2" />
            )}
            {filters.state === "false" ? "Ver Activos" : "Ver Archivados"}
          </Button>
          <Button
            onClick={() => navigate("/intelligence/nuevo")}
            className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black px-6 rounded-xl h-11"
          >
            <Zap className="w-4 h-4 mr-2" />+ Nuevo Negocio
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="bg-zinc-950 border-zinc-800">
        <CardContent className="p-4 flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar por nombre legal..."
              className="pl-9 bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus:ring-amber-500"
              value={filters.legalName}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, legalName: e.target.value }))
              }
            />
          </div>

          <Select
            value={filters.lifecycleStage}
            onValueChange={(val) =>
              setFilters((prev) => ({ ...prev, lifecycleStage: val }))
            }
          >
            <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-800 text-white">
              <SelectValue placeholder="Etapa de Vida" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
              <SelectItem value="all">Todas las Etapas</SelectItem>
              <SelectItem value="prospect">Prospecto</SelectItem>
              <SelectItem value="lead">Lead</SelectItem>
              <SelectItem value="qualified">Calificado</SelectItem>
              <SelectItem value="client">Cliente Activo</SelectItem>
              <SelectItem value="inactive">Inactivo</SelectItem>
              <SelectItem value="lost">Perdido</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.potentialScore}
            onValueChange={(val) =>
              setFilters((prev) => ({ ...prev, potentialScore: val }))
            }
          >
            <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-800 text-white">
              <SelectValue placeholder="Puntaje de Potencial" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
              <SelectItem value="all">Todos los Potenciales</SelectItem>
              <SelectItem value="5">⭐⭐⭐⭐⭐ (Crítico)</SelectItem>
              <SelectItem value="4">⭐⭐⭐⭐ (Alto)</SelectItem>
              <SelectItem value="3">⭐⭐⭐ (Medio)</SelectItem>
              <SelectItem value="2">⭐⭐ (Bajo)</SelectItem>
              <SelectItem value="1">⭐ (Mínimo)</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            className="bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800"
          >
            <Filter className="h-4 w-4 mr-2" />
            Más Filtros
          </Button>
        </CardContent>
      </Card>

      {/* Matrix Table */}
      <Card className="bg-zinc-950 border-zinc-800 shadow-2xl overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-900/50">
            <TableRow className="hover:bg-transparent border-zinc-800">
              <TableHead className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">
                Detalle del Negocio
              </TableHead>
              <TableHead className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">
                Categoría
              </TableHead>
              <TableHead className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">
                Etapa
              </TableHead>
              <TableHead className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">
                Salud del Negocio
              </TableHead>
              <TableHead className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest text-center">
                Potencial
              </TableHead>
              <TableHead className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">
                Última Actividad
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <TableRow key={i} className="animate-pulse border-zinc-900">
                      <TableCell colSpan={7} className="h-16 bg-zinc-900/10" />
                    </TableRow>
                  ))
              : currentEntities.map((entity) => (
                  <TableRow
                    key={entity._id}
                    className="border-zinc-900 hover:bg-zinc-900/30 transition-colors group"
                  >
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 font-bold">
                          {entity.legalName?.[0]}
                        </div>
                        <div>
                          <div
                            className="text-sm font-bold text-zinc-100 group-hover:text-primary transition-colors cursor-pointer"
                            onClick={() =>
                              navigate(`/intelligence/profile/${entity._id}`)
                            }
                          >
                            {entity.legalName}
                          </div>
                          <div className="text-[10px] text-zinc-500">
                            {entity.ownerName || "Sin dueño asignado"}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="bg-zinc-900/50 border-zinc-800 text-zinc-400 capitalize text-[10px]"
                      >
                        {categoryLabels[entity.businessCategory] ||
                          entity.businessCategory}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`uppercase text-[9px] font-black border ${
                          lifecycleColors[entity.lifecycleStage] ||
                          lifecycleColors.prospect
                        }`}
                      >
                        {lifecycleLabels[entity.lifecycleStage] ||
                          entity.lifecycleStage}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 w-20 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              entity.healthScore > 70
                                ? "bg-emerald-500"
                                : entity.healthScore > 30
                                ? "bg-amber-500"
                                : "bg-rose-500"
                            }`}
                            style={{ width: `${entity.healthScore || 0}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-zinc-300">
                          {entity.healthScore || 0}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-xs group-hover:scale-110 transition-transform inline-block">
                        {potentialIcons[entity.potentialScore] || "Sin puntaje"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-xs text-zinc-300">
                          {entity.lastInteractionAt
                            ? formatDistanceToNow(
                                new Date(entity.lastInteractionAt),
                                { addSuffix: true, locale: es }
                              )
                            : "Nunca"}
                        </span>
                        <span className="text-[10px] text-zinc-600 uppercase font-black">
                          Última Visita
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="h-8 w-8 p-0 text-zinc-500 hover:text-white"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="bg-zinc-900 border-zinc-800 text-white"
                        >
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem
                            className="focus:bg-zinc-800 cursor-pointer"
                            onClick={() =>
                              navigate(`/intelligence/profile/${entity._id}`)
                            }
                          >
                            <ArrowUpRight className="mr-2 h-4 w-4" /> Ver
                            Detalle
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            className="focus:bg-zinc-800 cursor-pointer"
                            onClick={() =>
                              navigate(`/intelligence/editar/${entity._id}`)
                            }
                          >
                            <Edit2 className="mr-2 h-4 w-4" /> Editar Entidad
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            className="focus:bg-zinc-800 cursor-pointer"
                            onClick={() =>
                              setActivityModal((m) => ({
                                ...m,
                                isOpen: true,
                                entity,
                              }))
                            }
                          >
                            <MessageSquare className="mr-2 h-4 w-4" /> Registrar
                            Actividad
                          </DropdownMenuItem>

                          <DropdownMenuSeparator className="bg-zinc-800" />

                          {entity.lifecycleStage !== "client" &&
                            entity.state && (
                              <DropdownMenuItem className="focus:bg-zinc-800 text-emerald-500 font-bold cursor-pointer">
                                <Target className="mr-2 h-4 w-4" /> Convertir a
                                Cliente
                              </DropdownMenuItem>
                            )}

                          {entity.state ? (
                            <DropdownMenuItem
                              className="focus:bg-red-500/10 text-rose-500 cursor-pointer"
                              onClick={() => handleArchive(entity)}
                            >
                              <Skull className="mr-2 h-4 w-4" /> Archivar
                              Entidad
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              className="focus:bg-amber-500/10 text-amber-500 cursor-pointer"
                              onClick={() => handleArchive(entity)}
                            >
                              <RotateCcw className="mr-2 h-4 w-4" /> Restaurar
                              Entidad
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>

        {entities.length > 0 && (
          <div className="p-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between bg-zinc-950 gap-4">
            <div className="text-xs text-zinc-500 font-medium text-center sm:text-left">
              Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, entities.length)} de {entities.length} negocios
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || isLoading}
                className="bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
              >
                Anterior
              </Button>
              <div className="flex items-center px-3 text-xs font-bold text-zinc-400">
                Página {currentPage} de {totalPages || 1}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || totalPages === 0 || isLoading}
                className="bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}

        {entities.length === 0 && !isLoading && (
          <div className="p-20 text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-12 w-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                <Search className="h-6 w-6 text-zinc-700" />
              </div>
            </div>
            <h3 className="text-white font-bold">
              No se encontraron entidades
            </h3>
            <p className="text-zinc-500 text-sm max-w-xs mx-auto">
              Intenta ajustar tus filtros o términos de búsqueda para encontrar
              lo que buscas.
            </p>
            <Button
              variant="outline"
              onClick={() =>
                setFilters({
                  legalName: "",
                  lifecycleStage: "all",
                  potentialScore: "all",
                  state: "true",
                })
              }
              className="bg-zinc-900 border-zinc-800 text-zinc-300"
            >
              Limpiar filtros
            </Button>
          </div>
        )}
      </Card>

      {/* Registrar Actividad Modal */}
      <Dialog
        open={activityModal.isOpen}
        onOpenChange={(open) =>
          setActivityModal((m) => ({ ...m, isOpen: open }))
        }
      >
        <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md rounded-3xl p-8">
          <DialogHeader className="space-y-2">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-2">
              <MessageSquare className="w-6 h-6 text-amber-500" />
            </div>
            <DialogTitle className="text-2xl font-black italic uppercase tracking-tight">
              Registrar <span className="text-[#dba100]">Actividad</span>
            </DialogTitle>
            <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">
              {activityModal.entity?.legalName}
            </p>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                Tipo de Actividad
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "call", label: "Llamada" },
                  { id: "visit", label: "Visita" },
                  { id: "message", label: "WhatsApp" },
                  { id: "note", label: "Nota Rápida" },
                  { id: "meeting", label: "Reunión" },
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() =>
                      setActivityModal((m) => ({ ...m, type: type.id }))
                    }
                    className={`h-10 px-4 rounded-xl text-xs font-bold transition-all border ${
                      activityModal.type === type.id
                        ? "bg-[#dba100] text-black border-[#dba100] scale-105 shadow-[0_0_15px_rgba(219,161,0,0.3)]"
                        : "bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                Resumen rápido
              </Label>
              <Input
                placeholder="Ej: Pedido coordinado para el jueves..."
                className="h-12 bg-zinc-900 border-zinc-800 text-white rounded-xl placeholder:text-zinc-700 font-medium"
                value={activityModal.title}
                onChange={(e) =>
                  setActivityModal((m) => ({ ...m, title: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                Detalles adicionales (Opcional)
              </Label>
              <Textarea
                placeholder="Escribe aquí los puntos clave de la charla..."
                className="bg-zinc-900 border-zinc-800 text-white rounded-xl placeholder:text-zinc-700 min-h-[100px] resize-none"
                value={activityModal.description}
                onChange={(e) =>
                  setActivityModal((m) => ({
                    ...m,
                    description: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <DialogFooter>
            <div className="flex gap-3 w-full">
              <Button
                variant="ghost"
                onClick={() =>
                  setActivityModal((m) => ({ ...m, isOpen: false }))
                }
                className="flex-1 text-zinc-500 font-bold hover:text-white hover:bg-zinc-900 rounded-xl"
              >
                CANCELAR
              </Button>
              <Button
                disabled={isEventSaving}
                onClick={handleSaveActivity}
                className="flex-1 bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black rounded-xl h-11 shadow-[0_4px_10px_rgba(219,161,0,0.2)]"
              >
                {isEventSaving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "GUARDAR ACTIVIDAD"
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
