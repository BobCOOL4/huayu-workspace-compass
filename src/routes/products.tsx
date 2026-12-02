import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/pages/module-page";
export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "产品与价格管理 · Firework AI Workspace" },
      { name: "description", content: "Firework AI Workspace 产品与价格管理演示工作空间" },
      { property: "og:title", content: "产品与价格管理 · Firework AI Workspace" },
      { property: "og:description", content: "企业内部产品与价格管理演示工作空间" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ModulePage path="/products" />;
}
