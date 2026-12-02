import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/pages/dashboard";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "企业工作台 · Firework AI Workspace" },
      {
        name: "description",
        content: "Firework AI Workspace 企业业务、知识与培训概览。所有数据均为模拟数据。",
      },
      { property: "og:title", content: "企业工作台 · Firework AI Workspace" },
      {
        property: "og:description",
        content: "企业内部 AI 工作空间：业务动态、团队协作与培训概览。",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
