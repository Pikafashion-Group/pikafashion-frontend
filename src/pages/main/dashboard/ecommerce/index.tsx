import { PageMeta } from "@/components/shared/page-meta";
import { BoxIcon, CartIcon } from "@/icons";

const overviewSections = [
  {
    title: "Productos con existencias bajas",
    description: "El listado aparecerá cuando el inventario de la empresa esté configurado.",
    icon: BoxIcon,
  },
  {
    title: "Pedidos pendientes",
    description: "Los pedidos pendientes se mostrarán cuando se conecte el registro de ventas.",
    icon: CartIcon,
  },
];

export default function EcommercePage() {
  return (
    <>
      <PageMeta title="Panel principal | PikaGestión" description="Vista general administrativa de Pikafashion Group S.A.S." />
      <div className="mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">Vista general de Pikafashion Group S.A.S.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 md:gap-6">
        {overviewSections.map(({ title, description, icon: Icon }) => (
          <section key={title} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-white/3">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <Icon className="size-5" />
              </span>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
            </div>
            <div className="mt-5 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center dark:border-gray-700 dark:bg-white/3">
              <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
