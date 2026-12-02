import { useState, useEffect, useRef, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Send,
  MessagesSquare,
  ArrowRight,
  CheckCircle2,
  SearchCheck,
  Calculator,
  History,
  LockKeyhole,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useQuotation } from "@/components/quotation/provider";
import {
  FormField,
  MessageHistory,
  QuotationHeader,
  QuoteBreakdownView,
  QuoteStatus,
  QuoteAudit,
} from "@/components/quotation/shared";
import { inquiryExamples } from "@/mock-data/quotation";
import { decimalToInteger, missingParams, matchProduct } from "@/lib/quotation-engine";
import { inquiryStatus } from "@/lib/quotation-service";
import type { Inquiry, InquiryParams } from "@/types/quotation";
function ParamsForm({
  inquiry,
  locked,
  onDirty,
}: {
  inquiry: Inquiry;
  locked: boolean;
  onDirty: (dirty: boolean) => void;
}) {
  const { state, busy, run } = useQuotation();
  const [params, setParams] = useState({ ...inquiry.params });
  const [discount, setDiscount] = useState(String(inquiry.params.discountBps / 100));
  const [fee, setFee] = useState(String(inquiry.params.extraFeeCents / 100));
  const [error, setError] = useState("");
  useEffect(() => {
    const changed =
      JSON.stringify(params) !== JSON.stringify(inquiry.params) ||
      discount !== String(inquiry.params.discountBps / 100) ||
      fee !== String(inquiry.params.extraFeeCents / 100);
    onDirty(changed);
  }, [params, discount, fee, inquiry.params, onDirty]);
  function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const updated = {
        ...params,
        discountBps: decimalToInteger(discount),
        extraFeeCents: decimalToInteger(fee),
      };
      setError("");
      void run((s) => s.updateParams(inquiry.id, updated));
    } catch (e) {
      setError(e instanceof Error ? e.message : "参数无效");
    }
  }
  function change<K extends keyof InquiryParams>(key: K, value: InquiryParams[K]) {
    setParams((p) => ({ ...p, [key]: value }));
  }
  return (
    <form className="params-form" onSubmit={submit}>
      <fieldset disabled={locked || busy}>
        <FormField label="客户名称 *">
          <Input
            aria-label="客户名称"
            value={params.customer}
            onChange={(e) => change("customer", e.target.value)}
            placeholder="客户名称（DEMO）"
            maxLength={80}
          />
        </FormField>
        <FormField label="产品名称 *">
          <Input
            aria-label="询价产品名称"
            list="demo-products"
            value={params.productName}
            onChange={(e) => change("productName", e.target.value)}
            placeholder="选择或输入演示产品"
            maxLength={80}
          />
          <datalist id="demo-products">
            {state.products.map((p) => (
              <option key={p.id} value={p.name} />
            ))}
          </datalist>
        </FormField>
        <div className="params-row">
          <FormField label="数量 *">
            <Input
              aria-label="询价数量"
              type="number"
              min="1"
              step="1"
              value={params.quantity ?? ""}
              onChange={(e) =>
                change("quantity", e.target.value === "" ? null : Number(e.target.value))
              }
            />
          </FormField>
          <FormField label="计价单位 *">
            <Input
              aria-label="询价单位"
              value={params.unit}
              onChange={(e) => change("unit", e.target.value)}
              placeholder="个 / 套 / 件"
            />
          </FormField>
        </div>
        <div className="params-row">
          <FormField label="折扣比例（%）">
            <Input
              aria-label="折扣比例"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </FormField>
          <FormField label="附加费用（元）">
            <Input
              aria-label="附加费用"
              type="number"
              min="0"
              step="0.01"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
            />
          </FormField>
        </div>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <Button variant="outline" type="submit" className="w-full">
          <CheckCircle2 />
          确认参数
        </Button>
      </fieldset>
    </form>
  );
}
export function InquiriesPage() {
  const { state, activeId, selectInquiry, busy, run } = useQuotation();
  const inquiry = state.inquiries.find((i) => i.id === activeId) ?? state.inquiries[0];
  const [text, setText] = useState("");
  const [historyQuery, setHistoryQuery] = useState("");
  const [dirty, setDirty] = useState(false);
  const end = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [inquiry?.id, inquiry?.messages.length]);
  const quote = state.quotes.find((q) => q.id === inquiry?.quoteId);
  const locked = Boolean(quote && quote.status !== "草稿");
  const missing = inquiry ? missingParams(inquiry.params) : [];
  let matchError = "";
  if (inquiry && missing.length === 0) {
    try {
      matchProduct(inquiry.params, state.products, state.asOf);
    } catch (e) {
      matchError = e instanceof Error ? e.message : "";
    }
  }
  async function create() {
    const id = await run((s) => s.createInquiry());
    if (id) {
      selectInquiry(id);
      setText("");
    }
  }
  async function send(value: string) {
    if (!inquiry || locked) return;
    await run((s) => s.parseInquiry(inquiry.id, value));
    setText("");
  }
  return (
    <>
      <QuotationHeader
        title="询价工作台"
        description="客户需求、产品匹配与报价审批的一站式工作空间"
      >
        <Button onClick={create} disabled={busy}>
          <Plus />
          新建询价
        </Button>
      </QuotationHeader>
      <div className="inquiry-workspace">
        <aside className="inquiry-history-pane">
          <div className="inquiry-pane-heading">
            <h2>
              <History size={16} />
              历史询价
            </h2>
            <span>{state.inquiries.length}</span>
          </div>
          <Input
            aria-label="搜索历史询价"
            placeholder="搜索客户、编号…"
            value={historyQuery}
            onChange={(e) => setHistoryQuery(e.target.value)}
          />
          <div className="inquiry-history-list">
            {state.inquiries
              .filter((i) => `${i.id}${i.params.customer}`.includes(historyQuery))
              .map((i) => (
                <Button
                  variant="ghost"
                  className={`inquiry-list-item ${i.id === inquiry?.id ? "selected" : ""}`}
                  key={i.id}
                  onClick={() => {
                    selectInquiry(i.id);
                    setText("");
                  }}
                >
                  <span className="inquiry-list-customer">{i.params.customer || "新建询价"}</span>
                  <small>{i.id}</small>
                  <span className="inquiry-list-bottom">
                    <span>{i.params.productName || "等待客户需求"}</span>
                    <QuoteStatus status={inquiryStatus(i, state.quotes)} />
                  </span>
                </Button>
              ))}
          </div>
          <Button variant="link" size="sm" asChild>
            <Link to="/inquiry-history">
              全部询价记录
              <ArrowRight size={14} />
            </Link>
          </Button>
        </aside>
        {inquiry && (
          <>
            <section className="conversation-pane">
              <div className="conversation-header">
                <div>
                  <h2>
                    <MessagesSquare size={18} />
                    {inquiry.params.customer || "新的客户询价"}
                  </h2>
                  <p>
                    {inquiry.id}
                    <span>·</span>仅模拟提取参数
                  </p>
                </div>
                <QuoteStatus status={inquiryStatus(inquiry, state.quotes)} />
              </div>
              <div className="conversation-scroll">
                <div className="conversation-intro">
                  <span className="conversation-avatar">
                    <MessagesSquare size={22} />
                  </span>
                  <h3>从一条客户需求开始</h3>
                  <p>虚构包装产品 · 规则解析 · 人工审批</p>
                </div>
                <div className="inquiry-examples">
                  {inquiryExamples.map((example) => (
                    <Button
                      variant="outline"
                      key={example.title}
                      disabled={locked || busy}
                      onClick={() => send(example.text)}
                    >
                      <span>
                        {example.title}
                        <small>{example.label}</small>
                      </span>
                      <ArrowRight size={14} />
                    </Button>
                  ))}
                </div>
                <MessageHistory inquiry={inquiry} />
                {missing.length > 0 && (
                  <div className="parameter-warning">
                    <strong>待补充参数</strong>
                    <p>{missing.join("、")}</p>
                  </div>
                )}
                {matchError && (
                  <div className="parameter-warning error">
                    <strong>暂不能报价</strong>
                    <p>{matchError}</p>
                  </div>
                )}
                <div ref={end} />
              </div>
              <form
                className="inquiry-composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(text);
                }}
              >
                <Textarea
                  aria-label="客户询价内容"
                  placeholder="输入客户需求，或补充：数量 100 个、折扣 5%…"
                  value={text}
                  disabled={locked || busy}
                  maxLength={2000}
                  onChange={(e) => setText(e.target.value)}
                />
                <div>
                  <span>
                    {locked ? (
                      <>
                        <LockKeyhole size={13} />
                        报价已锁定
                      </>
                    ) : (
                      "模拟解析仅提取参数，不生成报价金额"
                    )}
                  </span>
                  <Button type="submit" disabled={!text.trim() || locked || busy}>
                    <Send />
                    {busy ? "处理中…" : "发送"}
                  </Button>
                </div>
              </form>
            </section>
            <aside className="parameter-pane">
              <div className="inquiry-pane-heading">
                <h2>结构化参数</h2>
                <span>{missing.length === 0 ? "已完整" : "待补充"}</span>
              </div>
              <ParamsForm
                key={`${inquiry.id}-${inquiry.messages.length}`}
                inquiry={inquiry}
                locked={locked}
                onDirty={setDirty}
              />
              {dirty && <p className="field-error">参数已修改，请先确认参数，再继续匹配或报价。</p>}
              <div className="match-section">
                <div className="quote-section-heading">
                  <span className="step-index">01</span>
                  <h3>产品匹配</h3>
                </div>
                {inquiry.matchedProductId ? (
                  <p className="matched-product">
                    <CheckCircle2 size={15} />
                    {inquiry.matchedProductId} · 精确匹配
                  </p>
                ) : (
                  <p className="text-muted-foreground text-xs">仅匹配已启用的演示目录产品</p>
                )}
                <Button
                  className="w-full"
                  variant="outline"
                  disabled={busy || locked || dirty || missing.length > 0 || Boolean(matchError)}
                  onClick={() => run((s) => s.matchProduct(inquiry.id))}
                >
                  <SearchCheck />
                  匹配产品
                </Button>
              </div>
              <div className="calculation-section">
                <div className="quote-section-heading">
                  <span className="step-index">02</span>
                  <h3>确定性报价</h3>
                </div>
                {quote ? (
                  <>
                    <QuoteBreakdownView breakdown={quote.breakdown} />
                    <QuoteStatus status={quote.status} />
                    {quote.status === "草稿" && (
                      <>
                        <Button
                          className="w-full mt-3"
                          disabled={busy || dirty}
                          onClick={() => run((s) => s.submitQuote(quote.id))}
                        >
                          提交人工审批
                          <ArrowRight />
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className="w-full"
                          disabled={busy || dirty}
                          onClick={() => run((s) => s.calculateQuote(inquiry.id))}
                        >
                          按当前价格重新计算
                        </Button>
                      </>
                    )}
                    {quote.status === "已驳回" && (
                      <Button
                        variant="outline"
                        className="w-full mt-3"
                        disabled={busy}
                        onClick={() => run((s) => s.reviseInquiry(inquiry.id))}
                      >
                        修订询价并重新报价
                      </Button>
                    )}
                    {quote.review && <QuoteAudit quote={quote} />}
                    <Button variant="link" size="sm" className="w-full mt-2" asChild>
                      <Link to="/approvals">
                        查看报价审批
                        <ArrowRight size={14} />
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="calculation-hint">单价 × 数量 − 折扣减免 + 附加费用</p>
                    <Button
                      className="w-full"
                      disabled={
                        busy ||
                        dirty ||
                        !inquiry.matchedProductId ||
                        missing.length > 0 ||
                        Boolean(matchError)
                      }
                      onClick={() => run((s) => s.calculateQuote(inquiry.id))}
                    >
                      <Calculator />
                      计算报价
                    </Button>
                  </>
                )}
              </div>
            </aside>
          </>
        )}
      </div>
    </>
  );
}
