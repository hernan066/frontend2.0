import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search, User, Loader2, Plus } from "lucide-react";
import { useGetBusinessEntitiesQuery } from "@/api/businessEntityApi";

const ClientSelectorModal = ({ isOpen, onClose, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: entitiesData, isLoading } = useGetBusinessEntitiesQuery({
    isClient: true,
  }); // Prefer fetching only clients

  const clients = entitiesData?.entities || []; // Fix: API returns { entities: [...] }

  const filteredClients = clients.filter((client) => {
    const term = searchTerm.toLowerCase();
    const nameMatch = client.legalName?.toLowerCase().includes(term);
    const aliasMatch = client.alias?.toLowerCase().includes(term);
    const taxMatch = client.taxId?.includes(term);
    return nameMatch || aliasMatch || taxMatch;
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-[#0a0a0a] border-zinc-900 text-white sm:rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="text-[#dca100] w-6 h-6" />
              <span>Seleccionar Cliente</span>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar por nombre, apellido o DNI..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-[#dca100] focus:ring-1 focus:ring-[#dca100]/50 transition-all placeholder:text-zinc-600"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
          <button className="bg-[#dca100] hover:bg-[#b08000] text-black font-bold p-2.5 rounded-lg transition-colors">
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-2 h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center h-full gap-2">
              <Loader2 className="w-8 h-8 text-[#dca100] animate-spin" />
              <span className="text-zinc-500 text-sm">
                Cargando clientes...
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Opción Consumidor Final */}
              <button
                onClick={() => {
                  onSelect(null); // null represents "Consumidor Final"
                  onClose();
                }}
                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-zinc-900 border border-dashed border-zinc-800 hover:border-[#dca100] transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center">
                    <User className="w-5 h-5 text-zinc-500 group-hover:text-[#dca100]" />
                  </div>
                  <div>
                    <p className="font-medium text-zinc-300 group-hover:text-white">
                      Consumidor Final
                    </p>
                    <p className="text-xs text-zinc-600">Venta anónima</p>
                  </div>
                </div>
              </button>

              {filteredClients.map((client) => (
                <button
                  key={client._id}
                  onClick={() => {
                    onSelect(client);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-[#dca100]">
                      {(
                        client.legalName?.[0] ||
                        client.alias?.[0] ||
                        "?"
                      ).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-zinc-200 group-hover:text-white">
                        {client.alias || client.legalName}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {client.taxId || "Sin Identif."}{" "}
                        {client.contactEmail && `• ${client.contactEmail}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-zinc-500 font-mono bg-zinc-950 px-2 py-1 rounded">
                    {client.entityType === "person" ? "Particular" : "Empresa"}
                  </div>
                </button>
              ))}

              {filteredClients.length === 0 && (
                <div className="text-center py-10 text-zinc-500">
                  No se encontraron clientes que coincidan con "{searchTerm}"
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClientSelectorModal;
