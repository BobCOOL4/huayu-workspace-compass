import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Check, X, ClipboardCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { EmptyState } from "@/components/workspace/shared";
import {
  QuotationHeader,
  QuoteFilter,
  QuoteSearch,
  QuoteStatus,
  QuoteBreakdownView,
  QuoteAudit,
} from "@/components/quotation/shared";
import { useQuotation } from "@/components/quotation/provider";
import { formatTime, money } from "@/lib/quotation-engine";
export function ApprovalsPage() {
  const { state, busy, run, selectInquiry, error } = useQuotation();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("待审批");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [decision, setDecision] = useState<{ id: string; status: "已通过" | "已驳回" } | null>(
    null,
  );
  const [comment, setComment] = useState("");
  const rows = state.quotes
    .filter(
      (q) =>
        `${q.id}${q.customer}${q.breakdown.productName}`
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (status === "全部状态" || q.status === status),
    )
    .slice()
    .reverse();
  const detail = state.quotes.find((q) => q.id === detailId);
  const decisionQuote = state.quotes.find((q) => q.id === decision?.id);
  function openDecision(id: string, status: "已通过" | "已驳回") {
    setDecision({ id, status });
    setComment("");
  }
  async function review(e: FormEvent) {
    e.preventDefault();
    if (!decision) return;
    const success = await run(async (s) => {
      await s.reviewQuote(decision.id, decision.status, comment);
      return true;
    });
    if (success) setDecision(null);
  }
  return (
    <>
      <QuotationHeader title="报价审批" description="核对计价明细与版本，完成模拟人工审批">
        <span className="demo-pill">
          <span />
          模拟审批 · 非真实权限
        </span>
      </QuotationHeader>
      <div className="quote-summary-strip">
        <div>
          <ClipboardCheck size={20} />
          <strong>{state.quotes.filter((q) => q.status === "待审批").length}</strong>
          <span>等待审批</span>
        </div>
        <div>
          <strong>{state.quotes.filter((q) => q.status === "已通过").length}</strong>
          <span>已通过</span>
        </div>
        <div>
          <strong>{state.quotes.filter((q) => q.status === "已驳回").length}</strong>
          <span>已驳回</span>
        </div>
        <div>
          <strong>
            {money(
              state.quotes
                .filter((q) => q.status === "待审批")
                .reduce((n, q) => n + q.breakdown.totalCents, 0),
            )}
          </strong>
          <span>待审批总金额</span>
        </div>
      </div>
      <section className="data-panel quote-records">
        <div className="quote-table-toolbar">
          <QuoteSearch
            label="搜索报价"
            value={query}
            onChange={setQuery}
            placeholder="搜索报价编号、客户或产品…"
          />
          <QuoteFilter
            label="报价状态筛选"
            value={status}
            onChange={setStatus}
            options={["待审批", "全部状态", "已通过", "已驳回", "草稿", "已作废"]}
          />
        </div>
        <div className="table-scroll">
          <table className="data-table quotation-table">
            <thead>
              <tr>
                <th>报价编号 / 客户</th>
                <th>产品 / 数量</th>
                <th>商品金额</th>
                <th>折扣 / 附加费用</th>
                <th>总金额</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((q) => (
                <tr key={q.id}>
                  <td>
                    <Button variant="link" onClick={() => setDetailId(q.id)}>
                      {q.id}
                    </Button>
                    <small>{q.customer}</small>
                  </td>
                  <td>
                    {q.breakdown.productName}
                    <small>
                      {q.breakdown.quantity} {q.breakdown.unit} · {q.breakdown.priceVersionId}
                    </small>
                  </td>
                  <td>{money(q.breakdown.subtotalCents)}</td>
                  <td>
                    −{money(q.breakdown.discountCents)}（{q.breakdown.discountBps / 100}%）
                    <small>附加：+{money(q.breakdown.extraFeeCents)}</small>
                  </td>
                  <td>
                    <strong>{money(q.breakdown.totalCents)}</strong>
                  </td>
                  <td>
                    <QuoteStatus status={q.status} />
                  </td>
                  <td>
                    <div className="flex gap-3">
                      <Button variant="link" onClick={() => setDetailId(q.id)}>
                        详情
                      </Button>
                      {q.status === "待审批" && (
                        <>
                          <Button
                            variant="link"
                            disabled={busy}
                            onClick={() => openDecision(q.id, "已通过")}
                          >
                            通过
                          </Button>
                          <Button
                            variant="link"
                            disabled={busy}
                            onClick={() => openDecision(q.id, "已驳回")}
                          >
                            驳回
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <EmptyState
            title={status === "待审批" ? "暂无待审批报价" : "暂无匹配的报价"}
            description="可从询价工作台计算报价并提交，或调整筛选条件。"
          />
        )}
        <div className="table-footer">共 {rows.length} 份报价 · 审批结果同步到询价记录</div>
      </section>
      <Sheet
        open={Boolean(detailId)}
        onOpenChange={(v) => {
          if (!v) setDetailId(null);
        }}
      >
        <SheetContent className="quotation-drawer">
          <SheetHeader>
            <SheetTitle>报价详情</SheetTitle>
            <SheetDescription>{detail?.id} · DEMO 计价快照</SheetDescription>
          </SheetHeader>
          {detail && (
            <>
              <div className="detail-summary">
                <QuoteStatus status={detail.status} />
                <h2>{detail.customer}</h2>
                <p>创建于 {formatTime(detail.createdAt)} UTC</p>
              </div>
              <QuoteBreakdownView breakdown={detail.breakdown} />
              <QuoteAudit quote={detail} />
              <div className="approval-drawer-actions">
                {detail.status === "待审批" && (
                  <>
                    <Button disabled={busy} onClick={() => openDecision(detail.id, "已通过")}>
                      <Check />
                      通过报价
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => openDecision(detail.id, "已驳回")}
                    >
                      <X />
                      驳回报价
                    </Button>
                  </>
                )}
                <Button variant="link" asChild>
                  <Link
                    to="/inquiries"
                    onClick={() => {
                      selectInquiry(detail.inquiryId);
                      setDetailId(null);
                    }}
                  >
                    查看关联询价
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <Dialog
        open={Boolean(decision)}
        onOpenChange={(v) => {
          if (!v) setDecision(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{decision?.status === "已通过" ? "确认通过报价" : "驳回报价"}</DialogTitle>
            <DialogDescription>
              {decisionQuote?.id} · {decisionQuote ? money(decisionQuote.breakdown.totalCents) : ""}{" "}
              · 所有审批仅为演示
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={review}>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            <label className="quotation-field">
              <span>审批意见 *</span>
              <Textarea
                autoFocus
                aria-label="审批意见"
                required
                value={comment}
                maxLength={500}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  decision?.status === "已通过"
                    ? "填写核对结果与批准意见…"
                    : "填写驳回原因，销售人员可修订后重新提交…"
                }
              />
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDecision(null)}>
                取消
              </Button>
              <Button type="submit" disabled={busy || !comment.trim()}>
                {busy ? "处理中…" : decision?.status === "已通过" ? "确认通过" : "确认驳回"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
