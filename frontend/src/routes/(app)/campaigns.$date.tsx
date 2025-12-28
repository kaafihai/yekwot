import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { LinkButton } from "@/components/local/Link";

export const Route = createFileRoute("/(app)/campaigns/$date")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const { date } = Route.useParams();
  const { apiClient } = Route.useRouteContext();
  // Parse the date from the route parameter
  const selectedTime = new Date(Number.parseInt(date));

  // Filter campaigns for the selected date
  // TODO, listmonk does not support filtering by date.
  const { isLoading, isError, data } = apiClient.useQuery("get", "/campaigns");

  const campaignsToShow =
    data?.data?.results?.filter((r) => {
      if (r.send_at) {
        const sendDate = new Date(r.send_at);

        return (
          sendDate.getTime() >= selectedTime.getTime() &&
          sendDate.getTime() < selectedTime.getTime() + 86400
        );
      }
    }) || [];

  const handleClose = () => {
    navigate({ to: "/campaigns" });
  };

  return (
    <Sheet open={true} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent side="bottom" className="w-full h-1/2">
        <SheetHeader>
          <SheetTitle>
            {selectedTime.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </SheetTitle>
          <SheetDescription>
            {campaignsToShow.length === 0
              ? "No campaigns scheduled for this date"
              : `${campaignsToShow.length} campaign${campaignsToShow.length !== 1 ? "s" : ""} scheduled`}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4">
          {campaignsToShow.length > 0 ? (
            campaignsToShow.map((campaign) => (
              <LinkButton
                to={"/campaigns/$id/edit"}
                params={{ id: campaign.id!.toString() }}
                key={campaign.id}
                className="w-full h-auto justify-start"
                variant={"outline"}
              >
                <span className="inline-flex flex-col items-start gap-2">
                  <h3 className="font-semibold text-base">
                    {campaign.subject}
                  </h3>
                  <h4>{campaign.send_at}</h4>
                  {campaign.tags && (
                    <p className="text-sm text-muted-foreground">
                      {campaign.tags}
                    </p>
                  )}
                </span>
              </LinkButton>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground mb-4">
                No campaigns scheduled for this date
              </p>
              <Button
                variant="outline"
                onClick={() => navigate({ to: "/campaigns/new" })}
              >
                <Plus />
                Create Campaign
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
