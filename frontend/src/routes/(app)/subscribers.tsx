import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(app)/subscribers")({
  component: RouteComponent,
});

function RouteComponent() {
  const { apiClient } = Route.useRouteContext();
  const { data } = apiClient.useQuery("get", "/subscribers");
  return (
    <>
      <h1>Subscribers</h1>
      <p>{JSON.stringify(data)}</p>
    </>
  );
}
