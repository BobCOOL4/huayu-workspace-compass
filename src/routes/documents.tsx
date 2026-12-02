import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/pages/module-page";
export const Route = createFileRoute("/documents")({
  head: () => ({
    meta: [
      { title: "文档管理 · Firework AI Workspace" },
      { name: "description", content: "Firework AI Workspace 文档管理演示工作空间" },
      { property: "og:title", content: "文档管理 · Firework AI Workspace" },
      { property: "og:description", content: "企业内部文档管理演示工作空间" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ModulePage path="/documents" />;
}
