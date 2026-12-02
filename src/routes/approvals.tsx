import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/pages/module-page";
export const Route = createFileRoute("/approvals")({
  head: () => ({
    meta: [
      { title: "报价审批 · Firework AI Workspace" },
      { name: "description", content: "Firework AI Workspace 报价审批演示工作空间" },
      { property: "og:title", content: "报价审批 · Firework AI Workspace" },
      { property: "og:description", content: "企业内部报价审批演示工作空间" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ModulePage path="/approvals" />;
}
