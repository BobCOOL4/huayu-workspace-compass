import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/pages/module-page";
export const Route = createFileRoute("/inquiries")({
  head: () => ({
    meta: [
      { title: "询价工作台 · Firework AI Workspace" },
      { name: "description", content: "Firework AI Workspace 询价工作台演示工作空间" },
      { property: "og:title", content: "询价工作台 · Firework AI Workspace" },
      { property: "og:description", content: "企业内部询价工作台演示工作空间" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ModulePage path="/inquiries" />;
}
