import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Swal from "sweetalert2";
import { format } from "date-fns";
import {
  Loader2,
  Plus,
  Trash2,
  Info,
  Calendar as CalendarIcon,
  Search,
  BookOpen,
  Save,
  PlayCircle,
  AlertTriangle,
} from "lucide-react";

// API
import { useGetProductsQuery } from "@/api/productApi";
import { useGetActiveBomsQuery } from "@/api/bomApi";
import {
  useCreateManufacturingOrderMutation,
  useExecuteManufacturingOrderMutation,
  useCloseManufacturingOrderMutation,
} from "@/api/manufacturingOrderApi";

// Utils
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const formSchema = z.object({
  code: z.string(),
  productionDate: z.date({
    required_error: "La fecha es requerida",
  }),
  selectedRecipeId: z.string().optional(),
  observations: z.string().optional(),
  inputs: z
    .array(
      z.object({
        productId: z.string().min(1, "Requerido"),
        quantity: z.number().min(0.0001, "Mayor a 0").nonnegative(),
      }),
    )
    .min(1, "Al menos un insumo"),
  outputs: z
    .array(
      z.object({
        productId: z.string().min(1, "Requerido"),
        quantity: z.number().min(0.0001, "Mayor a 0").nonnegative(),
        costPercent: z.number().optional(),
        // Keep IDs for existing items if needed (not strict schema requirement but good for logic)
      }),
    )
    .min(1, "Al menos un producto"),
});

