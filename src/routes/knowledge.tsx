import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/pages/module-page";
export const Route = createFileRoute("/knowledge")({
  head: () => ({
    meta: [
      { title: "知识问答 · Firework AI Workspace" },
      { name: "description", content: "Firework AI Workspace 知识问答演示工作空间" },
      { property: "og:title", content: "知识问答 · Firework AI Workspace" },
      { property: "og:description", content: "企业内部知识问答演示工作空间" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ModulePage path="/knowledge" />;
}
