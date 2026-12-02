export type ActivityStatus = "待审批" | "已完成" | "进行中";
export interface Activity {
  id: string;
  title: string;
  kind: string;
  person: string;
  initials: string;
  time: string;
  status: ActivityStatus;
}
export interface WorkspacePage {
  path:
    | "/"
    | "/inquiries"
    | "/inquiry-history"
    | "/products"
    | "/approvals"
    | "/knowledge"
    | "/documents"
    | "/courses"
    | "/learning-history"
    | "/settings";
  title: string;
  group: string;
  description: string;
}
