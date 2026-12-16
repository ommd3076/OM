import { Outlet, useLocation } from "react-router-dom";
import { FloatingNavPill } from "./shell/FloatingNavPill";
import { LenisGsapSync } from "./shell/LenisGsapSync";
import { QuietFooter } from "./shell/QuietFooter";

// AMOGHA's layout.tsx and template.tsx: skip link, Lenis, header with the dark menu,
// main, route fade (.route-sheet), quiet footer.
export default function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <LenisGsapSync />
      <FloatingNavPill />
      <main id="main-content" tabIndex={-1} className="relative z-10">
        <div key={pathname} className="route-sheet">
          <Outlet />
        </div>
      </main>
      <QuietFooter />
    </>
  );
}
