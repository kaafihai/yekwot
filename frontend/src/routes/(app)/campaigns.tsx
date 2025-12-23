import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
} from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis } from "recharts";

export const Route = createFileRoute("/(app)/campaigns")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      const dateString = date.getTime().toString();
      navigate({ to: "/campaigns/$date", params: { date: dateString } });
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h1 className="m-0">Campaigns</h1>
        <Link to="/campaigns/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create
          </Button>
        </Link>
      </div>

      {/* Calendar */}
      <div className="flex flex-col justify-between md:flex-row items-center gap-4">
        <Calendar
          mode="single"
          className="max-h-[50em] overflow-auto h-full w-full border"
          onSelect={handleDateSelect}
        />
      </div>

      {/* Outlet for nested routes (sheet) */}
      <Outlet />
    </>
  );
}
