import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Shell } from "@/components/plane/shell";

export const Route = createFileRoute("/_app")({
  component: () => (
    <Shell>
      <Outlet />
    </Shell>
  ),
});
