import type { ReactNode } from "react";
import { ArrowUpRight, Inbox, Search, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Activity } from "@/types/workspace";
export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}
export function StatusTag({ status }: { status: string }) {
  return (
    <span
      className={`status-tag ${status === "待审批" ? "status-warning" : status === "已完成" ? "status-success" : "status-primary"}`}
    >
      <i />
      {status}
    </span>
  );
}
export function KpiCard({
  title,
  value,
  unit,
  change,
  description,
  icon,
  tone,
}: {
  title: string;
  value: string;
  unit: string;
  change: string;
  description: string;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <article className="kpi-card">
      <div className="flex items-center justify-between">
        <span>{title}</span>
        <div className={`kpi-icon tone-${tone}`}>{icon}</div>
      </div>
      <div className="kpi-value">
        {value}
        <small>{unit}</small>
      </div>
      <div className="kpi-foot">
        <span className="text-success flex items-center gap-1">
          <ArrowUpRight size={14} />
          {change}
        </span>
        <span>{description}</span>
      </div>
    </article>
  );
}
export function SearchFilterBar({
  query,
  onQuery,
  kind,
  onKind,
}: {
  query: string;
  onQuery: (s: string) => void;
  kind: string;
  onKind: (s: string) => void;
}) {
  return (
    <div className="filter-bar">
      <label className="search-field">
        <Search size={16} />
        <input
          aria-label="搜索近期动态"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="搜索事项、成员…"
        />
      </label>
      <Select value={kind} onValueChange={onKind}>
        <SelectTrigger className="w-32" aria-label="动态类型">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {["全部类型", "客户询价", "知识文档", "员工培训"].map((x) => (
            <SelectItem key={x} value={x}>
              {x}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Inbox size={28} />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}
export function DataTable({
  rows,
  onDetail,
}: {
  rows: Activity[];
  onDetail: (a: Activity) => void;
}) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>事项</th>
            <th>类型</th>
            <th>操作人</th>
            <th>时间</th>
            <th>状态</th>
            <th className="text-right">操作</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td>
                <div className="activity-title">
                  <span
                    className={`activity-icon ${a.kind === "员工培训" ? "tone-success" : a.kind === "知识文档" ? "tone-violet" : "tone-primary"}`}
                  >
                    <FileText size={16} />
                  </span>
                  <span>
                    {a.title}
                    <small>{a.id}</small>
                  </span>
                </div>
              </td>
              <td>{a.kind}</td>
              <td>
                <span className="person">
                  <i>{a.initials}</i>
                  {a.person}
                </span>
              </td>
              <td>{a.time}</td>
              <td>
                <StatusTag status={a.status} />
              </td>
              <td className="text-right">
                <Button variant="link" size="sm" onClick={() => onDetail(a)}>
                  查看
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <EmptyState title="暂无匹配的动态" description="请尝试其他关键词或类型。" />
      )}
    </div>
  );
}
export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            确认
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
export function DetailDrawer({
  activity,
  onClose,
}: {
  activity: Activity | null;
  onClose: () => void;
}) {
  return (
    <Sheet
      open={Boolean(activity)}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>事项详情</SheetTitle>
          <SheetDescription>演示数据 · 不包含真实业务信息</SheetDescription>
        </SheetHeader>
        {activity && (
          <div className="detail-content">
            <StatusTag status={activity.status} />
            <h2>{activity.title}</h2>
            <dl>
              {[
                ["编号", activity.id],
                ["事项类型", activity.kind],
                ["操作人", activity.person],
                ["更新时间", activity.time],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="demo-note">
              此记录仅用于展示工作台流程，未执行审批、知识检索或 AI 处理。
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
