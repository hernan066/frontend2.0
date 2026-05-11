import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Settings2,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Info as InfoIcon,
  XCircle,
  Calculator,
  DollarSign,
} from "lucide-react";

// API
import { useGetActiveBomsQuery } from "@/api/bomApi";
import { useGetProductsQuery } from "@/api/productApi";

// Utils
import { formatPrice } from "@/utils/formaPrice";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const ProductionSimulation = () => {
  const navigate = useNavigate();
  const [selectedRecipeId, setSelectedRecipeId] = useState("");
  const [quantityToProduce, setQuantityToProduce] = useState(1);
  const [overriddenOutputs, setOverriddenOutputs] = useState({});

  // Reset overrides when recipe changes
  useEffect(() => {
    setOverriddenOutputs({});
  }, [selectedRecipeId]);

  // API Hooks
  const { data: bomsData, isLoading: isLoadingBoms } = useGetActiveBomsQuery();
  const { data: productsData, isLoading: isLoadingProducts } =
    useGetProductsQuery();

  const activeRecipes = bomsData?.data || bomsData || []; // Adjust based on actual API response shape
  const products = productsData?.products || [];

  const simulation = useMemo(() => {
    if (!selectedRecipeId || !products.length) return null;

    const recipe = activeRecipes.find((r) => r._id === selectedRecipeId);
    if (!recipe) return null;

    const multiplier = Math.max(0, quantityToProduce); // Prevent negative

    // --- 1. Process Inputs ---
    let totalInputCost = 0;
    const inputs = recipe.inputs.map((input) => {
      const product = products.find(
        (p) => p._id === input.product?._id || p._id === input.product,
      );
      const requiredQuantity = input.quantity * multiplier;
      // FIX: Use 'stockAvailable' from product model (fallback to 'stock' if backend projection changed)
      const availableStock = product?.stockAvailable ?? product?.stock ?? 0;

      const shortage = Math.max(0, requiredQuantity - availableStock);
      const unitCost =
        product?.cost || product?.averageCost || product?.price || 0;
      const totalCost = requiredQuantity * unitCost;

      totalInputCost += totalCost;

      let status;
      if (availableStock === 0) {
        status = "out_of_stock";
      } else if (shortage > 0) {
        status = "insufficient";
      } else {
        status = "available";
      }

      return {
        productId: product?._id,
        productName: product?.name || "Desconocido",
        requiredQuantity,
        availableStock,
        shortage,
        unit: product?.unit || "u",
        unitCost,
        totalCost,
        status,
        code: product?.code,
      };
    });

    // --- 2. Process Outputs & Financials ---
    let totalPotentialSales = 0;
    const outputs = (recipe.outputs || []).map((output) => {
      const product = products.find(
        (p) => p._id === output.product?._id || p._id === output.product,
      );

      const productId = product?._id;
      let expectedQuantity = 0;

      if (overriddenOutputs[productId] !== undefined) {
        expectedQuantity = parseFloat(overriddenOutputs[productId]) || 0;
      } else {
        expectedQuantity = (output.expectedQuantity || 0) * multiplier;
      }

      const sellingPrice = product?.price || 0;
      const potentialSales = expectedQuantity * sellingPrice;

      const costPercent = output.costPercent || 0;
      const allocatedCost = totalInputCost * (costPercent / 100);
      const estimatedUnitCost =
        expectedQuantity > 0 ? allocatedCost / expectedQuantity : 0;

      totalPotentialSales += potentialSales;

      return {
        productId: product?._id,
        productName: product?.name || "Desconocido",
        code: product?.code,
        expectedQuantity,
        baseExpected: (output.expectedQuantity || 0) * multiplier,
        unit: product?.unit || "u",
        sellingPrice,
        potentialSales,
        costPercent,
        allocatedCost,
        estimatedUnitCost,
      };
    });

    // --- 3. KPIs ---
    // Inputs Analysis
    const totalInputsCount = inputs.length;
    const inputsWithShortage = inputs.filter(
      (i) => i.status !== "available",
    ).length;

    // Viability
    const canProduce = inputsWithShortage === 0;

    // Financials
    const estimatedGrossMargin = totalPotentialSales - totalInputCost;
    const estimatedGrossMarginPercent =
      totalPotentialSales > 0
        ? (estimatedGrossMargin / totalPotentialSales) * 100
        : 0;

    // --- 4. Alerts ---
    const alerts = [];
    if (inputs.some((i) => i.status === "out_of_stock")) {
      alerts.push({
        type: "destructive",
        title: "Sin Stock Crítico",
        message:
          "Hay insumos sin stock disponible (0). No se puede iniciar producción.",
      });
    } else if (inputs.some((i) => i.status === "insufficient")) {
      alerts.push({
        type: "warning",
        title: "Stock Insuficiente",
        message:
          "No hay suficiente stock para cubrir la cantidad solicitada total.",
      });
    } else {
      alerts.push({
        type: "success",
        title: "Todo Listo",
        message: "Todos los insumos están disponibles para esta producción.",
      });
    }

    return {
      recipe,
      inputs,
      outputs,
      totalInputsCount,
      inputsWithShortage,
      canProduce,
      alerts,
      financials: {
        totalInputCost,
        totalPotentialSales,
        estimatedGrossMargin,
        estimatedGrossMarginPercent,
      },
    };
  }, [
    selectedRecipeId,
    quantityToProduce,
    activeRecipes,
    products,
    overriddenOutputs,
  ]);

  const handleOutputChange = (productId, value) => {
    setOverriddenOutputs((prev) => ({
      ...prev,
      [productId]: value,
    }));
  };

  const handleCreateOrder = () => {
    navigate(
      `/manufactura/nueva-production?recipeId=${selectedRecipeId}&quantity=${quantityToProduce}`,
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "available":
        return <Badge className="bg-green-500 hover:bg-green-600">OK</Badge>;
      case "insufficient":
        return (
          <Badge
            variant="warning"
            className="bg-yellow-500 hover:bg-yellow-600 text-white"
          >
            Falta
          </Badge>
        );
      case "out_of_stock":
        return <Badge variant="destructive">Sin Stock</Badge>;
      default:
        return null;
    }
  };

  if (isLoadingBoms || isLoadingProducts) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Simulación de Producción
          </h1>
          <p className="text-muted-foreground">
            Proyección de costos, insumos y rentabilidad
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate("/manufactura/ordenes")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Volver
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Col: Config & Financials */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings2 className="h-5 w-5" /> Configuración
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recipe">Receta / Proceso</Label>
                <Select
                  value={selectedRecipeId}
                  onValueChange={setSelectedRecipeId}
                >
                  <SelectTrigger id="recipe">
                    <SelectValue placeholder="Seleccionar Receta" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeRecipes.map((r) => (
                      <SelectItem key={r._id} value={r._id}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="qty">Cantidad de Ejecuciones (Batch)</Label>
                <Input
                  id="qty"
                  type="number"
                  min="1"
                  value={quantityToProduce}
                  onChange={(e) => setQuantityToProduce(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Multiplicador de la receta base (
                  {simulation?.recipe?.yieldQuantity}{" "}
                  {simulation?.recipe?.product?.unit || "u"})
                </p>
              </div>
            </CardContent>
          </Card>

          {simulation && (
            <Card>
              <CardHeader>
                <CardTitle
                  className={cn(
                    "flex items-center gap-2",
                    simulation.financials.estimatedGrossMargin >= 0
                      ? "text-green-600"
                      : "text-red-600",
                  )}
                >
                  <Calculator className="h-5 w-5" /> KPI Financieros
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Venta Potencial</span>
                  <span className="font-bold">
                    {formatPrice(simulation.financials.totalPotentialSales)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Costo Insumos</span>
                  <span className="font-bold text-red-500">
                    -{formatPrice(simulation.financials.totalInputCost)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="font-medium">Margen Est.</span>
                  <div className="text-right">
                    <span
                      className={cn(
                        "block text-lg font-bold",
                        simulation.financials.estimatedGrossMargin >= 0
                          ? "text-green-600"
                          : "text-red-600",
                      )}
                    >
                      {formatPrice(simulation.financials.estimatedGrossMargin)}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        simulation.financials.estimatedGrossMargin >= 0
                          ? "text-green-600"
                          : "text-red-600",
                      )}
                    >
                      {simulation.financials.estimatedGrossMarginPercent.toFixed(
                        1,
                      )}
                      %
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Col: Details */}
        <div className="lg:col-span-8 space-y-6">
          {!simulation ? (
            <Card className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-6 text-muted-foreground border-dashed">
              <div className="bg-muted p-4 rounded-full mb-4">
                <Calculator className="h-8 w-8 opacity-50" />
              </div>
              <h3 className="text-lg font-semibold">Esperando Configuración</h3>
              <p className="max-w-xs">
                Seleccione una receta y cantidad para ver la simulación de
                costos y stock.
              </p>
            </Card>
          ) : (
            <>
              {/* Alerts Block */}
              {simulation.alerts.map((alert, idx) => (
                <Alert
                  key={idx}
                  variant={
                    alert.type === "destructive" ? "destructive" : "default"
                  }
                  className={cn(
                    alert.type === "success" &&
                      "border-green-500 text-green-700 bg-green-50 dark:bg-green-950/20",
                    alert.type === "warning" &&
                      "border-yellow-500 text-yellow-700 bg-yellow-50 dark:bg-yellow-950/20",
                  )}
                >
                  {alert.type === "destructive" ? (
                    <XCircle className="h-4 w-4" />
                  ) : alert.type === "warning" ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <AlertTitle>{alert.title}</AlertTitle>
                  <AlertDescription>{alert.message}</AlertDescription>
                </Alert>
              ))}

              {/* Outputs Table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-green-600 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" /> Productos Resultantes
                    (Salidas)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead className="text-right">Cant. Est.</TableHead>
                        <TableHead className="text-right">
                          Precio Venta
                        </TableHead>
                        <TableHead className="text-right">
                          Total Venta
                        </TableHead>
                        <TableHead className="text-right">% Costo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {simulation.outputs.map((out) => (
                        <TableRow key={out.productId}>
                          <TableCell>
                            <div className="font-medium">{out.productName}</div>
                            <div className="text-xs text-muted-foreground">
                              {out.code}
                            </div>
                          </TableCell>
                          <TableCell className="text-right w-[150px]">
                            <div className="flex items-center justify-end gap-2">
                              <Input
                                type="number"
                                className="h-8 w-24 text-right"
                                value={out.expectedQuantity}
                                onChange={(e) =>
                                  handleOutputChange(
                                    out.productId,
                                    e.target.value,
                                  )
                                }
                              />
                              <span className="text-xs text-muted-foreground">
                                {out.unit}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {formatPrice(out.sellingPrice)}
                          </TableCell>
                          <TableCell className="text-right font-medium text-green-600">
                            {formatPrice(out.potentialSales)}
                          </TableCell>
                          <TableCell className="text-right text-xs">
                            <div className="font-medium">
                              {out.costPercent}%
                            </div>
                            <div className="text-muted-foreground">
                              ({formatPrice(out.allocatedCost)})
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Inputs Table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-red-600 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" /> Insumos Requeridos
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Insumo</TableHead>
                        <TableHead className="text-right">Req.</TableHead>
                        <TableHead className="text-right">Disp.</TableHead>
                        <TableHead className="text-right">Falta</TableHead>
                        <TableHead className="text-right">Costo Est.</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {simulation.inputs.map((input) => (
                        <TableRow
                          key={input.productId}
                          className={
                            input.status !== "available"
                              ? "bg-red-50 dark:bg-red-950/10"
                              : ""
                          }
                        >
                          <TableCell>
                            <div className="font-medium">
                              {input.productName}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {input.code}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {input.requiredQuantity.toFixed(2)}{" "}
                            <span className="text-xs text-muted-foreground">
                              {input.unit}
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {input.availableStock.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-medium text-red-600">
                            {input.shortage > 0
                              ? input.shortage.toFixed(2)
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground">
                            {formatPrice(input.totalCost)}
                          </TableCell>
                          <TableCell className="text-center">
                            {getStatusBadge(input.status)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <div className="flex justify-end pt-4">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span tabIndex={0}>
                        {" "}
                        {/* Wrapper for disabled button tooltip trigger */}
                        <Button
                          size="lg"
                          onClick={handleCreateOrder}
                          disabled={!simulation.canProduce}
                        >
                          <CheckCircle2 className="mr-2 h-5 w-5" /> Proceder a
                          Producción
                        </Button>
                      </span>
                    </TooltipTrigger>
                    {!simulation.canProduce && (
                      <TooltipContent className="bg-destructive text-destructive-foreground">
                        <p>Resuelva las faltas de stock antes de continuar.</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductionSimulation;
