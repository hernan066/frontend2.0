import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StockList from "./components/StockList";
import StockMovementsTab from "./components/StockMovementsTab";

export default function Stock() {
  const [activeTab, setActiveTab] = useState("actual");

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Gestión de Stock
        </h1>
        <p className="text-zinc-400">
          Consulta el inventario actual y el historial de movimientos.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="bg-zinc-900 border-zinc-800">
          <TabsTrigger
            value="actual"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
          >
            Stock Actual
          </TabsTrigger>
          <TabsTrigger
            value="movements"
            className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white text-zinc-400"
          >
            Movimientos
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value="actual"
          className="space-y-4 focus-visible:outline-none"
        >
          <StockList />
        </TabsContent>
        <TabsContent
          value="movements"
          className="space-y-4 focus-visible:outline-none"
        >
          <StockMovementsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
