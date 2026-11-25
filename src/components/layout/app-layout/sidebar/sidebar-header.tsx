import { SidebarHeader } from "@/components/ui/sidebar";
import { Link } from "react-router";

interface AppSidebarHeaderProps {
  showContent: boolean;
}

export default function AppSidebarHeader({
  showContent,
}: AppSidebarHeaderProps) {
  return (
    <SidebarHeader className="px-5 py-8">
      <Link to="/">
        {showContent ? (
          <>
            <span className="flex items-center gap-3" aria-label="PikaGestión, Pikafashion Group S.A.S.">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-500 text-lg font-bold text-white">P</span>
              <span className="flex flex-col text-start leading-tight">
                <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">PikaGestión</span>
                <span className="mt-1 text-[9px] font-semibold tracking-[0.16em] text-gray-500 dark:text-gray-400">PIKAFASHION GROUP</span>
              </span>
            </span>
          </>
        ) : (
          <span aria-label="PikaGestión" className="grid size-9 place-items-center rounded-xl bg-brand-500 text-lg font-bold text-white">P</span>
        )}
      </Link>
    </SidebarHeader>
  );
}
