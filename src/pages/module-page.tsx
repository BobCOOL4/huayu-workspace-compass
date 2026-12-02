import { Link } from "@tanstack/react-router";
import { ArrowLeft, Construction, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, EmptyState } from "@/components/workspace/shared";
import { pages } from "@/mock-data/workspace";
import type { WorkspacePage } from "@/types/workspace";
export function ModulePage({ path }: { path: WorkspacePage["path"] }) {
  const page = pages.find((p) => p.path === path);
  if (!page) return null;
  return (
    <>
      <PageHeader title={page.title} description={page.description}>
        <span className="demo-pill">
          <span />
          演示页面
        </span>
      </PageHeader>
      <div className="module-toolbar">
        <span className="flex items-center gap-2 text-muted-foreground text-sm">
          <Construction size={16} />
          模块预览
        </span>
        <Button disabled title="此功能将在后续版本开放">
          <ShieldCheck size={16} />
          功能尚未开放
        </Button>
      </div>
      <EmptyState
        title={`${page.title}即将开放`}
        description="当前版本提供工作空间与业务概览，详细业务功能将在后续版本上线。"
      />
      <div className="text-center">
        <Button variant="outline" asChild>
          <Link to="/">
            <ArrowLeft size={16} />
            返回企业工作台
          </Link>
        </Button>
      </div>
      <p className="module-note">此演示未连接数据库、外部服务或 AI 模型，不会生成真实业务结果。</p>
    </>
  );
}
