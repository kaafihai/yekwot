import {
  createFileRoute,
  Link,
  Outlet,
  type RegisteredRouter,
  type ValidateLinkOptions,
} from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export const Route = createFileRoute("/(app)")({
  component: RouteComponent,
  beforeLoad: () => {},
});

const ROUTES: {
  label: React.ReactNode;
  link: ValidateLinkOptions<RegisteredRouter, unknown>;
}[] = [
  {
    label: "Campaigns",
    link: { to: "/campaigns" },
  },
  {
    label: "Subscribers",
    link: { to: "/subscribers" },
  },

  {
    label: "Lists",
    link: { to: "/lists" },
  },
];

function RouteComponent() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="px-2 py-2">
            <h2 className="text-lg font-thin font-serif">yekwot</h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {ROUTES.map((r, i) => (
                  <SidebarMenuItem key={i}>
                    <SidebarMenuButton
                      activeProps={{
                        "data-active": "true",
                      }}
                      activeOptions={{
                        exact: true,
                      }}
                      to={r.link.to}
                    >
                      {r.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="text-xs text-muted-foreground">
            Made with "difficult" technologies, by incompetent people.
            Responsive and functional!
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 items-center gap-4 border-b px-6">
          <SidebarTrigger />
        </header>
        <div className="flex-1 p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
