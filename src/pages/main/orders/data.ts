export const orderStatuses = [
  "pending",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export interface CustomerOrder {
  id: string;
  customer: string;
  channel: string;
  city: string;
  quantity: number;
  total: number;
  status: OrderStatus;
  date: string;
  items: string;
}

export type NewOrder = Omit<CustomerOrder, "id" | "date">;

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pendiente",
  preparing: "En preparación",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const orderStatusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  preparing: "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300",
  shipped: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
  delivered: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300",
  cancelled: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300",
};

export function getToday() {
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = Number(dateParts.find((part) => part.type === "year")?.value);
  const month = Number(dateParts.find((part) => part.type === "month")?.value);
  const day = Number(dateParts.find((part) => part.type === "day")?.value);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatCOP(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatOrderDate(value: string) {
  return new Date(`${value}T12:00:00Z`).toLocaleDateString("es-CO", {
    timeZone: "America/Bogota",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
