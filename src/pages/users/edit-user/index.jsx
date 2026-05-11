import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetRolesQuery } from "@/api/roleApi";
import { useGetUserQuery, usePutUserMutation } from "@/api/userApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Settings, Mail, Phone, MapPin, Save, Info } from "lucide-react";
import Swal from "sweetalert2";

// Validation Schema - similar to create but phone optional logic might stay same
const editUserSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Debe ser un correo electrónico válido"),
  phone: z.string().optional(),
  role: z.string().min(1, "Debes seleccionar un rol"),
  location: z.string().optional(),
});

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Fetch Data
  const { data: rolesData, isLoading: isLoadingRoles } = useGetRolesQuery();
  const {
    data: userData,
    isLoading: isLoadingUser,
    isError: isErrorUser,
  } = useGetUserQuery(id);

  // Mutation
  const [updateUser, { isLoading: isUpdating }] = usePutUserMutation();

  const form = useForm({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      name: "",
      lastName: "",
      email: "",
      phone: "",
      role: "",
      location: "",
    },
  });

  // Populate form when data is available
  useEffect(() => {
    if (userData?.data?.user) {
      const u = userData.data.user;
      form.reset({
        name: u.name || "",
        lastName: u.lastName || "",
        email: u.email || "",
        phone: u.phone || "",
        role: u.role?._id || u.role || "", // Handle if populated or just ID
        location: u.location || "", // Assuming location field exists or is mapped
      });
    }
  }, [userData, form]);

  const { watch } = form;
  const formData = watch();

  const onSubmit = async (values) => {
    try {
      // Pass id and values. API expects { id, ...data }
      const res = await updateUser({ id, ...values }).unwrap();

      // Check response structure. Usually generic success.
      Swal.fire({
        title: "¡Usuario Actualizado!",
        text: "La información del usuario ha sido guardada.",
        icon: "success",
        confirmButtonColor: "#dca100",
      }).then(() => {
        navigate("/usuarios/lista");
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Error",
        text:
          err?.data?.msg ||
          err?.data?.errors?.email?.msg ||
          "No se pudo actualizar el usuario.",
        icon: "error",
      });
    }
  };

  const selectedRoleName =
    rolesData?.data?.roles?.find((r) => r._id === formData.role)?.es ||
    "Sin asignar";

  if (isLoadingRoles || isLoadingUser) return <DRLoading />;

  if (isErrorUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-red-500">
        <h2>Error al cargar el usuario</h2>
        <Button variant="outline" onClick={() => navigate("/usuarios/lista")}>
          Volver a la lista
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500  mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-5">
        <div>
          {/* Breadcrumbs link style */}
          <div className="flex items-center gap-2 text-sm text-zinc-500 mb-5">
            <span
              className="cursor-pointer hover:text-white"
              onClick={() => navigate("/dashboard")}
            >
              Dashboard
            </span>
            <span>›</span>
            <span
              className="cursor-pointer hover:text-white"
              onClick={() => navigate("/usuarios/lista")}
            >
              Usuarios
            </span>
            <span>›</span>
            <span className="text-zinc-200">Editar Usuario</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">
            Editar Usuario
          </h1>
          <p className="text-zinc-400">
            Actualiza la información y los accesos del usuario.
          </p>
        </div>
        <div className="flex items-center gap-2"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 ">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Personal Info Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-zinc-200 border-b border-zinc-800 pb-2">
                  <User className="h-5 w-5 text-zinc-400" />
                  <h3 className="text-lg font-semibold tracking-tight">
                    INFORMACIÓN PERSONAL
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej. Juan"
                            {...field}
                            className="bg-zinc-950 border-zinc-800 focus-visible:ring-primary"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Apellido</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej. Pérez"
                            {...field}
                            className="bg-zinc-950 border-zinc-800 focus-visible:ring-primary"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Correo Electrónico</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="juan.perez@empresa.com"
                              {...field}
                              className="bg-zinc-950 border-zinc-800 focus-visible:ring-primary"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Role & Permissions Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-zinc-200 border-b border-zinc-800 pb-2">
                  <Settings className="h-5 w-5 text-zinc-400" />
                  <h3 className="text-lg font-semibold tracking-tight">
                    ROL Y PERMISOS
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rol del Usuario</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          value={field.value} // Controlled value
                        >
                          <FormControl>
                            <SelectTrigger className="bg-zinc-950 border-zinc-800 focus:ring-primary">
                              <SelectValue placeholder="Seleccionar rol" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-zinc-900 border-zinc-800">
                            {rolesData?.data?.roles?.map((role) => (
                              <SelectItem
                                key={role._id}
                                value={role._id}
                                className="text-zinc-200 focus:bg-zinc-800 focus:text-white cursor-pointer"
                              >
                                {role.es}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Mock Department Field for Visual Parity with Design */}
                  <div className="space-y-2">
                    <Label>Departamento</Label>
                    <Select disabled>
                      <SelectTrigger className="bg-zinc-950 border-zinc-800 opacity-50 cursor-not-allowed">
                        <SelectValue placeholder="Seleccionar depto" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="it">IT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Contact Details Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-zinc-200 border-b border-zinc-800 pb-2">
                  <Info className="h-5 w-5 text-zinc-400" />
                  <h3 className="text-lg font-semibold tracking-tight">
                    DETALLES DE CONTACTO
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teléfono</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="+54 9 11 ..."
                            {...field}
                            className="bg-zinc-950 border-zinc-800 focus-visible:ring-primary"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ubicación</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej. Buenos Aires, AR"
                            {...field}
                            className="bg-zinc-950 border-zinc-800 focus-visible:ring-primary"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent border-zinc-700 hover:bg-zinc-800 text-zinc-300"
                  onClick={() => navigate("/usuarios/lista")}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="w-full bg-primary text-zinc-950 hover:bg-primary/90 font-bold"
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <div className="flex items-center gap-2">
                      <span className="animate-spin text-xl">⟳</span>{" "}
                      Procesando...
                    </div>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" /> Guardar Cambios
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Right Column: Preview */}
        <div className="lg:col-span-1 space-y-6">
          <div className="flex items-center gap-2 text-zinc-400 mb-2">
            <span className="text-xs uppercase font-semibold tracking-wider">
              👁 VISTA PREVIA
            </span>
          </div>

          <Card className="bg-zinc-950 border-zinc-800 relative overflow-hidden">
            <CardContent className="p-6 flex flex-col items-center">
              <Avatar className="h-24 w-24 border-4 border-zinc-800 shadow-xl mb-4">
                <AvatarImage src={userData?.user?.avatar || ""} />
                <AvatarFallback className="text-2xl font-bold bg-zinc-800 text-primary">
                  {formData.name?.[0] || ""}
                  {formData.lastName?.[0] || ""}
                </AvatarFallback>
              </Avatar>

              <h2 className="text-xl font-bold text-white text-center">
                {formData.name || "Nombre"} {formData.lastName || "del Usuario"}
              </h2>

              <span
                className={`mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                  formData.role
                    ? "bg-primary/20 text-primary"
                    : "bg-zinc-800 text-zinc-500"
                }`}
              >
                {selectedRoleName.toUpperCase()}
              </span>

              <div className="w-full mt-8 space-y-4">
                <div className="flex items-center gap-3 text-sm text-zinc-400 p-3 rounded-lg bg-zinc-900/50">
                  <Mail className="h-4 w-4" />
                  <span className="truncate">
                    {formData.email || "email@ejemplo.com"}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-400 p-3 rounded-lg bg-zinc-900/50">
                  <Phone className="h-4 w-4" />
                  <span>{formData.phone || "+54 11 0000-0000"}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-400 p-3 rounded-lg bg-zinc-900/50">
                  <MapPin className="h-4 w-4" />
                  <span>{formData.location || "Ciudad, País"}</span>
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-zinc-900">
                <div className="text-center">
                  <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider mb-1">
                    Actividad
                  </p>
                  {/* Just keeping logic simple for existing user, maybe 'Registrado' or join date */}
                  <p className="text-white font-medium">Registrado</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider mb-1">
                    Estado
                  </p>
                  <div className="flex items-center justify-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        userData?.user?.state ? "bg-green-500" : "bg-red-500"
                      } animate-pulse`}
                    ></span>
                    <p className="text-white font-medium">
                      {userData?.user?.state ? "Activo" : "Inactivo"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
