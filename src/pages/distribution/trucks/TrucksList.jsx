import React, { useMemo, useState } from "react";
import {
  useGetDeliveryTrucksQuery,
  useDeleteDeliveryTruckMutation,
} from "@/api/deliveryTruckApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/utils/formaPrice";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Truck,
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  Snowflake,
  User,
} from "lucide-react";
import { DRLoading } from "@/components/DRLoading";
import { Badge } from "@/components/ui/badge";
import Swal from "sweetalert2";
import { TruckFormDialog } from "./TruckFormDialog";

export default function TrucksList() {
  const { data, isLoading } = useGetDeliveryTrucksQuery();
  const [deleteTruck] = useDeleteDeliveryTruckMutation();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTruck, setEditingTruck] = useState(null);

  const trucks = useMemo(() => {
    if (!data?.data?.deliveryTrucks) return [];
    return data.data.deliveryTrucks.filter((t) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        t.user?.name?.toLowerCase().includes(searchLower) ||
        t.user?.lastName?.toLowerCase().includes(searchLower) ||
        t.patent?.toLowerCase().includes(searchLower) ||
        t.truckId?.toLowerCase().includes(searchLower)
      );
    });
  }, [data, searchTerm]);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Se deshabilitará este vehículo/repartidor.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      background: "#0a0a0a",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        await deleteTruck(id).unwrap();
        Swal.fire({
          title: "Eliminado!",
          text: "El registro ha sido eliminado.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "#0a0a0a",
          color: "#fff",
        });
      } catch (error) {
        Swal.fire({
          title: "Error",
          text: "No se pudo eliminar.",
          icon: "error",
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    }
  };

  const handleEdit = (truck) => {
    setEditingTruck(truck);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingTruck(null);
    setIsDialogOpen(true);
  };

  if (isLoading) return <DRLoading />;

  return (
    <div className="p-6 bg-black min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-[#dba100]" /> Repartidores y
            Vehículos
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Gestiona la flota de vehículos y sus choferes asignados.
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="bg-[#dba100] text-black hover:bg-[#dba100]/90 font-bold"
        >
          <Plus className="w-4 h-4 mr-2" /> Nuevo Repartidor
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <Input
            placeholder="Buscar por chofer, patente..."
            className="pl-9 bg-zinc-950 border-zinc-800 text-white focus:border-[#dba100]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-950">
            <TableRow className="border-zinc-800 hover:bg-zinc-950">
              <TableHead className="text-zinc-400 font-bold uppercase text-xs">
                Chofer / Usuario
              </TableHead>
              <TableHead className="text-zinc-400 font-bold uppercase text-xs">
                Vehículo
              </TableHead>
              <TableHead className="text-zinc-400 font-bold uppercase text-xs">
                Carga Máx.
              </TableHead>
              <TableHead className="text-zinc-400 font-bold uppercase text-xs">
                Estado
              </TableHead>
              <TableHead className="text-right text-zinc-400 font-bold uppercase text-xs">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {trucks.map((truck) => (
              <TableRow
                key={truck._id}
                className="border-zinc-800 hover:bg-zinc-800/50 transition-colors"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">
                        {truck.user?.name} {truck.user?.lastName}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {truck.user?.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-zinc-700 text-zinc-300 font-mono"
                      >
                        {truck.patent}
                      </Badge>
                      {truck.truckId && (
                        <span className="text-xs text-zinc-500">
                          #{truck.truckId}
                        </span>
                      )}
                    </div>
                    {truck.coldChamber && (
                      <div className="flex items-center gap-1 text-[10px] text-blue-400">
                        <Snowflake className="w-3 h-3" /> Cámara de Frío
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-white font-mono text-sm">
                    {truck.maximumLoad}
                  </span>{" "}
                  <span className="text-xs text-zinc-500">kg/u</span>
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      truck.state
                        ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                        : "bg-red-500/10 text-red-500"
                    }
                  >
                    {truck.state ? "Activo" : "Inactivo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:text-white"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="bg-zinc-950 border-zinc-800 text-white"
                    >
                      <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() => handleEdit(truck)}
                        className="hover:bg-zinc-900 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4 mr-2" /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDelete(truck._id)}
                        className="text-red-500 hover:bg-zinc-900 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {trucks.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-zinc-500"
                >
                  No se encontraron repartidores.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <TruckFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        truckToEdit={editingTruck}
      />
    </div>
  );
}
