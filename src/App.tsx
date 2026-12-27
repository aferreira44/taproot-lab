import { Navigate, Route, Routes } from "react-router-dom";

import { AppLayout } from "@/components/AppLayout";
import { LabSessionLayout } from "@/components/LabSessionLayout";
import { guideMdxRoutes } from "@/guide-mdx-routes";
import { referenceMdxRoutes } from "@/reference-mdx-routes";
import { HomePage } from "@/pages/HomePage";
import { routes } from "@/routes";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route element={<LabSessionLayout />}>
          <Route index element={<HomePage />} />
          {Object.entries(guideMdxRoutes).map(([path, GuidePage]) => (
            <Route key={path} path={path} element={<GuidePage />} />
          ))}
          {Object.entries(referenceMdxRoutes).map(([path, ReferencePage]) => (
            <Route key={path} path={path} element={<ReferencePage />} />
          ))}
        </Route>
        <Route path="*" element={<Navigate to={routes.home} replace />} />
      </Route>
    </Routes>
  );
}
