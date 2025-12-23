import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/login")({
  component: RouteComponent,
});

function RouteComponent() {
  const { apiClient } = Route.useRouteContext();

  apiClient.useMutation("post", "s");
  return <div>Hello "/auth/login"!</div>;
}
