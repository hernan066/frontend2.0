import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  useGetRoleQuery,
  usePostRoleMutation,
  usePutRoleMutation,
  useGetPermissionsQuery,
} from "@/api/roleApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Save, Shield, Loader2, CheckSquare } from "lucide-react";
import { DRLoading } from "@/components/DRLoading";
import Swal from "sweetalert2";

const roleSchema = z.object({
  role: z.string().min(1, "El código del rol es obligatorio (ej: VENTAS_ROLE)"),
  es: z.string().min(1, "El nombre visible es obligatorio"),
  permissions: z.array(z.string()).optional(),
});

export default function RoleEditor() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  // API Hooks
  const { data: roleData, isLoading: isLoadingRole } = useGetRoleQuery(id, {
    skip: !isEdit,
  });
  const { data: permissionsData, isLoading: isLoadingPermissions } =
    useGetPermissionsQuery();

  const [createRole, { isLoading: isCreating }] = usePostRoleMutation();
  const [updateRole, { isLoading: isUpdating }] = usePutRoleMutation();

  const [selectedPermissions, setSelectedPermissions] = useState([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      role: "",
      es: "",
      permissions: [],
    },
  });

  // Load Data for Edit
  useEffect(() => {
    if (isEdit && roleData?.data?.role) {
      const r = roleData.data.role;
      reset({
        role: r.role,
        es: r.es,
      });
      setSelectedPermissions(r.permissions || []);
    }
  }, [isEdit, roleData, reset]);

  const handlePermissionToggle = (permission) => {
    setSelectedPermissions((prev) => {
      if (prev.includes(permission)) {
        return prev.filter((p) => p !== permission);
      } else {
        return [...prev, permission];
      }
    });
  };

  const handleGroupToggle = (groupPermissions) => {
    const allSelected = groupPermissions.every((p) =>
      selectedPermissions.includes(p),
    );
    if (allSelected) {
      // Deselect all
      setSelectedPermissions((prev) =>
        prev.filter((p) => !groupPermissions.includes(p)),
      );
    } else {
      // Select all
      const newPerms = new Set([...selectedPermissions, ...groupPermissions]);
      setSelectedPermissions(Array.from(newPerms));
    }
  };

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      permissions: selectedPermissions,
    };

    try {
      if (isEdit) {
        await updateRole({ id, ...payload }).unwrap();
        Swal.fire("Actualizado", "Rol actualizado correctamente", "success");
      } else {
        await createRole(payload).unwrap();
        Swal.fire("Creado", "Rol creado correctamente", "success");
        navigate("/configuracion/roles/lista");
      }
    } catch (err) {
      console.error(err);
      Swal.fire(
        "Error",
        err?.data?.msg || "No se pudo guardar el rol",
        "error",
      );
    }
  };

  if ((isEdit && isLoadingRole) || isLoadingPermissions) return <DRLoading />;

  const groupedPermissions = permissionsData?.grouped || {};

  return (
    <div className="p-6 bg-black min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/configuracion/roles/lista")}
        >
          <ArrowLeft className="w-6 h-6 text-zinc-400" />
        </Button>
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight">
            {isEdit ? "Editar Rol" : "Nuevo Rol"}
          </h1>
          <p className="text-zinc-500 text-sm">
            {isEdit
              ? "Modifica los permisos asignados a este perfil."
              : "Crea un nuevo perfil de acceso."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="bg-zinc-900 border-zinc-800 lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#dba100]" /> Datos Generales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="es" className="text-zinc-300">
                  Nombre Visible
                </Label>
                <Input
                  id="es"
                  {...register("es")}
                  className="bg-zinc-950 border-zinc-800 text-white"
                  placeholder="Ej: Supervisor de Ventas"
                />
                {errors.es && (
                  <span className="text-xs text-red-500">
                    {errors.es.message}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role" className="text-zinc-300">
                  Código Interno
                </Label>
                <Input
                  id="role"
                  {...register("role")}
                  className="bg-zinc-950 border-zinc-800 text-white font-mono"
                  placeholder="Ej: SALES_SUPERVISOR_ROLE"
                  disabled={isEdit} // Prevent changing ID on edit
                />
                <p className="text-xs text-zinc-500">
                  Debe ser único y en mayúsculas.
                </p>
                {errors.role && (
                  <span className="text-xs text-red-500">
                    {errors.role.message}
                  </span>
                )}
              </div>

              <div className="pt-4 flex gap-3">
                <Button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex-1 bg-[#dba100] text-black hover:bg-[#dba100]/90 font-bold"
                >
                  {(isCreating || isUpdating) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {isEdit ? "Guardar Cambios" : "Crear Rol"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Permissions Selector */}
        <div className="lg:col-span-2 space-y-4">
          {Object.entries(groupedPermissions).map(
            ([groupKey, permissionsObj]) => {
              const groupPermissions = Object.values(permissionsObj);
              const allSelected = groupPermissions.every((p) =>
                selectedPermissions.includes(p),
              );

              return (
                <Card key={groupKey} className="bg-zinc-900 border-zinc-800">
                  <CardHeader className="pb-3 border-b border-zinc-800 bg-zinc-950/30">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                        {groupKey}
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleGroupToggle(groupPermissions)}
                        className="h-8 text-xs text-zinc-400 hover:text-[#dba100]"
                      >
                        <CheckSquare className="w-3 h-3 mr-1" />
                        {allSelected
                          ? "Deseleccionar todo"
                          : "Seleccionar todo"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(permissionsObj).map(([key, code]) => (
                        <div
                          key={code}
                          className="flex items-start gap-2 p-2 rounded-lg hover:bg-zinc-800/50 transition-colors"
                        >
                          <Checkbox
                            id={code}
                            checked={selectedPermissions.includes(code)}
                            onCheckedChange={() => handlePermissionToggle(code)}
                            className="mt-1 border-zinc-600 data-[state=checked]:bg-[#dba100] data-[state=checked]:border-[#dba100]"
                          />
                          <div className="grid gap-0.5">
                            <Label
                              htmlFor={code}
                              className="text-white font-medium cursor-pointer text-sm"
                            >
                              {key}
                            </Label>
                            <p className="text-xs text-zinc-500 font-mono">
                              {code}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            },
          )}
        </div>
      </div>
    </div>
  );
}
