import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/pages/module-page";
export const Route = createFileRoute("/courses")({
  head: () => ({
    meta: [
      { title: "培训课程 · Firework AI Workspace" },
      { name: "description", content: "Firework AI Workspace 培训课程演示工作空间" },
      { property: "og:title", content: "培训课程 · Firework AI Workspace" },
      { property: "og:description", content: "企业内部培训课程演示工作空间" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ModulePage path="/courses" />;
}
