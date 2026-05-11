import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Loader2,
  Save,
  X,
  Package,
  Plus,
  Image as ImageIcon,
  CalendarIcon,
  ShoppingBag,
  DollarSign,
  Tag,
  Eye,
  Info,
} from "lucide-react";

import { usePostProductMutation } from "@/api/productApi";
import {
  useGetCategoriesQuery,
  usePostCategoryMutation,
} from "@/api/categoryApi";
import ImageUpload from "@/components/image-upload/ImageUpload";

// Schema Validation (Zod) - Matching existing rules
const productSchema = z
  .object({
    name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    brand: z.string().optional(),
    barcode: z.string().optional(),
    description: z.string().optional(),
    category: z.string().min(1, "La categoría es requerida"),
    price: z.coerce.number().min(0, "El precio no puede ser negativo"),

    // Offer logic
    hasOffer: z.boolean().default(false),
    offerPrice: z.coerce.number().optional(),
    offerFrom: z.date().optional().nullable(),
    offerTo: z.date().optional().nullable(),

    // Visibility
    isFeatured: z.boolean().default(false),
    available: z.boolean().default(true),

    // Additional fields
    unit: z.string().optional(),
    reason: z.string().default("Alta de nuevo producto"),
  })
  .refine(
    (data) => {
      if (data.hasOffer) {
        if (!data.offerPrice || data.offerPrice <= 0) return false;
        if (!data.offerFrom) return false;
        if (!data.offerTo) return false;
      }
      return true;
    },
    {
      message: "Si hay oferta, debes completar precio, fecha desde y hasta",
      path: ["offerPrice"],
    },
  );

