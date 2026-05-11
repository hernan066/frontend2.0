import React from "react";
import { useGetActiveSessionQuery } from "@/api/apiCashierSession";
import OpenSessionView from "./OpenSessionView";
import { Loader2 } from "lucide-react";

export const SessionManager = ({ children }) => {
  const {
    data: session,
    isLoading,
    isError,
    error,
  } = useGetActiveSessionQuery();

  if (isLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#dca100]" />
      </div>
    );
  }

  // Si hay error 404 suele ser que no encontrado, en tu API deberías revisar qué devuelve
  // Asumamos que si active devuelve null o 404 es que no hay sesión.
  // Debug: Ver qué llega
  console.log("Session Check:", { session, isError, error });

  // La API devuelve { ok: true, session: {...}, isOpen: true }
  // O estamos buscando session.isOpen, o session.session.status === 'OPEN'
  const hasActiveSession =
    session?.isOpen || session?.session?.status === "OPEN";

  if (!hasActiveSession) {
    // Si hubo un error que no sea 404, quizás mostrar un mensaje, pero por ahora mostramos el open
    if (isError && error?.status !== 404) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-red-500 mb-4">Error al verificar sesión</p>
          <pre className="text-xs bg-black p-2 rounded text-zinc-500">
            {JSON.stringify(error, null, 2)}
          </pre>
        </div>
      );
    }
    return <OpenSessionView />;
  }

  return <>{children}</>;
};
