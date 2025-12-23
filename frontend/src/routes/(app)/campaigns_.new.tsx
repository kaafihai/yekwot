import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronRight, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/(app)/campaigns_/new")({
  component: RouteComponent,
});

function RouteComponent() {
  const { apiClient } = Route.useRouteContext();
  const { mutate } = apiClient.useMutation("post", "/campaigns");
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState({
    title: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });

  const handleSave = () => {
    mutate({
      body: {},
    });
    // TODO: Implement save logic (pass data back to parent or save to state management)
    console.log("Saving campaign:", campaign);
    navigate({ to: "/campaigns" });
  };

  const handleCancel = () => {
    navigate({ to: "/campaigns" });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link
          to="/campaigns"
          className="hover:text-foreground transition-colors"
        >
          Campaigns
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">New Campaign</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="m-0">New Campaign</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="h-8 sm:h-9 text-xs sm:text-sm"
          >
            <X className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="h-8 sm:h-9 text-xs sm:text-sm"
            disabled={!campaign.title.trim()}
          >
            <Save className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            Save
          </Button>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl space-y-6">
        <div className="space-y-2">
          <Label htmlFor="date" className="text-sm">
            Date
          </Label>
          <Input
            id="date"
            type="date"
            value={campaign.date}
            onChange={(e) => setCampaign({ ...campaign, date: e.target.value })}
            className="text-sm sm:text-base"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            placeholder="Campaign title"
            value={campaign.title}
            onChange={(e) =>
              setCampaign({ ...campaign, title: e.target.value })
            }
            className="text-sm sm:text-base"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm">
            Description
          </Label>
          <Textarea
            id="description"
            placeholder="Campaign description"
            value={campaign.description}
            onChange={(e) =>
              setCampaign({ ...campaign, description: e.target.value })
            }
            className="text-sm sm:text-base min-h-[150px]"
          />
        </div>
      </div>
    </div>
  );
}
