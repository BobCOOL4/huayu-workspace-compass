import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  MessagesSquare,
  BookOpen,
  GraduationCap,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  PanelLeft,
  Search,
  Bell,
  Building2,
  Sparkles,
  ArrowUpRight,
  Globe,
  CircleHelp,
} from "lucide-react";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmationDialog } from "@/components/workspace/shared";
import { pages, demoRoles } from "@/mock-data/workspace";
const groups = [
  { title: "AI智能询报价", icon: MessagesSquare },
  { title: "企业AI知识库", icon: BookOpen },
  { title: "AI员工培训", icon: GraduationCap },
];
export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = pages.find((p) => p.path === pathname) ?? pages[0];
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(max-width:700px)").matches) setCollapsed(true);
  }, []);
  const [closed, setClosed] = useState<string[]>([]);
  const [role, setRole] = useState("管理员");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [read, setRead] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  return (
    <div className={`workspace ${collapsed ? "sidebar-collapsed" : ""}`}>
      <aside className="workspace-sidebar">
        <Link to="/" className="brand">
          <span className="brand-symbol">
            <Sparkles size={23} />
          </span>
          {!collapsed && (
            <span>
              Firework <b>AI</b>
              <small>企业智能工作空间</small>
            </span>
          )}
        </Link>
        <div className="workspace-label">{!collapsed && "工作空间"}</div>
        <nav aria-label="主导航">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="nav-item"
            activeProps={{ className: "nav-item active" }}
            title="企业工作台"
          >
            <LayoutDashboard size={19} />
            {!collapsed && <span>企业工作台</span>}
          </Link>
          {groups.map((g) => {
            const items = pages.filter((p) => p.group === g.title);
            const expanded = !closed.includes(g.title);
            return (
              <div className="nav-group" key={g.title}>
                <Button
                  variant="sidebar"
                  className="nav-item group-toggle"
                  title={g.title}
                  onClick={() => {
                    if (collapsed) setCollapsed(false);
                    setClosed((s) =>
                      s.includes(g.title) ? s.filter((x) => x !== g.title) : [...s, g.title],
                    );
                  }}
                >
                  <g.icon size={19} />
                  {!collapsed && (
                    <>
                      <span>{g.title}</span>
                      {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </>
                  )}
                </Button>
                {!collapsed && expanded && (
                  <div className="nav-children">
                    {items.map((p) => (
                      <Link
                        key={p.path}
                        to={p.path}
                        className="nav-child"
                        activeProps={{ className: "nav-child active" }}
                      >
                        <span className="nav-dot" />
                        {p.title}
                        {p.path === "/approvals" && <span className="nav-count">8</span>}
                      </Link>
                    ))}
                  </div>
                )}
                {collapsed &&
                  items.map((p) => (
                    <Link
                      key={p.path}
                      to={p.path}
                      title={p.title}
                      aria-label={p.title}
                      className="nav-mini"
                      activeProps={{ className: "nav-mini active" }}
                    >
                      <span className="nav-dot" />
                    </Link>
                  ))}
              </div>
            );
          })}
          <div className="nav-divider" />
          <Link
            to="/settings"
            className="nav-item"
            activeProps={{ className: "nav-item active" }}
            title="系统管理"
          >
            <Settings size={19} />
            {!collapsed && <span>系统管理</span>}
          </Link>
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && (
            <div className="edition">
              <span className="edition-icon">
                <Building2 size={18} />
              </span>
              <div>
                企业演示空间
                <small>
                  <i />
                  演示环境 · 模拟数据
                </small>
              </div>
            </div>
          )}
          <div className="sidebar-tools">
            <Button
              variant="sidebar"
              size="icon"
              title={collapsed ? "展开侧边栏" : "收起侧边栏"}
              aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <PanelLeft /> : <ChevronsLeft />}
            </Button>
            {!collapsed && (
              <Button variant="sidebar" size="sm" onClick={() => setInfo("帮助中心")}>
                <CircleHelp />
                帮助中心
                <ArrowUpRight size={13} />
              </Button>
            )}
          </div>
        </div>
      </aside>
      <div className="workspace-body">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(!collapsed)}
              aria-label="切换侧边栏"
            >
              <PanelLeft size={17} />
            </Button>
            <span>工作空间</span>
            <ChevronRight size={13} />
            <strong>{current?.title}</strong>
          </div>
          <div className="topbar-actions">
            <label className="global-search">
              <Search size={16} />
              <input
                aria-label="全局搜索"
                placeholder="搜索工作空间…"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
              />
            </label>
            <Button
              variant="ghost"
              size="icon"
              title="通知"
              aria-label="通知"
              className="notification-button"
              onClick={() => setNotifications(true)}
            >
              <Bell />
              {!read && <i />}
            </Button>
            <span className="topbar-divider" />
            <span className="organization">
              <Building2 size={16} />
              家族制造企业（模拟）
            </span>
            <div className="user-avatar">安</div>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="role-selector" aria-label="演示角色切换">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {demoRoles.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}（模拟）
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </header>
        <main className="main-content">{children}</main>
        <footer className="workspace-footer">
          <span>
            © 2026 Firework AI Workspace<span className="footer-divider">|</span>企业内部演示环境
          </span>
          <div>
            <span className="demo-dot" />
            所有数据均为模拟数据<span className="footer-divider">|</span>
            <Globe size={13} />
            <Button
              variant="link"
              size="sm"
              title="当前语言：简体中文"
              onClick={() => setInfo("语言设置")}
            >
              中文
            </Button>
            <span>/</span>
            <Button variant="ghost" size="sm" onClick={() => setInfo("语言设置")}>
              EN
            </Button>
          </div>
        </footer>
      </div>
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>搜索工作空间</DialogTitle>
            <DialogDescription>搜索页面与业务模块</DialogDescription>
          </DialogHeader>
          <label className="search-field">
            <Search size={17} />
            <input
              autoFocus
              aria-label="搜索页面"
              placeholder="输入页面名称…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="search-results">
            {pages
              .filter((p) => `${p.title}${p.group}`.includes(query))
              .map((p) => (
                <Button key={p.path} variant="ghost" asChild>
                  <Link to={p.path} onClick={() => setSearchOpen(false)}>
                    {p.title}
                    <ChevronRight size={16} />
                  </Link>
                </Button>
              ))}
            {pages.filter((p) => `${p.title}${p.group}`.includes(query)).length === 0 && (
              <p className="text-muted-foreground text-sm">没有匹配的页面</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              通知中心 {!read && <span className="text-primary text-sm">3 条未读</span>}
            </DialogTitle>
            <DialogDescription>模拟通知 · 不会发送真实消息</DialogDescription>
          </DialogHeader>
          {["您有 8 条报价等待审批", "客户服务流程手册已更新", "本周员工培训即将到期"].map(
            (n, i) => (
              <div className="notification-row" key={n}>
                <span className={read ? "read-dot" : "demo-dot"} />
                <div>
                  {n}
                  <small>今天 {10 - i}:00</small>
                </div>
              </div>
            ),
          )}
          <Button variant="outline" disabled={read} onClick={() => setConfirm(true)}>
            {read ? "全部已读" : "全部标为已读"}
          </Button>
        </DialogContent>
      </Dialog>
      <ConfirmationDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="将全部通知标为已读？"
        description="此操作仅更新本次演示中的通知状态。"
        onConfirm={() => setRead(true)}
      />
      <Dialog
        open={Boolean(info)}
        onOpenChange={(v) => {
          if (!v) setInfo(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{info}</DialogTitle>
            <DialogDescription>
              {info === "语言设置"
                ? "当前版本使用简体中文。英文界面将在后续版本开放。"
                : "当前为交互演示版本。如需协助，请联系企业内部管理员。"}
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setInfo(null)}>知道了</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
