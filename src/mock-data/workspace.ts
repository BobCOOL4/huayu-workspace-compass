import type { Activity, WorkspacePage } from "@/types/workspace";
export const pages: WorkspacePage[] = [
  { path: "/", title: "企业工作台", group: "工作空间", description: "企业业务与团队协作概览" },
  {
    path: "/inquiries",
    title: "询价工作台",
    group: "AI智能询报价",
    description: "集中管理客户询价与报价协作",
  },
  {
    path: "/inquiry-history",
    title: "询价记录",
    group: "AI智能询报价",
    description: "查看历史询价与处理记录",
  },
  {
    path: "/products",
    title: "产品与价格管理",
    group: "AI智能询报价",
    description: "管理产品目录与价格信息",
  },
  {
    path: "/approvals",
    title: "报价审批",
    group: "AI智能询报价",
    description: "查看待处理的报价审批事项",
  },
  {
    path: "/knowledge",
    title: "知识问答",
    group: "企业AI知识库",
    description: "企业知识问答工作空间",
  },
  {
    path: "/documents",
    title: "文档管理",
    group: "企业AI知识库",
    description: "企业内部文档与知识资产",
  },
  { path: "/courses", title: "培训课程", group: "AI员工培训", description: "员工培训与成长计划" },
  {
    path: "/learning-history",
    title: "学习记录",
    group: "AI员工培训",
    description: "查看团队学习进度与记录",
  },
  { path: "/settings", title: "系统管理", group: "工作空间", description: "组织设置与系统管理" },
];
export const activities: Activity[] = [
  {
    id: "INQ-20261202-008",
    title: "华东客户年度采购询价",
    kind: "客户询价",
    person: "张明",
    initials: "张",
    time: "今天 10:42",
    status: "待审批",
  },
  {
    id: "DOC-20261202-003",
    title: "客户服务流程手册已更新",
    kind: "知识文档",
    person: "李晓",
    initials: "李",
    time: "今天 10:18",
    status: "已完成",
  },
  {
    id: "TRN-20261202-006",
    title: "新员工企业文化培训",
    kind: "员工培训",
    person: "王芳",
    initials: "王",
    time: "今天 09:56",
    status: "进行中",
  },
  {
    id: "INQ-20261202-007",
    title: "客户包装需求询价",
    kind: "客户询价",
    person: "陈伟",
    initials: "陈",
    time: "今天 09:35",
    status: "已完成",
  },
  {
    id: "DOC-20261202-002",
    title: "内部协作规范文档已归档",
    kind: "知识文档",
    person: "刘洋",
    initials: "刘",
    time: "今天 09:12",
    status: "已完成",
  },
];
export const tasks = [
  {
    title: "华东客户采购报价待审批",
    detail: "张明提交 · 今天 10:42",
    tag: "报价审批",
    path: "/approvals" as const,
    tone: "warning",
    due: "待处理",
  },
  {
    title: "客户服务手册待确认",
    detail: "李晓提交 · 今天 10:18",
    tag: "文档管理",
    path: "/documents" as const,
    tone: "primary",
    due: "待确认",
  },
  {
    title: "新员工培训待完成",
    detail: "企业文化与团队协作",
    tag: "员工培训",
    path: "/courses" as const,
    tone: "success",
    due: "本周到期",
  },
];
export const trendWeek = [18, 26, 22, 38, 30, 42, 36];
export const trendMonth = [12, 18, 24, 22, 34, 38, 46];
export function filterActivities(query: string, kind: string) {
  return activities.filter(
    (a) =>
      (kind === "全部类型" || a.kind === kind) &&
      `${a.title} ${a.person} ${a.id}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
}
export const demoRoles = ["管理员", "销售人员", "普通员工"] as const;
