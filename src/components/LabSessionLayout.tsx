import { Outlet } from "react-router-dom";

import { LabSessionProvider } from "@/contexts/lab-session";

export function LabSessionLayout() {
  return (
    <LabSessionProvider>
      <Outlet />
    </LabSessionProvider>
  );
}
