import { format, parseISO } from "date-fns";

export const dateToLocalDate = (date) => {
  if (!date) return "-";
  try {
    const d = typeof date === "string" ? parseISO(date) : new Date(date);
    return format(d, "dd-MM-yyyy HH:mm");
  } catch (e) {
    return "-";
  }
};

export const dateToLocalDateMin = (date) => {
  if (!date) return "-";
  try {
    const d = typeof date === "string" ? parseISO(date) : new Date(date);
    return format(d, "dd-MM");
  } catch (e) {
    return "-";
  }
};

export const formatDateMonth = (date) => {
  if (!date) return "-";
  try {
    const d = typeof date === "string" ? parseISO(date) : new Date(date);
    return format(d, "d-M-yyyy");
  } catch (e) {
    return "-";
  }
};

export const formatDateMonthFull = (date) => {
  if (!date) return "-";
  try {
    const d = typeof date === "string" ? parseISO(date) : new Date(date);
    return format(d, "dd/MM/yyyy");
  } catch (e) {
    return "-";
  }
};

export const formatDateOnly = (date) => {
  if (!date) return "-";
  try {
    const d = typeof date === "string" ? parseISO(date) : new Date(date);
    return format(d, "dd/MM/yyyy");
  } catch (e) {
    return "-";
  }
};
