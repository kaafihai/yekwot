import { Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";

import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import type { OpenapiQueryClient } from "openapi-react-query";
import type { paths } from "@/lib/api-schema";

interface MyRouterContext {
  apiClient: OpenapiQueryClient<paths, `${string}/${string}`>;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: () => (
    <>
      <Outlet />
      <TanStackDevtools
        plugins={[
          {
            name: "Tanstack Router",
            render: <TanStackRouterDevtoolsPanel />,
          },
          {
            name: "Tanstack Query",
            render: <ReactQueryDevtoolsPanel />,
          },
        ]}
      />
    </>
  ),
});
