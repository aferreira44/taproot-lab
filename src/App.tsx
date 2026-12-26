import { Navigate, Route, Routes } from "react-router-dom";

import { AppLayout } from "@/components/AppLayout";
import { guideMdxRoutes } from "@/guide-mdx-routes";
import { HomePage } from "@/pages/HomePage";
import { routes } from "@/routes";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        {Object.entries(guideMdxRoutes).map(([path, GuidePage]) => (
          <Route key={path} path={path} element={<GuidePage />} />
        ))}
        <Route path="*" element={<Navigate to={routes.home} replace />} />
      </Route>
    </Routes>
  );
}