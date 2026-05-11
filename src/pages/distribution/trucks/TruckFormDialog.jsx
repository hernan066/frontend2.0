import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetUsersQuery } from "@/api/userApi";
import {
  usePostDeliveryTruckMutation,
  usePutDeliveryTruckMutation,
} from "@/api/deliveryTruckApi";
import Swal from "sweetalert2";
import { Loader2 } from "lucide-react";

// Schema
const truckSchema = z.object({
  user: z.string().min(1, "Debe seleccionar un usuario"),
  patent: z.string().min(1, "La patente es obligatoria"),
  truckId: z.string().optional(),
  maximumLoad: z.coerce.number().min(1, "La carga máxima debe ser mayor a 0"),
  coldChamber: z.boolean().default(false),
});

export function TruckFormDialog({ open, onOpenChange, truckToEdit }) {
  const { data: usersData, isLoading: isLoadingUsers } = useGetUsersQuery();
  const [createTruck, { isLoading: isCreating }] =
    usePostDeliveryTruckMutation();
  const [updateTruck, { isLoading: isUpdating }] =
    usePutDeliveryTruckMutation();

  const isEdit = !!truckToEdit;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(truckSchema),
    defaultValues: {
      user: "",
      patent: "",
      truckId: "",
      maximumLoad: 1000,
      coldChamber: false,
    },
  });

  // Load data if editing
  useEffect(() => {
    if (truckToEdit) {
      reset({
        user: truckToEdit.user?._id || "",
        patent: truckToEdit.patent || "",
        truckId: truckToEdit.truckId || "",
        maximumLoad: truckToEdit.maximumLoad || 1000,
        coldChamber: truckToEdit.coldChamber || false,
      });
    } else {
      reset({
        user: "",
        patent: "",
        truckId: "",
        maximumLoad: 1000,
        coldChamber: false,
      });
    }
  }, [truckToEdit, reset, open]); // Reset when opening/changing filtered object

  // Filter Users: Only those with DELIVERY_ROLE
  const deliveryUsers =
    usersData?.data?.users?.filter(
      (u) =>
        u.role?.role === "DELIVERY_ROLE" || // Main check
        u.role?.role === "DELIVERY" || // Fallback
        u.role?.role === "REPARTIDOR", // Fallback
    ) || [];

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        await updateTruck({ id: truckToEdit._id, ...data }).unwrap();
        Swal.fire({
          icon: "success",
          title: "Actualizado",
          text: "Repartidor actualizado correctamente",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        await createTruck(data).unwrap();
        Swal.fire({
          icon: "success",
          title: "Creado",
          text: "Repartidor vinculado correctamente",
          timer: 1500,
          showConfirmButton: false,
        });
      }
      onOpenChange(false);
      reset();
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err?.data?.msg || "Ocurrió un error al guardar",
      });
    }
  };

  const selectedUser = watch("user");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-zinc-950 border-zinc-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">
            {isEdit ? "Editar Repartidor" : "Nuevo Repartidor"}
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            {isEdit
              ? "Modifica los datos del vehículo asignado."
              : "Vincula un usuario existente a un vehículo de reparto."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          {/* User Selector */}
          <div className="space-y-2">
            <Label htmlFor="user">Usuario (Chofer)</Label>
            {isLoadingUsers ? (
              <div className="text-xs text-zinc-500">Cargando usuarios...</div>
            ) : (
              <>
                {isEdit ? (
                  <Input
                    disabled
                    value={
                      truckToEdit?.user?.name +
                      " " +
                      truckToEdit?.user?.lastName
                    }
                    className="bg-zinc-900 border-zinc-800 text-zinc-400"
                  />
                ) : (
                  <Select
                    onValueChange={(val) => setValue("user", val)}
                    value={selectedUser}
                    disabled={isEdit} // Usually changing user on edit is messy without proper handling
                  >
                    <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white">
                      <SelectValue placeholder="Seleccionar usuario..." />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                      {deliveryUsers.map((u) => (
                        <SelectItem key={u._id} value={u._id}>
                          {u.name} {u.lastName} ({u.email})
                        </SelectItem>
                      ))}
                      {deliveryUsers.length === 0 && (
                        <div className="p-2 text-xs text-zinc-500 text-center">
                          No hay usuarios con rol DELIVERY_ROLE
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                )}
              </>
            )}
            {errors.user && (
              <span className="text-xs text-red-500">
                {errors.user.message}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="patent">Patente</Label>
              <Input
                id="patent"
                {...register("patent")}
                className="bg-zinc-900 border-zinc-800 text-white uppercase"
                placeholder="AAA-123"
              />
              {errors.patent && (
                <span className="text-xs text-red-500">
                  {errors.patent.message}
                </span>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="truckId">ID Interno (Opcional)</Label>
              <Input
                id="truckId"
                {...register("truckId")}
                className="bg-zinc-900 border-zinc-800 text-white"
                placeholder="#10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maximumLoad">Carga Máxima (kg/bultos)</Label>
            <Input
              id="maximumLoad"
              type="number"
              {...register("maximumLoad")}
              className="bg-zinc-900 border-zinc-800 text-white"
            />
            {errors.maximumLoad && (
              <span className="text-xs text-red-500">
                {errors.maximumLoad.message}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between border border-zinc-800 rounded-lg p-3 bg-zinc-900/50">
            <Label htmlFor="coldChamber" className="cursor-pointer">
              ¿Tiene Cámara de Frío?
            </Label>
            <Switch
              id="coldChamber"
              checked={watch("coldChamber")}
              onCheckedChange={(val) => setValue("coldChamber", val)}
            />
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isCreating || isUpdating}
              className="bg-[#dba100] text-black hover:bg-[#dba100]/90 font-bold"
            >
              {(isCreating || isUpdating) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEdit ? "Guardar Cambios" : "Vincular Repartidor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
