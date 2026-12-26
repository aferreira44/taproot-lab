import { Navigate, Route, Routes } from "react-router-dom";

import { AppLayout } from "@/components/AppLayout";
import { guideMdxRoutes } from "@/guide-mdx-routes";
import { GuideDescriptorsPage } from "@/pages/GuideDescriptorsPage";
import { GuideTaprootPage } from "@/pages/GuideTaprootPage";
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
        <Route path="guide/taproot" element={<GuideTaprootPage />} />
        <Route path="guide/descriptors" element={<GuideDescriptorsPage />} />
        <Route path="*" element={<Navigate to={routes.home} replace />} />
      </Route>
    </Routes>
  );
}