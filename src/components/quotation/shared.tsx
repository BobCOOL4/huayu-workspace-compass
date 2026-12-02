import type { ReactNode } from "react";
import { AlertCircle, X, FileCheck2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { PageHeader } from "@/components/workspace/shared";
import { useQuotation } from "@/components/quotation/provider";
import { formatTime, money } from "@/lib/quotation-engine";
import { inquiryStatus } from "@/lib/quotation-service";
import type { Inquiry, Quote, QuoteBreakdown } from "@/types/quotation";
export function QuotationHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const { error, clearError } = useQuotation();
  return (
    <>
      <PageHeader title={title} description={description}>
        {children}
      </PageHeader>
      <div className="quotation-demo">
        <span className="demo-pill">
          <span />
          DEMO 数据
        </span>
        <span>仅限虚构包装产品 · 本次会话有效，刷新恢复初始数据</span>
      </div>
      {error && (
        <div role="alert" className="quotation-alert">
          <AlertCircle size={17} />
          <span>{error}</span>
          <Button variant="ghost" size="icon" aria-label="关闭操作提示" onClick={clearError}>
            <X size={15} />
          </Button>
        </div>
      )}
    </>
  );
}
export function QuoteStatus({ status }: { status: string }) {
  return (
    <span
      className={`status-tag ${status === "已通过" || status === "启用" || status === "当前有效" ? "status-success" : status === "已驳回" || status === "已作废" || status === "停用" || status === "已失效" ? "status-error" : status === "待审批" || status === "待补充" ? "status-warning" : "status-primary"}`}
    >
      <i />
      {status}
    </span>
  );
}
export function QuoteFilter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="quote-filter" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((x) => (
          <SelectItem value={x} key={x}>
            {x}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function QuoteBreakdownView({ breakdown: b }: { breakdown: QuoteBreakdown }) {
  return (
    <div className="quote-breakdown">
      <div className="quote-product-line">
        <FileCheck2 size={19} />
        <div>
          <strong>{b.productName}</strong>
          <small>
            {b.productId} · {b.quantity} {b.unit}
          </small>
        </div>
      </div>
      <dl>
        <div>
          <dt>基础单价</dt>
          <dd>
            {money(b.unitPriceCents)} / {b.unit}
          </dd>
        </div>
        <div>
          <dt>商品金额（单价 × 数量）</dt>
          <dd>{money(b.subtotalCents)}</dd>
        </div>
        <div>
          <dt>折扣减免（{b.discountBps / 100}%）</dt>
          <dd>− {money(b.discountCents)}</dd>
        </div>
        <div>
          <dt>附加费用</dt>
          <dd>+ {money(b.extraFeeCents)}</dd>
        </div>
        <div className="quote-total">
          <dt>报价总金额</dt>
          <dd>{money(b.totalCents)}</dd>
        </div>
      </dl>
      <div className="version-stamp">
        <span>价格版本</span>
        <strong>{b.priceVersionId}</strong>
        <span>计价时间：{formatTime(b.calculatedAt)} UTC</span>
        <span>
          版本有效期：{formatTime(b.effectiveFrom)} 至 {formatTime(b.effectiveTo)}{" "}
          UTC（不含结束时刻）
        </span>
      </div>
    </div>
  );
}
export function QuoteAudit({ quote }: { quote: Quote }) {
  return (
    <div className="quote-audit">
      <h3>审批记录</h3>
      {quote.review ? (
        <>
          <div className="flex items-center gap-2">
            <QuoteStatus status={quote.status} />
            <span>{quote.review.reviewer}</span>
          </div>
          <p>{quote.review.comment}</p>
          <small>{formatTime(quote.review.reviewedAt)} UTC</small>
        </>
      ) : (
        <p>
          {quote.status === "待审批"
            ? "已提交，等待人工审批。"
            : quote.status === "已作废"
              ? "参数修订后已作废，保留计价快照。"
              : "草稿尚未提交审批。"}
        </p>
      )}
    </div>
  );
}
export function InquiryDetail({
  inquiryId,
  onClose,
}: {
  inquiryId: string | null;
  onClose: () => void;
}) {
  const { state, selectInquiry } = useQuotation();
  const inquiry = state.inquiries.find((i) => i.id === inquiryId);
  const quotes = state.quotes.filter((q) => q.inquiryId === inquiryId);
  return (
    <Sheet
      open={Boolean(inquiryId)}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <SheetContent className="quotation-drawer">
        <SheetHeader>
          <SheetTitle>完整询价过程</SheetTitle>
          <SheetDescription>{inquiry?.id} · DEMO 数据</SheetDescription>
        </SheetHeader>
        {inquiry && (
          <>
            <div className="detail-summary">
              <QuoteStatus status={inquiryStatus(inquiry, state.quotes)} />
              <h2>{inquiry.params.customer || "未填写客户"}</h2>
              <p>
                {inquiry.params.productName || "未填写产品"} · {inquiry.params.quantity ?? "—"}{" "}
                {inquiry.params.unit}
              </p>
              <Button variant="outline" asChild>
                <Link
                  to="/inquiries"
                  onClick={() => {
                    selectInquiry(inquiry.id);
                    onClose();
                  }}
                >
                  打开询价工作台
                </Link>
              </Button>
            </div>
            <h3 className="quote-section-title">对话与操作记录</h3>
            <MessageHistory inquiry={inquiry} />
            <h3 className="quote-section-title">报价与历史版本</h3>
            {quotes.length ? (
              quotes
                .slice()
                .reverse()
                .map((q) => (
                  <div className="quote-history-item" key={q.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong>{q.id}</strong>
                      <QuoteStatus status={q.status} />
                    </div>
                    <QuoteBreakdownView breakdown={q.breakdown} />
                    <QuoteAudit quote={q} />
                  </div>
                ))
            ) : (
              <p className="text-muted-foreground text-sm">尚未生成报价</p>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
export function MessageHistory({ inquiry }: { inquiry: Inquiry }) {
  return (
    <div className="message-history">
      {inquiry.messages.map((m) => (
        <article
          key={m.id}
          className={`conversation-message ${m.role === "customer" ? "message-customer" : "message-system"}`}
        >
          <div className="message-meta">
            <span>{m.role === "customer" ? "客户询价" : "演示助手 · 规则解析"}</span>
            <time>{formatTime(m.createdAt).slice(11)} UTC</time>
          </div>
          <p>{m.text}</p>
        </article>
      ))}
    </div>
  );
}
export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="quotation-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function QuoteSearch({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <Input
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="quote-search"
    />
  );
}
