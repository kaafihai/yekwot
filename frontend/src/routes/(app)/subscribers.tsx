import { createFileRoute } from "@tanstack/react-router";
import { DataTable } from "@/components/ui/data-table";
import { columns } from "./-subscribers-columns";

export const Route = createFileRoute("/(app)/subscribers")({
  component: RouteComponent,
});

function RouteComponent() {
  const { apiClient } = Route.useRouteContext();
  const { data, isLoading } = apiClient.useQuery("get", "/subscribers");

  const subscribers = data?.data?.results || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading subscribers...</div>
      </div>
    );
  }

  return (
    <>
      <h1>Subscribers</h1>
      <p className="mb-8 text-muted-foreground">
        Manage your email subscribers and their lists.
      </p>
      <DataTable
        columns={columns}
        data={subscribers}
        searchKey="email"
        searchPlaceholder="Search by email"
      />
    </>
  );
}
