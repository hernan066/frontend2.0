export const ORDER_STATUS = {
  DRAFT: {
    label: "Borrador",
    color: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
    variant: "outline",
    actions: {
      submit: true, // → SUBMITTED
      approve: false,
      cancel: true, // → CANCELLED
      convert: false,
    },
  },

  SUBMITTED: {
    label: "Enviada",
    color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    variant: "default",
    actions: {
      submit: false,
      approve: true, // → APPROVED
      cancel: true, // → CANCELLED
      convert: false,
    },
  },

  APPROVED: {
    label: "Aprobada",
    color: "bg-green-500/10 text-green-500 border-green-500/20",
    variant: "default",
    actions: {
      submit: false,
      approve: false,
      cancel: false,
      convert: true, // → BUY
      close: false,
    },
  },
  EXECUTED: {
    label: "Ejecutada",
    color: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
    variant: "secondary",
    actions: {},
  },

  CANCELLED: {
    label: "Cancelada",
    color: "bg-red-500/10 text-red-500 border-red-500/20",
    variant: "destructive",
    actions: {},
  },

  CLOSED: {
    label: "Cerrada",
    color: "bg-zinc-800 text-zinc-400 border-zinc-700",
    variant: "secondary",
    actions: {},
  },
};

export const BUY_STATUS = {
  PAID: {
    label: "Pagado",
    color: "bg-green-500/10 text-green-500 border-green-500/20",
    variant: "default",
  },
  PARTIAL: {
    label: "Parcial",
    color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    variant: "secondary",
  },
  PENDING: {
    label: "Pendiente",
    color: "bg-red-500/10 text-red-500 border-red-500/20",
    variant: "destructive",
  },
};

export const ADJUSTMENT_STATUS = {
  SHORTAGE: {
    label: "Faltante",
    color: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  DAMAGE: {
    label: "Daño",
    color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  },
  PRICE: {
    label: "Dif. Precio",
    color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  BONUS: {
    label: "Bonificación",
    color: "bg-green-500/10 text-green-500 border-green-500/20",
  },
  RETURN: {
    label: "Devolución",
    color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  },
  PRICE_DIFFERENCE: {
    label: "Dif. Precio",
    color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  QUANTITY_DIFFERENCE: {
    label: "Dif. Cantidad",
    color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  },
};
