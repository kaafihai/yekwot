import { LinkButton } from "@/components/local/Link";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeftCircle, Save, Eye } from "lucide-react";
import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/(app)/campaigns_/$id/edit")({
  component: RouteComponent,
});

function RouteComponent() {
  const { apiClient } = Route.useRouteContext();
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const idAsNumber = Number.parseInt(id);

  const query = apiClient.useQuery("get", "/campaigns/{id}", {
    params: { path: { id: idAsNumber } },
  });

  const preview = apiClient.useQuery("get", "/campaigns/{id}/preview", {
    params: { path: { id: idAsNumber } },
    parseAs: "text",
  });

  const { mutate, isPending } = apiClient.useMutation("put", "/campaigns/{id}");

  const [tagInput, setTagInput] = useState("");
  const [showPreview, setShowPreview] = useState(true);

  const form = useForm({
    defaultValues: {
      name: "",
      subject: "",
      from_email: "",
      body: "",
      send_at: "",
      status: "draft",
      type: "regular",
      content_type: "richtext",
      archive: false,
      tags: [] as string[],
      lists: [] as number[],
      template_id: 1,
    },
    onSubmit: async ({ value }) => {
      mutate(
        {
          params: { path: { id: idAsNumber } },
          body: {
            ...value,
            send_at: value.send_at
              ? new Date(value.send_at).toISOString()
              : null,
          },
        },
        {
          onSuccess: () => {
            navigate({ to: "/campaigns" });
          },
        },
      );
    },
  });

  // Update form when data loads
  if (query.data?.data && !form.state.isDirty) {
    const campaign = query.data.data;
    form.setFieldValue("name", campaign.name || "");
    form.setFieldValue("subject", campaign.subject || "");
    form.setFieldValue("from_email", campaign.from_email || "");
    form.setFieldValue("body", campaign.body || "");
    form.setFieldValue(
      "send_at",
      campaign.send_at
        ? new Date(campaign.send_at).toISOString().slice(0, 16)
        : "",
    );
    form.setFieldValue("status", campaign.status || "draft");
    form.setFieldValue("type", campaign.type || "regular");
    form.setFieldValue("content_type", campaign.content_type || "richtext");
    form.setFieldValue("archive", campaign.archive || false);
    form.setFieldValue("tags", campaign.tags || []);
    form.setFieldValue("lists", campaign.lists?.map((l) => l.id) || []);
    form.setFieldValue("template_id", campaign.template_id || 1);
  }

  if (query.isLoading) {
    return <div>Loading campaign...</div>;
  }

  if (query.error) {
    return <div>Error loading campaign: {String(query.error)}</div>;
  }

  return (
    <div className="h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <LinkButton variant="outline" to={"/campaigns"}>
            <ArrowLeftCircle />
            Back
          </LinkButton>
          <h1 className="m-0">Edit Campaign</h1>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
          >
            <Eye />
            {showPreview ? "Hide" : "Show"} Preview
          </Button>
          <Button
            onClick={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            disabled={isPending}
          >
            <Save />
            {isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
            className="space-y-6"
          >
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form.Field
                  name="name"
                  validators={{
                    onChange: ({ value }) =>
                      !value ? "Campaign name is required" : undefined,
                  }}
                >
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="name">Campaign Name *</Label>
                      <Input
                        id="name"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>

                <form.Field
                  name="subject"
                  validators={{
                    onChange: ({ value }) =>
                      !value ? "Email subject is required" : undefined,
                  }}
                >
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="subject">Email Subject *</Label>
                      <Input
                        id="subject"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>

                <form.Field
                  name="from_email"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return "From email is required";
                      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
                        return "Invalid email format";
                      return undefined;
                    },
                  }}
                >
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="from_email">From Email *</Label>
                      <Input
                        id="from_email"
                        type="email"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>
              </CardContent>
            </Card>

            {/* Email Content */}
            <Card>
              <CardHeader>
                <CardTitle>Email Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form.Field name="content_type">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="content_type">Content Type</Label>
                      <Select
                        value={field.state.value}
                        onValueChange={field.handleChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="richtext">Rich Text</SelectItem>
                          <SelectItem value="html">HTML</SelectItem>
                          <SelectItem value="markdown">Markdown</SelectItem>
                          <SelectItem value="plain">Plain Text</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </form.Field>

                <form.Field
                  name="body"
                  validators={{
                    onChange: ({ value }) =>
                      !value ? "Email body is required" : undefined,
                  }}
                >
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="body">Email Body *</Label>
                      <Textarea
                        id="body"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        className="min-h-[300px] font-mono text-xs"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>
              </CardContent>
            </Card>

            {/* Campaign Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Campaign Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form.Field name="status">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={field.state.value}
                        onValueChange={field.handleChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="scheduled">Scheduled</SelectItem>
                          <SelectItem value="running">Running</SelectItem>
                          <SelectItem value="paused">Paused</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                          <SelectItem value="finished">Finished</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </form.Field>

                <form.Field name="type">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="type">Campaign Type</Label>
                      <Select
                        value={field.state.value}
                        onValueChange={field.handleChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="regular">Regular</SelectItem>
                          <SelectItem value="optin">Opt-in</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </form.Field>

                <form.Field name="send_at">
                  {(field) => (
                    <div className="space-y-2">
                      <Label htmlFor="send_at">Send At</Label>
                      <Input
                        id="send_at"
                        type="datetime-local"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                    </div>
                  )}
                </form.Field>

                <form.Field name="archive">
                  {(field) => (
                    <div className="flex items-center justify-between">
                      <Label htmlFor="archive">Archive Campaign</Label>
                      <Switch
                        id="archive"
                        checked={field.state.value}
                        onCheckedChange={field.handleChange}
                      />
                    </div>
                  )}
                </form.Field>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form.Field name="tags">
                  {(field) => (
                    <>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a tag"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (
                                tagInput.trim() &&
                                !field.state.value.includes(tagInput.trim())
                              ) {
                                field.handleChange([
                                  ...field.state.value,
                                  tagInput.trim(),
                                ]);
                                setTagInput("");
                              }
                            }
                          }}
                        />
                        <Button
                          type="button"
                          onClick={() => {
                            if (
                              tagInput.trim() &&
                              !field.state.value.includes(tagInput.trim())
                            ) {
                              field.handleChange([
                                ...field.state.value,
                                tagInput.trim(),
                              ]);
                              setTagInput("");
                            }
                          }}
                        >
                          Add
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {field.state.value.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded text-sm"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => {
                                field.handleChange(
                                  field.state.value.filter((t) => t !== tag),
                                );
                              }}
                              className="hover:text-destructive"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </form.Field>
              </CardContent>
            </Card>
          </form>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="lg:sticky lg:top-6 lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                {preview.isLoading && <p>Loading preview...</p>}
                {preview.error && (
                  <p className="text-destructive">
                    Error loading preview: {String(preview.error)}
                  </p>
                )}
                {preview.data && (
                  <div
                    className="border p-4 bg-white text-black min-h-[400px]"
                    dangerouslySetInnerHTML={{
                      __html: preview.data ?? "",
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
