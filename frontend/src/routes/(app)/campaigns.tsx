import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
} from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

export const Route = createFileRoute("/(app)/campaigns")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();

  const { apiClient } = Route.useRouteContext();
  const { data, isLoading, error } = apiClient.useQuery("get", "/campaigns", {
    params: {
      query: {
        per_page: "all",
      },
    },
  });

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      const dateString = date.getTime().toString();
      navigate({ to: "/campaigns/$date", params: { date: dateString } });
    }
  };

  // Extract campaign send dates for marking on calendar
  const campaignDates: Date[] =
    data?.data?.results
      ?.filter((c) => c.send_at)
      .map((campaign) => {
        return new Date(campaign.send_at);
      }) || [];

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h1 className="m-0">Campaigns</h1>
        <Link to="/campaigns/new">
          <Button>
            <Plus />
            Create
          </Button>
        </Link>
      </div>

      {/* Calendar */}
      <div className="flex flex-col justify-between md:flex-row items-center gap-4 bg-">
        <Calendar
          pagedNavigation
          showOutsideDays={false}
          mode="single"
          numberOfMonths={2}
          className="max-h-[50em] overflow-auto h-full w-full"
          onSelect={handleDateSelect}
          modifiers={{
            hasCampaign: campaignDates,
          }}
          modifiersClassNames={{
            hasCampaign: "!bg-blue-900 !border-blue-900 font-semibold",
          }}
        />
      </div>

      {/* Outlet for nested routes (sheet) */}
      <Outlet />
    </>
  );
}