export default function CreateProduct() {
  const navigate = useNavigate();
  const [urlImage, setUrlImage] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [createProduct, { isLoading: isCreating }] = usePostProductMutation();
  const { data: categoriesData, isLoading: isLoadingCategories } =
    useGetCategoriesQuery();
  const [createCategory, { isLoading: isCreatingCategory }] =
    usePostCategoryMutation();

  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      brand: "",
      barcode: "",
      description: "",
      category: "",
      price: "",
      hasOffer: false,
      offerPrice: "",
      isFeatured: false,
      available: true,
      unit: "",
      reason: "Alta de nuevo producto",
    },
  });

  const categories = categoriesData?.categories || [];

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        img: urlImage,
        // Ensure dates are sent properly if offer exists
        offerFrom: data.hasOffer ? data.offerFrom : null,
        offerTo: data.hasOffer ? data.offerTo : null,
        offerPrice: data.hasOffer ? data.offerPrice : 0,
      };

      await createProduct(payload).unwrap();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Producto Creado",
        text: "El producto se ha registrado exitosamente.",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });
      navigate("/productos");
    } catch (error) {
      console.error("Error creating product:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.data?.msg || "No se pudo crear el producto.",
        background: "#18181b",
        color: "#fff",
      });
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      const res = await createCategory({ name: newCategoryName }).unwrap();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Categoría creada",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });
      // Auto select new category
      form.setValue("category", res._id);
      setNewCategoryName("");
      setIsCategoryModalOpen(false);
    } catch (error) {
      Swal.fire("Error", "No se pudo crear la categoría", "error");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Nuevo Producto
        </h1>
        <p className="text-zinc-400">
          Completa la información para registrar un nuevo producto en el
          catálogo.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* LEFT COLUMN: Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* General Info */}
              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-zinc-200">
                    <ShoppingBag className="h-5 w-5 text-blue-500" />{" "}
                    Información General
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Nombre del Producto *</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: Coca Cola 1.5L" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Marca</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: Coca Cola" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="barcode"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Código de Barras</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Escanea o escribe el código"
                            {...field}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Categoría *</FormLabel>
                        <div className="flex gap-2">
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((cat) => (
                                <SelectItem key={cat._id} value={cat._id}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setIsCategoryModalOpen(true)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2">
                          <FormLabel>Unidad de Medida</FormLabel>
                          <TooltipProvider delayDuration={0}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-zinc-500 cursor-pointer hover:text-blue-400" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs text-xs">
                                  Define cómo se vende este producto. <br />
                                  Ejemplo: "kg" para pesables, "unidad" para
                                  individuales, "caja" para bultos.
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <FormControl>
                          <Input
                            placeholder="Ej: kg, cajón, caja, unidad"
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Descripción</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Detalles del producto..."
                            className="resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Pricing */}
              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-zinc-200">
                    <DollarSign className="h-5 w-5 text-green-500" /> Precios y
                    Ofertas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Precio Normal *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-zinc-500">
                              $
                            </span>
                            <Input
                              type="number"
                              className="pl-7"
                              placeholder="0.00"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator className="bg-zinc-800" />

                  <FormField
                    control={form.control}
                    name="hasOffer"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border border-zinc-800 p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Oferta</FormLabel>
                          <FormDescription>
                            Activar precio promocional por tiempo limitado
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {form.watch("hasOffer") && (
                    <div className="grid gap-4 sm:grid-cols-2 p-4 bg-zinc-900/30 rounded-lg border border-zinc-800 animate-in fade-in slide-in-from-top-2">
                      <FormField
                        control={form.control}
                        name="offerPrice"
                        render={({ field }) => (
                          <FormItem className="sm:col-span-2">
                            <FormLabel>Precio Oferta *</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-3 top-2.5 text-zinc-500">
                                  $
                                </span>
                                <Input
                                  type="number"
                                  className="pl-7"
                                  placeholder="0.00"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="offerFrom"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Desde *</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground",
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP", { locale: es })
                                    ) : (
                                      <span>Seleccionar fecha</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0"
                                align="start"
                              >
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="offerTo"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Hasta *</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground",
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP", { locale: es })
                                    ) : (
                                      <span>Seleccionar fecha</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0"
                                align="start"
                              >
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Visibility */}
              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-zinc-200">
                    <Eye className="h-5 w-5 text-purple-500" /> Visibilidad
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="available"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border border-zinc-800 p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Visible</FormLabel>
                          <FormDescription>
                            Mostrar en la tienda
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isFeatured"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border border-zinc-800 p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Destacado</FormLabel>
                          <FormDescription>
                            Aparecer en sección principal
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>

            {/* RIGHT COLUMN: Image & Actions */}
            <div className="space-y-6">
              {/* Image Upload */}
              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-zinc-200">
                    <ImageIcon className="h-5 w-5 text-orange-500" /> Imagen
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative aspect-square w-full rounded-md border-2 border-dashed border-zinc-800 bg-zinc-900/50 mb-4 flex items-center justify-center overflow-hidden">
                    {urlImage ? (
                      <>
                        <img
                          src={urlImage}
                          alt="Preview"
                          className="h-full w-full object-contain p-2"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 h-6 w-6"
                          onClick={() => setUrlImage(null)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-zinc-500">
                        <Package className="h-10 w-10 mb-2 opacity-50" />
                        <span className="text-sm">Sin imagen</span>
                      </div>
                    )}
                  </div>
                  <ImageUpload setUrlImage={setUrlImage} />
                  <p className="text-xs text-zinc-500 mt-2 text-center">
                    Recomendado: 500x500px (JPG/PNG).
                  </p>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="grid gap-3">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={isCreating}
                >
                  {isCreating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Crear Producto
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={() => navigate("/productos")}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Form>

      {/* Create Category Modal */}
      <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        <DialogContent className="sm:max-w-[425px] bg-zinc-950 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">Nueva Categoría</DialogTitle>
            <CardDescription>
              Agregar una nueva categoría al sistema
            </CardDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="categoryName" className="text-white">
                  Nombre
                </Label>
                <Input
                  id="categoryName"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="bg-zinc-900 border-zinc-700 text-white"
                  placeholder="Ej: Bebidas"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCategoryModalOpen(false)}
              disabled={isCreatingCategory}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateCategory}
              disabled={isCreatingCategory}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              {isCreatingCategory && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
