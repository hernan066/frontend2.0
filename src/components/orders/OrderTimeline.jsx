import React from "react";
import {
  FileText,
  Truck,
  Package,
  Boxes,
  MapPin,
  CheckCircle2,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DELIVERY_STEPS = [
  {
    id: "init",
    label: "Iniciada",
    icon: FileText,
    desc: "Recibida",
    check: (o) => true,
  },
  {
    id: "approved",
    label: "Aprobada",
    icon: ThumbsUp,
    desc: "Confirmada",
    check: (o) => o.status !== "OPEN",
  },
  {
    id: "assigned",
    label: "Asignada",
    icon: Truck,
    desc: "Transporte",
    check: (o) =>
      !!o.deliveryTruck ||
      (o.logisticStatus && o.logisticStatus !== "UNASSIGNED"),
  },
  {
    id: "prep",
    label: "Preparación",
    icon: Package,
    desc: "Armado",
    check: (o) =>
      ["PREPARING", "READY", "LOADED", "ON_ROUTE", "COMPLETED"].includes(
        o.status,
      ) || ["ON_ROUTE", "DELIVERED"].includes(o.logisticStatus),
  },
  {
    id: "load", // "Carga" typically implies Ready to Load or Loaded
    label: "Carga",
    icon: Boxes,
    desc: "Despacho",
    // If it's READY, it's waiting for loading. If LOADED, it's loaded.
    check: (o) =>
      ["READY", "LOADED", "ON_ROUTE", "COMPLETED"].includes(o.status) ||
      ["ON_ROUTE", "DELIVERED"].includes(o.logisticStatus),
  },
  {
    id: "route",
    label: "Reparto",
    icon: MapPin,
    desc: "En camino",
    check: (o) =>
      ["ON_ROUTE", "COMPLETED"].includes(o.status) ||
      o.logisticStatus === "ON_ROUTE" ||
      o.logisticStatus === "DELIVERED",
  },
  {
    id: "done",
    label: "Completada",
    icon: CheckCircle2,
    desc: "Finalizada",
    check: (o) => o.status === "COMPLETED" || o.logisticStatus === "DELIVERED",
  },
];

const LOCAL_STEPS = [
  {
    id: "init",
    label: "Iniciada",
    icon: FileText,
    desc: "Orden creada",
    check: (o) => true,
  },
  {
    id: "done",
    label: "Completada",
    icon: CheckCircle2,
    desc: "Entrega local",
    check: (o) => o.status === "COMPLETED",
  },
];

export const OrderTimeline = ({ order }) => {
  if (!order) return null;

  if (order.status === "CANCELLED") {
    return (
      <div className="w-full bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6 text-center animate-in fade-in duration-500">
        <h3 className="text-rose-500 font-black uppercase tracking-widest text-lg">
          Orden Cancelada
        </h3>
        <p className="text-zinc-500 text-xs mt-2">
          El ciclo de vida se detuvo.
        </p>
      </div>
    );
  }

  // Determine which steps to use
  // If orderType is DELIVERY, use complex flow.
  // If LOCAL, use simple flow.
  const steps = order.orderType === "LOCAL" ? LOCAL_STEPS : DELIVERY_STEPS;

  return (
    <div className="w-full bg-[#0a0a0a] border border-zinc-900 rounded-2xl p-4 md:p-8 relative overflow-hidden animate-in slide-in-from-top-4 duration-700">
      {/* Background Line for Desktop */}
      <div className="hidden md:block absolute top-[3.5rem] left-12 right-12 h-1 bg-zinc-900 rounded-full" />

      <div
        className={cn(
          "relative grid gap-4 md:gap-0",
          order.orderType === "LOCAL"
            ? "grid-cols-2"
            : "grid-cols-2 md:grid-cols-7",
        )}
      >
        {steps.map((step, idx) => {
          const isCompleted = step.check(order);

          // Current step logic: It is completed AND the next one is NOT completed (or it is the last one)
          // But for the timeline visualization, we often want to highlight "where we are at".
          // If step 3 is pending, step 2 is "Current/Active" usually.
          // However, here `isCurrent` visual style is applied to the active node.

          // Let's check:
          // If I am completed, and next is NOT completed -> I am the current stage.
          // If I am the last one and completed -> I am current.
          const isCurrent =
            isCompleted &&
            (idx === steps.length - 1 || !steps[idx + 1].check(order));

          const Icon = step.icon;

          return (
            <div
              key={step.id}
              className="relative flex flex-col items-center text-center z-10 group"
            >
              {/* Node */}
              <div
                className={cn(
                  "w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center border-2 transition-all duration-500 mb-3 bg-[#0a0a0a]",
                  isCurrent
                    ? "border-[#dba100] text-[#dba100] shadow-[0_0_20px_-5px_#dba100] scale-110"
                    : isCompleted
                      ? "border-emerald-500/50 text-emerald-500 bg-emerald-500/5"
                      : "border-zinc-800 text-zinc-700 grayscale",
                )}
              >
                {isCompleted && !isCurrent ? (
                  <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6" />
                ) : (
                  <Icon
                    className={cn(
                      "w-4 h-4 md:w-5 md:h-5",
                      isCurrent && "animate-pulse",
                    )}
                  />
                )}
              </div>

              {/* Label */}
              <div className="space-y-0.5 md:space-y-1">
                <h4
                  className={cn(
                    "text-[10px] md:text-xs font-black uppercase tracking-widest transition-colors duration-300",
                    isCurrent
                      ? "text-[#dba100]"
                      : isCompleted
                        ? "text-zinc-300"
                        : "text-zinc-700",
                  )}
                >
                  {step.label}
                </h4>
                <p className="text-[9px] text-zinc-600 font-medium hidden md:block max-w-[100px] mx-auto">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
