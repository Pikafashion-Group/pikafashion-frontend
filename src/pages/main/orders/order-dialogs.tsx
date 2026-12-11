import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState, type FormEvent } from "react";
import {
  formatCOP,
  formatOrderDate,
  orderStatuses,
  orderStatusLabels,
  orderStatusStyles,
  type CustomerOrder,
  type NewOrder,
  type OrderStatus,
} from "./data";

interface OrderFormDialogProps {
  open: boolean;
  order: CustomerOrder | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (order: NewOrder, orderId: string | null) => void;
}

const fieldClassName = "flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300";
const selectClassName = "h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

export function OrderFormDialog({
  open,
  order,
  onOpenChange,
  onSubmit,
}: OrderFormDialogProps) {
  const [customer, setCustomer] = useState(order?.customer ?? "");
  const [channel, setChannel] = useState(order?.channel ?? "Instagram");
  const [status, setStatus] = useState<OrderStatus>(order?.status ?? "pending");
  const [items, setItems] = useState(order?.items ?? "");
  const [quantity, setQuantity] = useState(order ? String(order.quantity) : "");
  const [total, setTotal] = useState(order ? String(order.total) : "");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedQuantity = Number(quantity);
    const parsedTotal = Number(total);
    if (!customer.trim() || !items.trim()) {
      setError("Completa el nombre del cliente y el detalle de las prendas.");
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError("La cantidad de prendas debe ser un número entero mayor que cero.");
      return;
    }
    if (!Number.isFinite(parsedTotal) || parsedTotal <= 0) {
      setError("Ingresa un total válido mayor que cero.");
      return;
    }

    onSubmit({
      customer: customer.trim(),
      channel,
      city: "Cali",
      items: items.trim(),
      quantity: parsedQuantity,
      total: parsedTotal,
      status,
    }, order?.id ?? null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{order ? `Editar pedido ${order.id}` : "Registrar nuevo pedido"}</DialogTitle>
          <DialogDescription>{order ? "Actualiza la información del pedido." : "Ingresa los datos del cliente y las prendas solicitadas."} La operación y cobertura actual aplican únicamente en Cali.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className={fieldClassName}>
              <span>Ciudad de entrega</span>
              <div className="flex h-11 items-center rounded-[10px] border border-gray-300 bg-gray-50 px-3 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">Cali</div>
            </div>
            <label className={fieldClassName}>
              Nombre del cliente
              <Input value={customer} onChange={(event) => { setCustomer(event.target.value); setError(""); }} maxLength={100} placeholder="Ej. María Fernanda López" autoFocus={!order} />
            </label>
            <label className={fieldClassName}>
              Canal de venta
              <select value={channel} onChange={(event) => { setChannel(event.target.value); setError(""); }} className={selectClassName}>
                <option>Instagram</option>
                <option>WhatsApp</option>
                <option>Tienda online</option>
                <option>Tienda física</option>
              </select>
            </label>
            <label className={fieldClassName}>
              Cantidad de prendas
              <Input type="number" min="1" step="1" value={quantity} onChange={(event) => { setQuantity(event.target.value); setError(""); }} placeholder="Ej. 2" />
            </label>
            {order && (
              <label className={fieldClassName}>
                Estado del pedido
                <select value={status} onChange={(event) => setStatus(event.target.value as OrderStatus)} className={selectClassName}>
                  {orderStatuses.map((value) => <option key={value} value={value}>{orderStatusLabels[value]}</option>)}
                </select>
              </label>
            )}
            <label className={`${fieldClassName} sm:col-span-2`}>
              Detalle de las prendas
              <Input value={items} onChange={(event) => { setItems(event.target.value); setError(""); }} maxLength={180} placeholder="Ej. Set de encaje Aurora · Panty clásico" />
            </label>
            <label className={`${fieldClassName} sm:col-span-2`}>
              Total del pedido (COP)
              <Input type="number" min="1" step="1000" value={total} onChange={(event) => { setTotal(event.target.value); setError(""); }} placeholder="Ej. 159000" />
            </label>
          </div>
          {!order && <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">El pedido se registrará con estado Pendiente y fecha de hoy. Por el momento, solo se registran pedidos con cobertura en Cali.</p>}
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
          <DialogFooter className="mx-0 mb-0 flex-col-reverse gap-2 p-0 pt-2 sm:flex-row">
            <button type="button" onClick={() => onOpenChange(false)} className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">Cancelar</button>
            <button type="submit" className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">{order ? "Guardar cambios" : "Crear pedido"}</button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteOrderDialog({
  order,
  onOpenChange,
  onConfirm,
}: {
  order: CustomerOrder | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (orderId: string) => void;
}) {
  return (
    <Dialog open={Boolean(order)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Eliminar pedido</DialogTitle>
          <DialogDescription>Confirma si deseas eliminar este pedido. Esta acción no se puede deshacer.</DialogDescription>
        </DialogHeader>
        {order && (
          <div className="rounded-xl bg-red-50 p-4 text-sm dark:bg-red-500/10">
            <p className="font-semibold text-red-700 dark:text-red-300">{order.id} · {order.customer}</p>
            <p className="mt-1 text-red-600 dark:text-red-400">Se quitará de la lista de pedidos.</p>
          </div>
        )}
        <DialogFooter className="mx-0 mb-0 flex-col-reverse gap-2 p-0 pt-2 sm:flex-row">
          <button type="button" onClick={() => onOpenChange(false)} className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">Cancelar</button>
          <button type="button" disabled={!order} onClick={() => { if (order) onConfirm(order.id); }} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60">Eliminar pedido</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function OrderDetailDialog({
  order,
  onOpenChange,
}: {
  order: CustomerOrder | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(order)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Detalle del pedido {order?.id}</DialogTitle>
          <DialogDescription>Información del pedido y seguimiento de entrega.</DialogDescription>
        </DialogHeader>
        {order && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 rounded-xl bg-gray-50 p-4 dark:bg-white/5">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{order.customer}</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{order.channel} · {order.city}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${orderStatusStyles[order.status]}`}>{orderStatusLabels[order.status]}</span>
            </div>
            <dl className="grid grid-cols-2 gap-4">
              <DetailValue label="Fecha del pedido" value={formatOrderDate(order.date)} />
              <DetailValue label="Cantidad de prendas" value={String(order.quantity)} />
              <DetailValue label="Total del pedido" value={formatCOP(order.total)} />
              <DetailValue label="Canal / ciudad" value={`${order.channel} · ${order.city}`} />
              <div className="col-span-2">
                <DetailValue label="Prendas" value={order.items} />
              </div>
            </dl>
          </div>
        )}
        <DialogFooter className="mx-0 mb-0 p-0 pt-2 sm:flex-row">
          <button type="button" onClick={() => onOpenChange(false)} className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">Cerrar</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}
