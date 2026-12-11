import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { CartIcon, CheckCircleIcon, ClockIcon, EyeIcon, PlusIcon, SearchIcon, MovingBoxIcon } from "@/icons";
import { useMemo, useState, type ReactNode } from "react";
import {
  formatCOP,
  formatOrderDate,
  getToday,
  orderStatuses,
  orderStatusLabels,
  orderStatusStyles,
  type CustomerOrder,
  type NewOrder,
  type OrderStatus,
} from "./data";
import {
  DeleteOrderDialog,
  OrderDetailDialog,
  OrderFormDialog,
} from "./order-dialogs";

type OrderFilter = OrderStatus | "all";

export default function OrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderFilter>("all");
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [formOrder, setFormOrder] = useState<CustomerOrder | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<CustomerOrder | null>(null);
  const [nextOrderNumber, setNextOrderNumber] = useState(1042);
  const [feedback, setFeedback] = useState("");

  const visibleOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return orders.filter((order) => {
      const matchesQuery =
        !normalizedQuery ||
        order.id.toLocaleLowerCase("es").includes(normalizedQuery) ||
        order.customer.toLocaleLowerCase("es").includes(normalizedQuery);
      return matchesQuery && (statusFilter === "all" || order.status === statusFilter);
    });
  }, [orders, query, statusFilter]);

  const [currentMonth] = useState(getCurrentMonth);
  const monthlyOrders = orders.filter((order) => {
    return order.date.slice(0, 7) === currentMonth;
  });
  const pendingDispatch = monthlyOrders.filter((order) => order.status === "pending" || order.status === "preparing").length;
  const shipped = monthlyOrders.filter((order) => order.status === "shipped").length;
  const delivered = monthlyOrders.filter((order) => order.status === "delivered").length;

  const openOrderForm = (order: CustomerOrder | null = null) => {
    setFeedback("");
    setFormOrder(order);
    setOrderDialogOpen(true);
  };

  const handleOrderDialogOpenChange = (open: boolean) => {
    setOrderDialogOpen(open);
    if (!open) setFormOrder(null);
  };

  const saveOrder = (values: NewOrder, orderId: string | null) => {
    if (orderId) {
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, ...values } : order));
      setSelectedOrder((current) => current?.id === orderId ? { ...current, ...values } : current);
      setFeedback(`Pedido ${orderId} actualizado correctamente.`);
      return;
    }

    const order: CustomerOrder = {
      ...values,
      id: `#PF-${String(nextOrderNumber).padStart(4, "0")}`,
      date: getToday(),
    };
    setOrders((current) => [order, ...current]);
    setNextOrderNumber((current) => current + 1);
    setFeedback(`Pedido ${order.id} registrado correctamente.`);
  };

  const updateStatus = (orderId: string, status: OrderStatus) => {
    setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
    setFeedback(`Estado de ${orderId} actualizado a ${orderStatusLabels[status]}.`);
    setSelectedOrder((current) => current?.id === orderId ? { ...current, status } : current);
  };

  const deleteOrder = (orderId: string) => {
    setOrders((current) => current.filter((order) => order.id !== orderId));
    setDeletingOrder(null);
    setFeedback(`Pedido ${orderId} eliminado.`);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageMeta title="Pedidos | PikaGestión" description="Gestión y seguimiento de pedidos de clientes de PikaFashion." />
      <PageBreadcrumb pageTitle="Pedidos" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Pedidos</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Gestiona las compras de tus clientes. Por el momento, la operación y el registro de pedidos aplican únicamente en Cali.</p>
        </div>
        <Button onClick={() => openOrderForm()}>
          <PlusIcon className="size-4" />
          Nuevo pedido
        </Button>
      </div>

      {feedback && <div role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-300">{feedback}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrderMetric label="Total de pedidos del mes" value={monthlyOrders.length} icon={<CartIcon className="size-5" />} tone="purple" />
        <OrderMetric label="Pedidos pendientes por despachar" value={pendingDispatch} icon={<ClockIcon className="size-5" />} tone="amber" />
        <OrderMetric label="Pedidos en camino / enviados" value={shipped} icon={<MovingBoxIcon className="size-5" />} tone="blue" />
        <OrderMetric label="Pedidos entregados" value={delivered} icon={<CheckCircleIcon className="size-5" />} tone="green" />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <div className="border-b border-gray-100 p-4 sm:p-6 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Seguimiento de pedidos</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Consulta los pedidos y actualiza su estado a medida que avanzan.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-[minmax(220px,1fr)_220px] sm:p-6">
          <label className="relative block">
            <span className="sr-only">Buscar por número de pedido o nombre de cliente</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar pedido o cliente" className="ps-10" />
          </label>
          <label>
            <span className="sr-only">Filtrar por estado del pedido</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as OrderFilter)} className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              <option value="all">Todos</option>
              {orderStatuses.map((status) => <option key={status} value={status}>{orderStatusLabels[status]}</option>)}
            </select>
          </label>
        </div>

        <div className="max-w-full overflow-x-auto">
          <Table className="min-w-[1420px]">
            <TableHeader className="border-y border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/3">
              <TableRow>
                {["ID Pedido", "Cliente", "Canal / Ciudad", "Cantidad", "Total ($ COP)", "Estado", "Fecha", "Acciones"].map((label) => (
                  <TableCell key={label} isHeader className="px-4 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {visibleOrders.map((order) => (
                <TableRow key={order.id} className="hover:bg-gray-50/70 dark:hover:bg-white/3">
                  <TableCell className="px-4 py-3 text-sm font-semibold text-brand-600 dark:text-brand-300">{order.id}</TableCell>
                  <TableCell className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white/90">{order.customer}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400"><span className="block font-medium text-gray-700 dark:text-gray-300">{order.channel}</span><span className="mt-0.5 block">{order.city}</span></TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{order.quantity} {order.quantity === 1 ? "prenda" : "prendas"}</TableCell>
                  <TableCell className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white/90">{formatCOP(order.total)}</TableCell>
                  <TableCell className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${orderStatusStyles[order.status]}`}>{orderStatusLabels[order.status]}</span></TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{formatOrderDate(order.date)}</TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)} aria-label={`Ver detalle de ${order.id}`}><EyeIcon className="size-4" /> Ver</Button>
                      <Button variant="outline" size="sm" onClick={() => openOrderForm(order)} aria-label={`Editar pedido ${order.id}`}>Editar</Button>
                      <Button variant="destructive" size="sm" onClick={() => setDeletingOrder(order)} aria-label={`Eliminar pedido ${order.id}`}>Eliminar</Button>
                      <label>
                        <span className="sr-only">Cambiar estado de {order.id}</span>
                        <select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value as OrderStatus)} className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-xs text-gray-700 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
                          {orderStatuses.map((status) => <option key={status} value={status}>{orderStatusLabels[status]}</option>)}
                        </select>
                      </label>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {visibleOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="px-4 py-14 text-center">
                    {orders.length === 0 ? (
                      <div className="mx-auto flex max-w-md flex-col items-center">
                        <span className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><CartIcon className="size-6" /></span>
                        <p className="mt-3 text-sm font-semibold text-gray-800 dark:text-white">Aún no hay pedidos registrados</p>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Por el momento, la operación de pedidos se realiza únicamente en Cali.</p>
                        <Button className="mt-4" onClick={() => openOrderForm()}>
                          <PlusIcon className="size-4" />
                          Nuevo pedido
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-gray-800 dark:text-white">No hay pedidos que coincidan con los filtros</p>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Prueba con otro número, cliente o estado.</p>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="border-t border-gray-100 px-4 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
          {visibleOrders.length} {visibleOrders.length === 1 ? "pedido visible" : "pedidos visibles"} de {orders.length}
        </div>
      </section>

      {orderDialogOpen && (
        <OrderFormDialog
          key={formOrder?.id ?? "new-order"}
          open={orderDialogOpen}
          order={formOrder}
          onOpenChange={handleOrderDialogOpenChange}
          onSubmit={saveOrder}
        />
      )}
      <OrderDetailDialog order={selectedOrder} onOpenChange={(open) => { if (!open) setSelectedOrder(null); }} />
      <DeleteOrderDialog
        order={deletingOrder}
        onOpenChange={(open) => { if (!open) setDeletingOrder(null); }}
        onConfirm={deleteOrder}
      />
    </div>
  );
}

function OrderMetric({ label, value, icon, tone }: { label: string; value: number; icon: ReactNode; tone: "purple" | "amber" | "blue" | "green" }) {
  const tones = {
    purple: "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
    green: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300",
  };
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-white/3">
      <span className={`grid size-10 place-items-center rounded-xl ${tones[tone]}`}>{icon}</span>
      <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}

function getCurrentMonth() {
  return getToday().slice(0, 7);
}
