import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useParams } from "react-router-dom";
import { useLoadScript } from "@react-google-maps/api";
import { getGeocode, getLatLng } from "use-places-autocomplete";
import Swal from "sweetalert2";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Save,
  ArrowLeft,
  Building2,
  Contact,
  MapPin,
  BadgeInfo,
} from "lucide-react";

import {
  useGetSupplierQuery,
  usePutSuppliersMutation,
} from "@/api/supplierApi";
import AddressAutocomplete from "@/components/AddressAutocomplete";

const libraries = ["places"];

const countryCodes = [
  { code: "+54", label: "AR (+54)", flag: "🇦🇷" },
  { code: "+598", label: "UY (+598)", flag: "🇺🇾" },
  { code: "+56", label: "CL (+56)", flag: "🇨🇱" },
  { code: "+55", label: "BR (+55)", flag: "🇧🇷" },
  { code: "+595", label: "PY (+595)", flag: "🇵🇾" },
  { code: "+591", label: "BO (+591)", flag: "🇧🇴" },
  { code: "+1", label: "US (+1)", flag: "🇺🇸" },
  { code: "+34", label: "ES (+34)", flag: "🇪🇸" },
];

const supplierSchema = z.object({
  businessName: z
    .string()
    .min(3, "La razón social debe tener al menos 3 caracteres"),
  cuit: z
    .string()
    .regex(/^\d+$/, "El CUIT solo debe contener números")
    .length(11, "El CUIT debe tener exactamente 11 números"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phoneNumber: z.string().optional(),
  phonePrefix: z.string().default("+54"),
  address: z.string().min(1, "La dirección es requerida"),
  province: z.string().min(1, "La provincia es requerida"),
  city: z.string().min(1, "La ciudad es requerida"),
  zip: z.string().optional(),
  state: z.boolean().default(true),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
});

export default function EditSupplier() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: supplierData, isLoading: isLoadingData } =
    useGetSupplierQuery(id);
  const [putSupplier, { isLoading: isUpdating }] = usePutSuppliersMutation();

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_APP_MAP_API_KEY,
    libraries,
  });

  const form = useForm({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      businessName: "",
      cuit: "",
      email: "",
      phonePrefix: "+54",
      phoneNumber: "",
      address: "",
      province: "",
      city: "",
      zip: "",
      state: true,
      lat: null,
      lng: null,
    },
  });

  // Populate form with supplier data
  useEffect(() => {
    if (supplierData?.data?.supplier) {
      const supplier = supplierData.data.supplier;

      // Parse phone if exists (attempt to separate prefix from number)
      let prefix = "+54";
      let number = supplier.phone || "";

      for (const cc of countryCodes) {
        if (number.startsWith(cc.code)) {
          prefix = cc.code;
          number = number.substring(cc.code.length);
          break;
        }
      }

      form.reset({
        businessName: supplier.businessName || "",
        cuit: supplier.cuit || "",
        email: supplier.email || "",
        phonePrefix: prefix,
        phoneNumber: number,
        address: supplier.address || "",
        province: supplier.province || "",
        city: supplier.city || "",
        zip: supplier.zip || "",
        state: supplier.state ?? true,
        lat: supplier.lat || null,
        lng: supplier.lng || null,
      });
    }
  }, [supplierData, form]);

  const onSubmit = async (data) => {
    let finalData = {
      ...data,
      id,
      phone: data.phoneNumber
        ? `${data.phonePrefix}${data.phoneNumber.replace(/\s+/g, "")}`
        : "",
    };

    delete finalData.phonePrefix;
    delete finalData.phoneNumber;

    // Geolocalización de respaldo si no hay coordenadas
    if (!data.lat || !data.lng) {
      try {
        const fullAddress = `${data.address}, ${data.city}, ${data.province}, Argentina`;
        const results = await getGeocode({ address: fullAddress });

        if (results && results.length > 0) {
          const { lat, lng } = await getLatLng(results[0]);
          finalData.lat = lat;
          finalData.lng = lng;
        }
      } catch (error) {
        console.warn("No se pudo geolocalizar en el guardado:", error);
        const result = await Swal.fire({
          title: "¿Ubicación no detectada?",
          text: "No pudimos validar la ubicación exacta. ¿Actualizar datos de todas formas?",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, actualizar",
          cancelButtonText: "Revisar",
          background: "#09090b",
          color: "#fff",
        });
        if (!result.isConfirmed) return;
      }
    }

    try {
      await putSupplier(finalData).unwrap();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Proveedor Actualizado",
        text: "Los cambios se guardaron exitosamente.",
        showConfirmButton: false,
        timer: 3000,
        background: "#09090b",
        color: "#fff",
      });
      navigate("/proveedores");
    } catch (error) {
      console.error("Error updating supplier:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.data?.msg || "No se pudo actualizar el proveedor.",
        background: "#09090b",
        color: "#fff",
      });
    }
  };

  if (loadError)
    return (
      <div className="text-red-500 p-6 text-center">
        Error al cargar Google Maps
      </div>
    );

  if (isLoadingData || !isLoaded)
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-400 hover:text-primary hover:bg-zinc-800"
            onClick={() => navigate("/proveedores")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
              <span>Proveedores</span>
              <span>›</span>
              <span className="text-zinc-200">Editar Registro</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-1">
              Editar Proveedor
            </h1>
          </div>
        </div>
        <div className="px-3 py-1 bg-zinc-900 border border-zinc-700/50 rounded-full flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
            Modo Edición
          </span>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6 pb-12"
        >
          <div className="space-y-6">
            <div className="grid gap-6">
              {/* Fiscal Info Section */}
              <Card className="bg-zinc-950 border-primary/20 shadow-[0_0_15px_rgba(var(--primary-rgb),0.05)]">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-3 text-zinc-100">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Building2 className="h-4 w-4 text-primary" />
                    </div>
                    Información Fiscal
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2 pt-2">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-400">
                          Razón Social *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej: Tech Solutions S.A."
                            {...field}
                            className="bg-zinc-900 border-zinc-800"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="cuit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-400">
                          CUIT / ID Fiscal *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej: 30123456789"
                            {...field}
                            className="bg-zinc-900 border-zinc-800"
                            onChange={(e) => {
                              const cleaned = e.target.value.replace(/\D/g, "");
                              field.onChange(cleaned);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Primary Contact Section */}
              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-3 text-zinc-100">
                    <div className="p-2 bg-zinc-900 rounded-lg">
                      <Contact className="h-4 w-4 text-zinc-400" />
                    </div>
                    Contacto Principal
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2 pt-2">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-400">
                          Email Corporativo
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="ventas@proveedor.com"
                            {...field}
                            className="bg-zinc-900 border-zinc-800"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-400">
                          Teléfono
                        </FormLabel>
                        <div className="flex gap-2">
                          <FormField
                            control={form.control}
                            name="phonePrefix"
                            render={({ field: prefixField }) => (
                              <Select
                                onValueChange={prefixField.onChange}
                                value={prefixField.value}
                              >
                                <FormControl>
                                  <SelectTrigger className="w-[110px] bg-zinc-900 border-zinc-800">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-950 border-zinc-800">
                                  {countryCodes.map((item) => (
                                    <SelectItem
                                      key={item.code}
                                      value={item.code}
                                      className="cursor-pointer"
                                    >
                                      <span className="flex items-center gap-2">
                                        <span>{item.flag}</span>
                                        <span>{item.code}</span>
                                      </span>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          <FormControl>
                            <Input
                              placeholder="11 4444-5555"
                              {...field}
                              className="bg-zinc-900 border-zinc-800 w-full"
                              onChange={(e) => {
                                const cleaned = e.target.value.replace(
                                  /[^\d\s-]/g,
                                  ""
                                );
                                field.onChange(cleaned);
                              }}
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Location Section */}
              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-3 text-zinc-100">
                    <div className="p-2 bg-zinc-900 rounded-lg">
                      <MapPin className="h-4 w-4 text-zinc-400" />
                    </div>
                    Ubicación
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-2">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-400">
                          Dirección
                        </FormLabel>
                        <FormControl>
                          <AddressAutocomplete
                            value={field.value}
                            onChange={(val) => field.onChange(val)}
                            city={form.watch("city")}
                            province={form.watch("province")}
                            onSelectDetails={(details) => {
                              form.setValue("lat", details.lat);
                              form.setValue("lng", details.lng);
                              if (details.address)
                                form.setValue("address", details.address);
                              if (details.city)
                                form.setValue("city", details.city);
                              if (details.province)
                                form.setValue("province", details.province);
                              if (details.zip)
                                form.setValue("zip", details.zip);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="province"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-zinc-400">
                            Provincia
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Provincia..."
                              {...field}
                              className="bg-zinc-900 border-zinc-800"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-zinc-400">
                            Ciudad
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Rosario"
                              {...field}
                              className="bg-zinc-900 border-zinc-800"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="zip"
                      render={({ field }) => (
                        <FormItem className="md:col-span-1">
                          <FormLabel className="text-zinc-400">
                            Código Postal
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="S2000"
                              {...field}
                              className="bg-zinc-900 border-zinc-800 w-full"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Status Section */}
              <Card className="bg-zinc-950 border-zinc-800">
                <CardContent className="py-4">
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-zinc-900 rounded-lg">
                            <BadgeInfo className="h-4 w-4 text-zinc-400" />
                          </div>
                          <div>
                            <FormLabel className="text-sm font-medium text-zinc-100">
                              Estado
                            </FormLabel>
                          </div>
                        </div>
                        <FormControl>
                          <div className="flex items-center gap-3">
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              className="data-[state=checked]:bg-primary"
                            />
                            <span
                              className={
                                field.value
                                  ? "text-xs font-bold text-primary italic"
                                  : "text-xs font-bold text-zinc-500 italic"
                              }
                            >
                              {field.value ? "ACTIVO" : "INACTIVO"}
                            </span>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex flex-col-reverse md:flex-row justify-end gap-3 pt-4 border-t border-zinc-800/50">
                <Button
                  type="button"
                  variant="ghost"
                  className="px-8 text-zinc-400 hover:text-white hover:bg-zinc-800"
                  onClick={() => navigate("/proveedores")}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isUpdating}
                  className="px-8 bg-primary text-zinc-950 hover:bg-primary/90 font-bold"
                >
                  {isUpdating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Actualizar Proveedor
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
