import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  FileCheck2,
  FileText,
  GraduationCap,
  MessagesSquare,
  Plus,
  BookOpen,
  Clock3,
  Download,
  Info,
  ClipboardCheck,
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
  KpiCard,
  PageHeader,
  SearchFilterBar,
  DataTable,
  DetailDrawer,
} from "@/components/workspace/shared";
import { filterActivities, tasks, trendWeek, trendMonth } from "@/mock-data/workspace";
import type { Activity } from "@/types/workspace";
function TrendChart({ period }: { period: string }) {
  const values = period === "本周" ? trendWeek : trendMonth;
  const labels =
    period === "本周"
      ? ["11/26", "11/27", "11/28", "11/29", "11/30", "12/01", "12/02"]
      : ["11/02", "11/07", "11/12", "11/17", "11/22", "11/27", "12/02"];
  const points = values.map((v, i) => `${55 + i * 89},${190 - v * 3.2}`).join(" ");
  const quotation = values.map((v, i) => `${55 + i * 89},${190 - (v - 8) * 2.8}`).join(" ");
  return (
    <div className="trend-chart">
      <svg
        viewBox="0 0 650 225"
        role="img"
        aria-label={`${period}业务趋势图：询价数量和完成报价，演示数据`}
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="chart-fill-top" />
            <stop offset="100%" className="chart-fill-bottom" />
          </linearGradient>
        </defs>
        {[0, 10, 20, 30, 40, 50].map((v) => (
          <g key={v}>
            <line x1="55" x2="605" y1={190 - v * 3.2} y2={190 - v * 3.2} className="chart-grid" />
            <text x="29" y={194 - v * 3.2} className="chart-label" textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <polygon points={`55,190 ${points} 589,190`} fill="url(#chart-fill)" />
        <polyline points={quotation} className="chart-secondary" />
        <polyline points={points} className="chart-primary" />
        {values.map((v, i) => (
          <circle key={i} cx={55 + i * 89} cy={190 - v * 3.2} r="3.5" className="chart-point">
            <title>{`${labels[i]}：${v} 条询价（演示数据）`}</title>
          </circle>
        ))}
        {labels.map((l, i) => (
          <text key={l} x={55 + i * 89} y="217" className="chart-label" textAnchor="middle">
            {l}
          </text>
        ))}
      </svg>
    </div>
  );
}
export function Dashboard() {
  const [period, setPeriod] = useState("本周");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("全部类型");
  const [detail, setDetail] = useState<Activity | null>(null);
  const rows = filterActivities(query, kind);
  function exportData() {
    const csv =
      "\uFEFF事项,类型,操作人,时间,状态\n" +
      rows.map((a) => [a.title, a.kind, a.person, a.time, a.status].join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "近期动态_演示数据.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <PageHeader title="企业工作台" description="欢迎回来，安然。这里是您的企业业务概览。">
        <span className="demo-pill">
          <span />
          演示数据
        </span>
        <span className="date-display">
          <CalendarDays size={15} />
          2026年12月2日，星期三
        </span>
      </PageHeader>
      <div className="demo-banner">
        <Info size={16} />
        <span>当前为企业演示工作空间，所有业务数据均为模拟数据，不涉及真实生产或交易。</span>
        <span className="banner-label">DEMO</span>
      </div>
      <section className="kpi-grid" aria-label="业务指标（演示数据）">
        <KpiCard
          title="今日询价"
          value="24"
          unit="条"
          change="12.5%"
          description="较昨日"
          icon={<MessagesSquare size={20} />}
          tone="primary"
        />
        <KpiCard
          title="待审批报价"
          value="8"
          unit="条"
          change="2 条"
          description="较昨日新增"
          icon={<FileCheck2 size={20} />}
          tone="warning"
        />
        <KpiCard
          title="知识文档"
          value="156"
          unit="份"
          change="6 份"
          description="本周新增"
          icon={<BookOpen size={20} />}
          tone="violet"
        />
        <KpiCard
          title="培训完成率"
          value="87.5"
          unit="%"
          change="5.2%"
          description="较上周"
          icon={<GraduationCap size={21} />}
          tone="success"
        />
      </section>
      <div className="dashboard-middle">
        <section className="data-panel trend-panel">
          <div className="panel-heading">
            <div>
              <h2>
                业务趋势<span className="subtle-label">演示数据</span>
              </h2>
              <p>询价与报价处理情况</p>
            </div>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-24" aria-label="趋势时间范围">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="本周">本周</SelectItem>
                <SelectItem value="近30天">近30天</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="chart-summary">
            <div>
              <strong>
                {period === "本周" ? "212" : "194"}
                <small>条</small>
              </strong>
              <span>累计询价</span>
            </div>
            <div>
              <strong>
                {period === "本周" ? "156" : "138"}
                <small>条</small>
              </strong>
              <span>完成报价</span>
            </div>
            <div className="chart-legend">
              <span>
                <i className="legend-primary" />
                询价数量
              </span>
              <span>
                <i className="legend-secondary" />
                完成报价
              </span>
            </div>
          </div>
          <TrendChart period={period} />
        </section>
        <section className="data-panel tasks-panel">
          <div className="panel-heading">
            <h2>
              待办事项<span className="task-count">3</span>
            </h2>
            <Button variant="link" size="sm" asChild>
              <Link to="/approvals">
                查看全部
                <ArrowRight size={14} />
              </Link>
            </Button>
          </div>
          <div className="task-list">
            {tasks.map((t) => (
              <Link key={t.title} to={t.path} className="task-item">
                <span className={`task-icon tone-${t.tone}`}>
                  {t.tone === "warning" ? (
                    <ClipboardCheck size={18} />
                  ) : t.tone === "primary" ? (
                    <FileText size={18} />
                  ) : (
                    <GraduationCap size={18} />
                  )}
                </span>
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.detail}</p>
                  <span className={`task-type text-${t.tone}`}>{t.tag}</span>
                </div>
                <ChevronDown className="task-arrow" size={15} />
              </Link>
            ))}
          </div>
          <div className="tasks-footer">
            <Clock3 size={14} />
            <span>及时处理待办，让协作更高效</span>
          </div>
        </section>
      </div>
      <section className="data-panel activities-panel">
        <div className="panel-heading">
          <div>
            <h2>
              近期动态<span className="subtle-label">演示数据</span>
            </h2>
            <p>团队最新业务与协作记录</p>
          </div>
          <Button variant="outline" size="sm" onClick={exportData}>
            <Download size={14} />
            导出记录
          </Button>
        </div>
        <SearchFilterBar query={query} onQuery={setQuery} kind={kind} onKind={setKind} />
        <DataTable rows={rows} onDetail={setDetail} />
        <div className="table-footer">
          <span>共 {rows.length} 条记录</span>
          <Button variant="link" size="sm" asChild>
            <Link to="/inquiry-history">
              查看全部动态
              <ArrowRight size={14} />
            </Link>
          </Button>
        </div>
      </section>
      <section className="quick-section">
        <div className="section-heading">
          <h2>快捷入口</h2>
          <span>常用业务，一键直达</span>
        </div>
        <div className="quick-grid">
          {[
            {
              title: "发起客户询价",
              sub: "创建新的客户询价",
              path: "/inquiries" as const,
              icon: Plus,
              tone: "primary",
            },
            {
              title: "查找企业知识",
              sub: "访问企业知识工作空间",
              path: "/knowledge" as const,
              icon: BookOpen,
              tone: "violet",
            },
            {
              title: "开始员工培训",
              sub: "查看课程与培训计划",
              path: "/courses" as const,
              icon: GraduationCap,
              tone: "success",
            },
            {
              title: "管理企业文档",
              sub: "查看与整理知识文档",
              path: "/documents" as const,
              icon: FileText,
              tone: "warning",
            },
          ].map((q) => (
            <Link to={q.path} key={q.title} className="quick-link">
              <span className={`quick-icon tone-${q.tone}`}>
                <q.icon size={20} />
              </span>
              <div>
                <h3>{q.title}</h3>
                <p>{q.sub}</p>
              </div>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      </section>
      <DetailDrawer activity={detail} onClose={() => setDetail(null)} />
    </>
  );
}
