import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: App,
  beforeLoad: () => {
    if (true) {
      throw redirect({ to: "/campaigns" });
    } else {
      throw redirect({ to: "/auth/login" });
    }
  },
});

function App() {
  return <></>;
}
