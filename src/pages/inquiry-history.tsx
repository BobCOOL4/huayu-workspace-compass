import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/workspace/shared";
import {
  QuotationHeader,
  QuoteFilter,
  QuoteSearch,
  QuoteStatus,
  InquiryDetail,
} from "@/components/quotation/shared";
import { useQuotation } from "@/components/quotation/provider";
import { inquiryStatus } from "@/lib/quotation-service";
import { formatTime, money } from "@/lib/quotation-engine";
export function InquiryHistoryPage() {
  const { state } = useQuotation();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("全部状态");
  const [detail, setDetail] = useState<string | null>(null);
  const rows = state.inquiries.filter(
    (i) =>
      `${i.id}${i.params.customer}${i.params.productName}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (status === "全部状态" || inquiryStatus(i, state.quotes) === status),
  );
  return (
    <>
      <QuotationHeader title="询价记录" description="客户需求、处理进度与完整报价过程">
        <Button asChild>
          <Link to="/inquiries">
            <Plus />
            前往询价工作台
          </Link>
        </Button>
      </QuotationHeader>
      <div className="quote-summary-strip">
        <div>
          <MessagesSquare size={20} />
          <strong>{state.inquiries.length}</strong>
          <span>全部询价</span>
        </div>
        <div>
          <strong>
            {state.inquiries.filter((i) => inquiryStatus(i, state.quotes) === "待审批").length}
          </strong>
          <span>等待审批</span>
        </div>
        <div>
          <strong>
            {state.inquiries.filter((i) => inquiryStatus(i, state.quotes) === "已通过").length}
          </strong>
          <span>已通过报价</span>
        </div>
        <div>
          <strong>
            {state.inquiries.filter((i) => inquiryStatus(i, state.quotes) === "待补充").length}
          </strong>
          <span>待补充参数</span>
        </div>
      </div>
      <section className="data-panel quote-records">
        <div className="quote-table-toolbar">
          <QuoteSearch
            label="搜索询价记录"
            value={query}
            onChange={setQuery}
            placeholder="搜索询价编号、客户或产品…"
          />
          <QuoteFilter
            label="询价状态筛选"
            value={status}
            onChange={setStatus}
            options={[
              "全部状态",
              "待补充",
              "待匹配",
              "已匹配",
              "草稿",
              "待审批",
              "已通过",
              "已驳回",
            ]}
          />
        </div>
        <div className="table-scroll">
          <table className="data-table quotation-table">
            <thead>
              <tr>
                <th>询价编号 / 客户</th>
                <th>产品需求</th>
                <th>数量</th>
                <th>创建时间（UTC）</th>
                <th>报价总金额</th>
                <th>处理状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => {
                const q = state.quotes.find((q) => q.id === i.quoteId);
                return (
                  <tr key={i.id}>
                    <td>
                      <Button variant="link" onClick={() => setDetail(i.id)}>
                        {i.id}
                      </Button>
                      <small>{i.params.customer || "待填写客户"}</small>
                    </td>
                    <td>{i.params.productName || "—"}</td>
                    <td>
                      {i.params.quantity ?? "—"} {i.params.unit}
                    </td>
                    <td>{formatTime(i.createdAt)}</td>
                    <td>{q ? money(q.breakdown.totalCents) : "—"}</td>
                    <td>
                      <QuoteStatus status={inquiryStatus(i, state.quotes)} />
                    </td>
                    <td>
                      <Button variant="link" onClick={() => setDetail(i.id)}>
                        查看过程
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <EmptyState title="暂无匹配的询价记录" description="请调整搜索关键词或处理状态。" />
        )}
        <div className="table-footer">共 {rows.length} 条记录 · DEMO 数据</div>
      </section>
      <InquiryDetail inquiryId={detail} onClose={() => setDetail(null)} />
    </>
  );
}
