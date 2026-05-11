import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, MessageSquare, ChevronRight } from "lucide-react";
import { useGetChurnRiskAlertsQuery } from "@/api/analyticsApi";

export function AtRiskAccounts() {
  const { data: alerts, isLoading } = useGetChurnRiskAlertsQuery();

  if (isLoading)
    return (
      <div className="p-4 text-zinc-500 animate-pulse">Cargando alertas...</div>
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-red-500 font-bold">
          <AlertCircle className="h-4 w-4" />
          <span>AT RISK ACCOUNTS</span>
        </div>
        <Badge
          variant="destructive"
          className="bg-red-500/10 text-red-500 border-red-500/20 text-[10px]"
        >
          ACTION REQ.
        </Badge>
      </div>

      <div className="space-y-3">
        {alerts?.map((account) => (
          <Card
            key={account._id}
            className="bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-colors"
          >
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-zinc-100 text-sm">
                    {account.legalName}
                  </h4>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
                    {account.category || "Standard Segment"}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-red-500 font-bold text-sm">
                    {100 - (account.healthScore || 0)}%
                  </div>
                  <div className="text-[8px] text-zinc-600 uppercase font-bold">
                    Churn Prob.
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] h-8 flex-1 gap-2"
                >
                  CONTACT MGR
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-zinc-500"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {!alerts?.length && (
          <div className="text-center py-8">
            <p className="text-zinc-500 text-xs">
              No hay cuentas en riesgo crítico
            </p>
          </div>
        )}
      </div>

      <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 mt-8">
        <div className="flex items-center gap-2 text-amber-500 font-bold text-[10px] mb-2">
          <span>✨ CORE INSIGHTS</span>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed italic">
          "Las visitas en la zona norte han caído un 15% este mes. Se recomienda
          intensificar la comunicación con el segmento Mid-Market."
        </p>
        <Button
          variant="link"
          className="text-amber-500 p-0 text-[10px] mt-2 h-auto"
        >
          View Full Intelligence Report →
        </Button>
      </div>
    </div>
  );
}
