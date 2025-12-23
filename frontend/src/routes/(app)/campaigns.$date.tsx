import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/(app)/campaigns/$date")({
  component: RouteComponent,
});

type Campaign = {
  id: string;
  title: string;
  description: string;
  date: Date;
  color: string;
};

function RouteComponent() {
  const navigate = useNavigate();
  const { date } = Route.useParams();

  // Parse the date from the route parameter
  const selectedDate = new Date(Number.parseInt(date));

  // Filter campaigns for the selected date
  const dateCampaigns: Campaign[] = [];

  const handleClose = () => {
    navigate({ to: "/campaigns" });
  };

  return (
    <Sheet open={true} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent side="bottom" className="w-full h-1/2">
        <SheetHeader>
          <SheetTitle>
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </SheetTitle>
          <SheetDescription>
            {dateCampaigns.length === 0
              ? "No campaigns scheduled for this date"
              : `${dateCampaigns.length} campaign${dateCampaigns.length !== 1 ? "s" : ""} scheduled`}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {dateCampaigns.length > 0 ? (
            dateCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="p-4 rounded-lg border"
                style={{
                  borderLeftWidth: "4px",
                  borderLeftColor: campaign.color,
                }}
              >
                <h3 className="font-semibold text-base mb-2">
                  {campaign.title}
                </h3>
                {campaign.description && (
                  <p className="text-sm text-muted-foreground">
                    {campaign.description}
                  </p>
                )}
              </div>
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
