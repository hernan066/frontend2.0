import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Swal from "sweetalert2";
import {
  Loader2,
  Plus,
  Trash2,
  Info,
  Save,
  ArrowRight,
  HelpCircle,
  Search,
  CheckCircle,
  XCircle,
} from "lucide-react";

// API
import { useGetProductsQuery } from "@/api/productApi";
import {
  useCreateBomMutation,
  useUpdateBomMutation,
  useGetBomByIdQuery,
} from "@/api/bomApi";

// Utils
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const formSchema = z.object({
  code: z.string().optional(),
  name: z.string().min(1, "El nombre es obligatorio"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  inputs: z
    .array(
      z.object({
        productId: z.string().min(1, "Requerido"),
        quantity: z.number().min(0.0001, "Mayor a 0"),
      }),
    )
    .min(1, "Al menos un insumo"),
  outputs: z
    .array(
      z.object({
        productId: z.string().min(1, "Requerido"),
        expectedQuantity: z.number().optional(),
        costPercent: z.number().optional(),
      }),
    )
    .min(1, "Al menos un producto de salida"),
});

const NewRecipe = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  // Toggles
  const [advancedMode, setAdvancedMode] = useState(false);
  const [useEstimatedQuantities, setUseEstimatedQuantities] = useState(false);

  // API
  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery({ includeCost: true });
  const products = productsData?.products || [];

  const { data: existingRecipe, isLoading: isLoadingRecipe } =
    useGetBomByIdQuery(id, { skip: !isEditing });

  const [createBom, { isLoading: isCreating }] = useCreateBomMutation();
  const [updateBom, { isLoading: isUpdating }] = useUpdateBomMutation();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "",
      name: "",
      description: "",
      isActive: true,
      inputs: [{ productId: "", quantity: 1 }],
      outputs: [{ productId: "", expectedQuantity: 1, costPercent: 0 }],
    },
  });

  const {
    fields: inputFields,
    append: appendInput,
    remove: removeInput,
  } = useFieldArray({
    control: form.control,
    name: "inputs",
  });

  const {
    fields: outputFields,
    append: appendOutput,
    remove: removeOutput,
  } = useFieldArray({
    control: form.control,
    name: "outputs",
  });

  // Load existing data
  useEffect(() => {
    if (existingRecipe) {
      form.reset({
        code: existingRecipe.code || "",
        name: existingRecipe.name || "",
        description: existingRecipe.notes || "",
        isActive: existingRecipe.isActive,
        inputs: existingRecipe.inputs.map((i) => ({
          productId: i.product?._id || i.product,
          quantity: i.quantity,
        })),
        outputs:
          existingRecipe.outputs?.map((o) => ({
            productId: o.product?._id || o.product,
            expectedQuantity: o.expectedQuantity || 1,
            costPercent: o.costPercent || 0,
          })) || [],
      });

      // Legacy fallback if no outputs array (old schema)
      if (
        (existingRecipe.outputs?.length === 0 || !existingRecipe.outputs) &&
        existingRecipe.product
      ) {
        form.setValue("outputs", [
          {
            productId: existingRecipe.product?._id || existingRecipe.product,
            expectedQuantity: existingRecipe.yieldQuantity || 1,
            costPercent: 100,
          },
        ]);
      }

      // Set Toggles based on data
      const hasQuantities =
        existingRecipe.outputs?.some(
          (o) =>
            o.expectedQuantity !== null && o.expectedQuantity !== undefined,
        ) ?? existingRecipe.yieldQuantity != null;

      if (hasQuantities) setUseEstimatedQuantities(true);

      const hasPercent = existingRecipe.outputs?.some((o) => o.costPercent > 0);
      if (hasPercent) setAdvancedMode(true);
    }
  }, [existingRecipe, form]);

  const watchedInputs = form.watch("inputs");
  const watchedOutputs = form.watch("outputs");

  // Calculations
  const calculations = useMemo(() => {
    const totalInputCost = watchedInputs.reduce((acc, item) => {
      if (!item.productId || !item.quantity) return acc;
      const p = products.find((prod) => prod._id === item.productId);
      const cost = p ? p.cost || p.price || 0 : 0;
      return acc + cost * item.quantity;
    }, 0);

    let estimatedOutputValue = 0;
    if (useEstimatedQuantities) {
      estimatedOutputValue = watchedOutputs.reduce((acc, item) => {
        if (!item.productId) return acc;
        const p = products.find((prod) => prod._id === item.productId);
        const val = p ? p.price || p.cost || 0 : 0;
        return acc + val * (item.expectedQuantity || 0);
      }, 0);
    }

    const margin = estimatedOutputValue - totalInputCost;
    const marginPercent =
      totalInputCost > 0 ? (margin / totalInputCost) * 100 : 0;

    return { totalInputCost, estimatedOutputValue, margin, marginPercent };
  }, [watchedInputs, watchedOutputs, useEstimatedQuantities, products]);

  const onSubmit = async (values) => {
    const inputsPayload = values.inputs.map((i) => ({
      product: i.productId,
      quantity: i.quantity,
    }));

    const outputsPayload = values.outputs.map((o) => ({
      product: o.productId,
      expectedQuantity: useEstimatedQuantities ? o.expectedQuantity : null,
      costPercent: advancedMode ? o.costPercent : null,
    }));

    if (outputsPayload.length === 0) {
      Swal.fire("Error", "Debe haber al menos un producto de salida", "error");
      return;
    }

    // Percent Validation
    if (advancedMode) {
      const totalPercent = values.outputs.reduce(
        (acc, curr) => acc + (Number(curr.costPercent) || 0),
        0,
      );
      if (Math.abs(totalPercent - 100) > 0.1) {
        const result = await Swal.fire({
          title: "Advertencia de Costos",
          text: `Los porcentajes suman ${totalPercent}%. ¿Guardar de todos modos?`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Guardar",
          cancelButtonText: "Corregir",
        });
        if (!result.isConfirmed) return;
      }
    }

    const payload = {
      name: values.name,
      // Main product is the first output for legacy compatibility if needed,
      // but backend seems to rely on 'product' field for search in some places?
      // Ideally backend should look at 'outputs'.
      // We set 'product' to the first output product ID just in case.
      product: outputsPayload[0].product,
      inputs: inputsPayload,
      outputs: outputsPayload,
      notes: values.description,
      isActive: values.isActive,
      yieldQuantity: useEstimatedQuantities
        ? outputsPayload[0].expectedQuantity
        : null,
    };

    try {
      if (isEditing) {
        await updateBom({ id, ...payload }).unwrap();
      } else {
        await createBom(payload).unwrap();
      }
      Swal.fire("Éxito", "Receta guardada", "success");
      navigate("/manufactura/recetas");
    } catch (error) {
      Swal.fire("Error", error?.data?.message || "Error al guardar", "error");
    }
  };

  // Product Selector Component (Reusable)
  const ProductSelector = ({ value, onChange, placeholder, options }) => {
    const [open, setOpen] = useState(false);
    const selected = options.find((p) => p._id === value);
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={cn(
              "w-full justify-between font-normal",
              !value && "text-muted-foreground",
            )}
          >
            {selected ? selected.name : placeholder}
            <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar..." />
            <CommandList>
              <CommandEmpty>No encontrado.</CommandEmpty>
              <CommandGroup>
                <ScrollArea className="h-[200px]">
                  {options.map((product) => (
                    <CommandItem
                      key={product._id}
                      value={product.name}
                      onSelect={() => {
                        onChange(product._id);
                        setOpen(false);
                      }}
                    >
                      <div className="flex flex-col">
                        <span>{product.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {product.code}
                        </span>
                      </div>
                      <CheckCircle
                        className={cn(
                          "ml-auto h-4 w-4",
                          value === product._id ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </CommandItem>
                  ))}
                </ScrollArea>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  };

  if (isLoadingRecipe || (isEditing && !existingRecipe) || isLoadingProducts) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-6 p-4 md:p-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {isEditing ? "Editar Receta" : "Nueva Receta"}
            </h1>
            <p className="text-muted-foreground">
              Definición de procesos productivos (BOM)
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/manufactura/recetas")}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isCreating || isUpdating}>
              {isCreating || isUpdating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Guardar Receta
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* General Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Información General</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {isEditing && (
                    <FormField
                      control={form.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Código</FormLabel>
                          <FormControl>
                            <Input {...field} disabled />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  )}
                  <div
                    className={isEditing ? "md:col-span-2" : "md:col-span-3"}
                  >
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de la Receta</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Ej: Pizza Muzzarella Grande"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción / Notas</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Instrucciones breves o detalles..."
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Estado de la Receta
                        </FormLabel>
                        <FormDescription>
                          {field.value
                            ? "La receta está activa y visible para producción"
                            : "Receta archivada/inactiva"}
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

            {/* Inputs */}
            <Card className="border-l-4 border-l-red-500">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base text-red-600">
                  Insumos Requeridos
                </CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => appendInput({ productId: "", quantity: 1 })}
                >
                  <Plus className="mr-2 h-3 w-3" /> Agregar Insumo
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50%]">
                        Producto (Origen)
                      </TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead className="text-right">Costo Est.</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inputFields.map((field, index) => {
                      const p = products.find(
                        (prod) => prod._id === watchedInputs[index]?.productId,
                      );
                      const totalLineCost =
                        (p?.cost || p?.price || 0) *
                        (watchedInputs[index]?.quantity || 0);
                      return (
                        <TableRow key={field.id}>
                          <TableCell>
                            <ProductSelector
                              options={products}
                              value={watchedInputs[index]?.productId}
                              onChange={(val) =>
                                form.setValue(`inputs.${index}.productId`, val)
                              }
                              placeholder="Seleccionar Insumo"
                            />
                            {form.formState.errors.inputs?.[index]
                              ?.productId && (
                              <p className="text-xs text-red-500 mt-1">
                                Requerido
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                {...form.register(`inputs.${index}.quantity`, {
                                  valueAsNumber: true,
                                })}
                                min="0"
                                step="0.01"
                                className="w-24"
                              />
                              <span className="text-xs text-muted-foreground">
                                {p?.unit || "u"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground font-mono">
                            {formatPrice(totalLineCost)}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeInput(index)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Outputs */}
            <Card className="border-l-4 border-l-green-600">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base text-green-600">
                  Productos Resultantes
                </CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    appendOutput({
                      productId: "",
                      expectedQuantity: 1,
                      costPercent: 0,
                    })
                  }
                >
                  <Plus className="mr-2 h-3 w-3" /> Agregar Producto
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/30 p-3 rounded-md flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={useEstimatedQuantities}
                      onCheckedChange={setUseEstimatedQuantities}
                      id="est-qty"
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="est-qty">Usar cantidades estimadas</Label>
                      <p className="text-xs text-muted-foreground">
                        Define el rendimiento esperado para cálculos.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={advancedMode}
                      onCheckedChange={setAdvancedMode}
                      id="adv-mode"
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="adv-mode">
                        Opciones Avanzadas (% Costo)
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Asignación manual de % de costo.
                      </p>
                    </div>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50%]">
                        Producto (Destino)
                      </TableHead>
                      {useEstimatedQuantities && (
                        <TableHead>Cant. Est.</TableHead>
                      )}
                      {advancedMode && <TableHead>% Costo</TableHead>}
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {outputFields.map((field, index) => {
                      const p = products.find(
                        (prod) => prod._id === watchedOutputs[index]?.productId,
                      );
                      return (
                        <TableRow key={field.id}>
                          <TableCell>
                            <ProductSelector
                              options={products}
                              value={watchedOutputs[index]?.productId}
                              onChange={(val) =>
                                form.setValue(`outputs.${index}.productId`, val)
                              }
                              placeholder="Producto Resultante"
                            />
                            {form.formState.errors.outputs?.[index]
                              ?.productId && (
                              <p className="text-xs text-red-500 mt-1">
                                Requerido
                              </p>
                            )}
                          </TableCell>
                          {useEstimatedQuantities && (
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  {...form.register(
                                    `outputs.${index}.expectedQuantity`,
                                    { valueAsNumber: true },
                                  )}
                                  min="0"
                                  step="0.01"
                                  className="w-24 border-blue-200"
                                />
                                <span className="text-xs text-muted-foreground">
                                  {p?.unit || "u"}
                                </span>
                              </div>
                            </TableCell>
                          )}
                          {advancedMode && (
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  {...form.register(
                                    `outputs.${index}.costPercent`,
                                    { valueAsNumber: true },
                                  )}
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  className="w-20 border-orange-200"
                                />
                                <span className="text-sm">%</span>
                              </div>
                            </TableCell>
                          )}
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeOutput(index)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Summary */}
          <div className="space-y-6">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle className="text-base">Resumen de Costos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {useEstimatedQuantities ? (
                  <>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">
                        Costo Insumos
                      </span>
                      <span className="font-bold">
                        {formatPrice(calculations.totalInputCost)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">
                        Valor Venta Est.
                      </span>
                      <span className="font-bold text-green-600">
                        {formatPrice(calculations.estimatedOutputValue)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Margen Est.</span>
                      <div
                        className={`text-right ${calculations.margin >= 0 ? "text-green-600" : "text-red-500"}`}
                      >
                        <div className="font-bold text-lg">
                          {formatPrice(calculations.margin)}
                        </div>
                        <div className="text-xs">
                          {calculations.marginPercent.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-muted-foreground text-sm">
                    <Info className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>
                      Activa "Usar cantidades estimadas" para ver la simulación
                      de costos y márgenes.
                    </p>
                  </div>
                )}

                <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded text-xs text-blue-700 dark:text-blue-300 mt-4">
                  <h4 className="font-bold mb-1 flex items-center gap-1">
                    <Info className="h-3 w-3" /> Nota Costos
                  </h4>
                  <p>
                    Los costos mostrados son estimados basados en el costo
                    actual de reposición. El costo real se calculará al momento
                    de producir.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default NewRecipe;