const NewProduction = () => {
  const navigate = useNavigate();

  // API Queries
  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery({ includeCost: true, limit: 10000 });
  const { data: activeRecipes, isLoading: isLoadingRecipes } =
    useGetActiveBomsQuery();

  // Mutations
  const [createOrder, { isLoading: isCreating }] =
    useCreateManufacturingOrderMutation();
  const [executeOrder, { isLoading: isExecuting }] =
    useExecuteManufacturingOrderMutation();
  const [closeOrder, { isLoading: isClosing }] =
    useCloseManufacturingOrderMutation();

  const products = productsData?.products || [];
  const recipes = activeRecipes || [];

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "AUTOGENERADO",
      productionDate: new Date(),
      selectedRecipeId: "",
      observations: "",
      inputs: [{ productId: "", quantity: 0 }],
      outputs: [{ productId: "", quantity: 0 }],
    },
  });

  const {
    fields: inputFields,
    prepend: addInput,
    remove: removeInput,
    update: updateInput,
  } = useFieldArray({
    control: form.control,
    name: "inputs",
  });

  const {
    fields: outputFields,
    prepend: addOutput,
    remove: removeOutput,
    update: updateOutput,
  } = useFieldArray({
    control: form.control,
    name: "outputs",
  });

  const watchedInputs = form.watch("inputs");
  const watchedOutputs = form.watch("outputs");
  const watchedRecipeId = form.watch("selectedRecipeId");

  // Simulation Logic
  const simulation = useMemo(() => {
    const totalInsumos = watchedInputs.reduce((sum, item) => {
      if (!item.productId || !item.quantity) return sum;
      const p = products.find((prod) => prod._id === item.productId);
      const cost = p?.cost || p?.price || 0;
      return sum + cost * item.quantity;
    }, 0);

    const valorProduccion = watchedOutputs.reduce((sum, item) => {
      if (!item.productId || !item.quantity) return sum;
      const p = products.find((prod) => prod._id === item.productId);
      const price = p?.price || 0;
      return sum + price * item.quantity;
    }, 0);

    const totalQtyProduced = watchedOutputs.reduce(
      (sum, o) => sum + (o.quantity || 0),
      0,
    );
    const costoPorUnidad =
      totalQtyProduced > 0 ? totalInsumos / totalQtyProduced : 0;
    const margenEstimado = valorProduccion - totalInsumos;

    return {
      totalInsumos,
      valorProduccion,
      margenEstimado,
      costoPorUnidad,
    };
  }, [watchedInputs, watchedOutputs, products]);

  // Load Recipe Logic
  const handleLoadRecipe = () => {
    const recipe = recipes.find((r) => r._id === watchedRecipeId);
    if (!recipe) return;

    // Replace inputs
    form.setValue(
      "inputs",
      recipe.inputs.map((input) => ({
        productId: input.product._id || input.product,
        quantity: input.quantity || 1,
      })),
    );

    // Replace outputs
    form.setValue(
      "outputs",
      recipe.outputs.map((output) => ({
        productId: output.product?._id || output.product,
        quantity: output.expectedQuantity || output.quantity || 1,
        costPercent: output.costPercent || 0,
      })),
    );

    Swal.fire({
      icon: "success",
      title: "Receta Cargada",
      toast: true,
      position: "bottom-end",
      showConfirmButton: false,
      timer: 2000,
    });
  };

  const buildPayload = (values) => ({
    bomId: values.selectedRecipeId || undefined,
    productionDate: values.productionDate,
    notes: values.observations,
    status: "DRAFT",
    inputs: values.inputs.map((i) => ({
      product: i.productId,
      quantity: i.quantity,
    })),
    outputs: values.outputs.map((o) => ({
      product: o.productId,
      quantity: o.quantity,
      costPercent: o.costPercent,
    })),
    // Workaround: Send undefined bomId to enforce manual inputs if modified?
    // Following original logic: "We will send null bomId to ensure Form Data is respected"
    // But we are selecting it in the UI.
    // If strict adherence to original logic:
    // bomId: undefined
  });

  const onSubmit = async (values) => {
    // Usually handleSubmit passes here, but we have specific buttons
  };

  const handleCreateDraft = async () => {
    const isValid = await form.trigger();
    if (!isValid) return;

    const values = form.getValues();
    try {
      const payload = {
        ...buildPayload(values),
        bomId: undefined, // Force manual inputs as per original logic
      };
      await createOrder(payload).unwrap();
      Swal.fire("Borrador", "Orden guardada como borrador", "info");
      navigate("/manufactura");
    } catch (error) {
      Swal.fire("Error", error?.data?.message || "Error al guardar", "error");
    }
  };

  const handleExecute = async () => {
    const isValid = await form.trigger();
    if (!isValid) {
      Swal.fire("Error", "Complete los campos requeridos", "error");
      return;
    }

    const { inputs, outputs } = form.getValues();
    if (
      inputs.some((i) => i.quantity <= 0) ||
      outputs.some((o) => o.quantity <= 0)
    ) {
      Swal.fire("Error", "Las cantidades deben ser mayores a 0", "error");
      return;
    }

    Swal.fire({
      title: "¿EJECUTAR PRODUCCIÓN?",
      html: `
        <div style="text-align: left; font-size: 0.9rem;">
          <p>Esta acción:</p>
          <ul style="list-style-type: disc; margin-left: 20px;">
            <li>Descontará insumos del inventario.</li>
            <li>Ingresará los productos resultantes.</li>
            <li><b>Congelará</b> los costos vigentes.</li>
          </ul>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "SÍ, EJECUTAR AHORA",
      cancelButtonText: "CANCELAR",
      confirmButtonColor: "#16a34a", // Green-600
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const values = form.getValues();
          // 1. Create with stripped bomId
          const payload = {
            ...buildPayload(values),
            bomId: undefined,
          };

          const order = await createOrder(payload).unwrap();
          // 2. Execute
          await executeOrder(order._id).unwrap();
          // 3. Close
          await closeOrder(order._id).unwrap();

          Swal.fire("Éxito", "Producción finalizada correctamente", "success");
          navigate("/manufactura");
        } catch (error) {
          Swal.fire(
            "Error",
            error?.data?.message || "Error procesando orden",
            "error",
          );
        }
      }
    });
  };

  // Components for Selectors to keep main render clean
  const ProductSelector = ({ value, onChange, placeholder, options }) => {
    const [open, setOpen] = useState(false);
    const selected = options.find((p) => p._id === value);

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal"
          >
            {selected ? (
              selected.name
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar producto..." />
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
                          Stock: {product.stockAvailable}
                        </span>
                      </div>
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

  if (isLoadingProducts || isLoadingRecipes) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <div className="flex w-full flex-col gap-6 p-4 md:p-8">
        {/* Header */}
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Nueva Orden de Producción
            </h1>
            <p className="text-muted-foreground">
              Registro de transformación de materiales
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleCreateDraft}
              disabled={isCreating}
            >
              <Save className="mr-2 h-4 w-4" />
              Guardar Borrador
            </Button>
            <Button
              onClick={handleExecute}
              disabled={isCreating || isExecuting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isExecuting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="mr-2 h-4 w-4" />
              )}
              EJECUTAR AHORA
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* General Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BookOpen className="h-4 w-4" /> Información General
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Código Interno</FormLabel>
                      <FormControl>
                        <Input {...field} disabled />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="productionDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Fecha Programada</FormLabel>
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
                                format(field.value, "PPP")
                              ) : (
                                <span>Seleccionar fecha</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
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
                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="observations"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Observaciones</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Notas adicionales..."
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Recipe Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Cargar Plantilla / Receta
                </CardTitle>
              </CardHeader>
              <CardContent className="flex gap-4 items-end">
                <FormField
                  control={form.control}
                  name="selectedRecipeId"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Buscar Receta</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar receta..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {recipes.map((r) => (
                            <SelectItem key={r._id} value={r._id}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <Button onClick={handleLoadRecipe} disabled={!watchedRecipeId}>
                  Cargar Datos
                </Button>
              </CardContent>
            </Card>

            {/* Inputs Table */}
            <Card className="border-l-4 border-l-red-500">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base text-red-600">
                  Insumos (Consumo egreso)
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addInput({ productId: "", quantity: 1 })}
                >
                  <Plus className="mr-2 h-3 w-3" /> Añadir Linea
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50%]">Insumo</TableHead>
                      <TableHead className="text-center">Stock</TableHead>
                      <TableHead className="w-[15%]">Cantidad</TableHead>
                      <TableHead className="text-right">Costo Est.</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inputFields.map((field, index) => {
                      const selectedProduct = products.find(
                        (p) => p._id === watchedInputs[index]?.productId,
                      );
                      const cost =
                        selectedProduct?.cost || selectedProduct?.price || 0;
                      const totalCost =
                        cost * (watchedInputs[index]?.quantity || 0);

                      return (
                        <TableRow key={field.id}>
                          <TableCell>
                            <ProductSelector
                              options={products.filter(
                                (p) =>
                                  !p.category?.name
                                    ?.toLowerCase()
                                    .includes("terminado"),
                              )}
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
                          <TableCell className="text-center">
                            {selectedProduct ? (
                              <Badge
                                variant={
                                  watchedInputs[index]?.quantity >
                                  selectedProduct.stockAvailable
                                    ? "destructive"
                                    : "secondary"
                                }
                              >
                                {selectedProduct.stockAvailable}{" "}
                                {selectedProduct.unit || "u"}
                              </Badge>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              {...form.register(`inputs.${index}.quantity`, {
                                valueAsNumber: true,
                              })}
                            />
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatPrice(totalCost)}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeInput(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <div className="flex justify-end p-4 bg-muted/20 mt-2 rounded-md">
                  <span className="font-semibold text-sm">
                    Total Insumos: {formatPrice(simulation.totalInsumos)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Outputs Table */}
            <Card className="border-l-4 border-l-green-600">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base text-green-600">
                  Productos Resultantes (Ingreso)
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addOutput({ productId: "", quantity: 1 })}
                >
                  <Plus className="mr-2 h-3 w-3" /> Añadir Linea
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40%]">Producto Final</TableHead>
                      <TableHead className="w-[15%]">Cantidad</TableHead>
                      <TableHead className="text-right">Precio Venta</TableHead>
                      <TableHead className="text-right">
                        Costo Unit. Est.
                      </TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {outputFields.map((field, index) => {
                      const prod = products.find(
                        (p) => p._id === watchedOutputs[index]?.productId,
                      );
                      const price = prod?.price || 0;
                      const costPercent = watchedOutputs[index]?.costPercent;
                      const quantity = watchedOutputs[index]?.quantity || 0;

                      let unitCostEst = 0;
                      if (quantity > 0) {
                        if (costPercent && costPercent > 0) {
                          unitCostEst =
                            (simulation.totalInsumos * (costPercent / 100)) /
                            quantity;
                        } else {
                          const totalOutQty = watchedOutputs.reduce(
                            (sum, o) => sum + (o.quantity || 0),
                            0,
                          );
                          if (totalOutQty > 0)
                            unitCostEst = simulation.totalInsumos / totalOutQty;
                        }
                      }

                      const isLocked = !!costPercent;

                      return (
                        <TableRow key={field.id}>
                          <TableCell>
                            <ProductSelector
                              options={products}
                              value={watchedOutputs[index]?.productId}
                              onChange={(val) =>
                                form.setValue(`outputs.${index}.productId`, val)
                              }
                              placeholder="Producto Final"
                            />
                            {form.formState.errors.outputs?.[index]
                              ?.productId && (
                              <p className="text-xs text-red-500 mt-1">
                                Requerido
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              {...form.register(`outputs.${index}.quantity`, {
                                valueAsNumber: true,
                              })}
                            />
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {formatPrice(price)}
                          </TableCell>
                          <TableCell className="text-right font-bold text-blue-600">
                            {formatPrice(unitCostEst)}
                            {isLocked && (
                              <span className="text-xs text-muted-foreground block">
                                ({costPercent}%)
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        !isLocked && removeOutput(index)
                                      }
                                      className={cn(
                                        "text-red-500 hover:text-red-700",
                                        isLocked &&
                                          "opacity-50 cursor-not-allowed",
                                      )}
                                      disabled={isLocked}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </span>
                                </TooltipTrigger>
                                {isLocked && (
                                  <TooltipContent>
                                    No eliminar: costo porcentual asignado
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            </TooltipProvider>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <div className="flex justify-end p-4 bg-muted/20 mt-2 rounded-md">
                  <span className="font-semibold text-sm text-green-700">
                    Valor Estimado Prod:{" "}
                    {formatPrice(simulation.valorProduccion)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Simulation */}
          <div className="space-y-6">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="h-4 w-4 text-primary" /> Simulación de Costos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Costo Insumos</span>
                  <span className="font-bold">
                    {formatPrice(simulation.totalInsumos)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">
                    Valor Venta Est.
                  </span>
                  <span className="font-bold text-green-600">
                    {formatPrice(simulation.valorProduccion)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="font-medium">Margen Estimado</span>
                  <div
                    className={`text-right ${simulation.margenEstimado >= 0 ? "text-green-600" : "text-red-600"}`}
                  >
                    <div className="font-bold text-lg">
                      {formatPrice(simulation.margenEstimado)}
                    </div>
                    <div className="text-xs">
                      {simulation.valorProduccion > 0
                        ? (
                            (simulation.margenEstimado /
                              simulation.valorProduccion) *
                            100
                          ).toFixed(1)
                        : 0}
                      %
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Form>
  );
};

export default NewProduction;
