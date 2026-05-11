import React from "react";
import { useNavigate } from "react-router-dom";
import { useGetRolesQuery, useDeleteRoleMutation } from "@/api/roleApi";
import { Button } from "@/components/ui/button";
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
import { Shield, Plus, MoreVertical, Pencil, Trash2, Lock } from "lucide-react";
import { DRLoading } from "@/components/DRLoading";
import Swal from "sweetalert2";
import { Badge } from "@/components/ui/badge";

export default function RoleList() {
  const navigate = useNavigate();
  const { data, isLoading } = useGetRolesQuery();
  const [deleteRole] = useDeleteRoleMutation();

  const roles = data?.data?.roles || [];

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Se eliminará este rol y sus permisos.",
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
        await deleteRole(id).unwrap();
        Swal.fire({
          title: "Eliminado!",
          text: "El rol ha sido eliminado.",
          icon: "success",
          background: "#0a0a0a",
          color: "#fff",
        });
      } catch (error) {
        Swal.fire({
          title: "Error",
          text: "No se pudo eliminar el rol.",
          icon: "error",
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    }
  };

  if (isLoading) return <DRLoading />;

  return (
    <div className="p-6 bg-black min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-[#dba100]" /> Roles y Permisos
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Gestiona los perfiles de acceso y sus capacidades en el sistema.
          </p>
        </div>
        <Button
          onClick={() => navigate("/configuracion/roles/nuevo")}
          className="bg-[#dba100] text-black hover:bg-[#dba100]/90 font-bold"
        >
          <Plus className="w-4 h-4 mr-2" /> Nuevo Rol
        </Button>
      </div>

      {/* List */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-950">
            <TableRow className="border-zinc-800 hover:bg-zinc-950">
              <TableHead className="text-zinc-400 font-bold uppercase text-xs">
                Rol
              </TableHead>
              <TableHead className="text-zinc-400 font-bold uppercase text-xs">
                Permisos
              </TableHead>
              <TableHead className="text-right text-zinc-400 font-bold uppercase text-xs">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((role) => (
              <TableRow
                key={role._id}
                className="border-zinc-800 hover:bg-zinc-800/50 transition-colors"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-zinc-800 rounded-lg">
                      <Lock className="w-4 h-4 text-[#dba100]" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">
                        {role.es || role.role}
                      </p>
                      <p className="text-xs text-zinc-500 font-mono">
                        {role.role}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {role.permissions && role.permissions.length > 0 ? (
                      <Badge
                        variant="outline"
                        className="text-emerald-400 border-emerald-400/20 bg-emerald-400/10"
                      >
                        {role.permissions.length} Permisos activos
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-zinc-500 border-zinc-700 bg-zinc-800"
                      >
                        Sin permisos especiales
                      </Badge>
                    )}
                  </div>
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
                        onClick={() =>
                          navigate(`/configuracion/roles/editar/${role._id}`)
                        }
                        className="hover:bg-zinc-900 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4 mr-2" /> Editar Permisos
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDelete(role._id)}
                        className="text-red-500 hover:bg-zinc-900 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {roles.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="h-24 text-center text-zinc-500"
                >
                  No se encontraron roles configurados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
