import { Loader2 } from "lucide-react";

export const DRLoading = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100vh] w-full gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-zinc-500 font-medium animate-pulse">Cargando...</p>
    </div>
  );
};
