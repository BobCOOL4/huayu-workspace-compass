import type {
  Inquiry,
  InquiryParams,
  ProductInput,
  QuotationService,
  QuotationSnapshot,
  Quote,
} from "@/types/quotation";
import { blankParams } from "@/types/quotation";
import { createQuotationSeed } from "@/mock-data/quotation";
import { calculateQuote, matchProduct, missingParams, normalizeName } from "@/lib/quotation-engine";
import { parseInquiry } from "@/lib/quotation-parser";
/** No HTTP or storage. One isolated service instance per mounted workspace. */
export function createDemoQuotationService(
  clock: () => string = () => new Date().toISOString(),
): QuotationService {
  let state: QuotationSnapshot = createQuotationSeed();
  let sequence = 10;
  const next = (prefix: string) => `DEMO-${prefix}-${String(++sequence).padStart(3, "0")}`;
  const now = () => clock();
  const getInquiry = (id: string) => {
    const i = state.inquiries.find((x) => x.id === id);
    if (!i) throw new Error("询价记录不存在");
    return i;
  };
  const getQuote = (id: string) => {
    const q = state.quotes.find((x) => x.id === id);
    if (!q) throw new Error("报价记录不存在");
    return q;
  };
  const editable = (i: Inquiry) => {
    const q = state.quotes.find((x) => x.id === i.quoteId);
    if (q && q.status !== "草稿")
      throw new Error(
        q.status === "已驳回" ? "请先修订被驳回的询价。" : "已提交的报价不可修改，请新建询价。",
      );
  };
  const append = (i: Inquiry, text: string, at: string): Inquiry => ({
    ...i,
    updatedAt: at,
    messages: [...i.messages, { id: next("MSG"), role: "system", text, createdAt: at }],
  });
  const updateInquiry = (inquiry: Inquiry) => {
    state = {
      ...state,
      inquiries: state.inquiries.map((i) => (i.id === inquiry.id ? inquiry : i)),
      asOf: inquiry.updatedAt,
    };
  };
  const invalidate = (i: Inquiry) => {
    state = {
      ...state,
      quotes: state.quotes.map((q) =>
        q.id === i.quoteId && q.status === "草稿" ? { ...q, status: "已作废" } : q,
      ),
    };
    return { ...i, quoteId: null, matchedProductId: null };
  };
  const updateParams = (id: string, params: InquiryParams, text: string, at: string) => {
    let i = getInquiry(id);
    editable(i);
    i = invalidate(i);
    const missing = missingParams(params);
    updateInquiry(
      append(
        { ...i, params },
        `${text}${missing.length ? `请补充或修正：${missing.join("、")}。` : "必要参数完整，可进行产品匹配。"}`,
        at,
      ),
    );
  };
  const saveProduct = (id: string | null, input: ProductInput) => {
    if (!input.name.trim() || !input.category.trim() || !input.unit.trim())
      throw new Error("请填写产品名称、分类和计价单位");
    if (!Number.isSafeInteger(input.unitPriceCents) || input.unitPriceCents < 0)
      throw new Error("基础价格必须为非负金额");
    if (
      !Number.isFinite(Date.parse(input.effectiveFrom)) ||
      !Number.isFinite(Date.parse(input.effectiveTo)) ||
      Date.parse(input.effectiveFrom) >= Date.parse(input.effectiveTo)
    )
      throw new Error("失效时间必须晚于生效时间");
    if (
      state.products.some((p) => p.id !== id && normalizeName(p.name) === normalizeName(input.name))
    )
      throw new Error("产品名称已存在");
    const at = now();
    const existing = state.products.find((p) => p.id === id);
    if (id && !existing) throw new Error("产品不存在");
    if (existing && (existing.name !== input.name || existing.unit !== input.unit))
      throw new Error("已有产品的名称与单位不可变更，请新建产品。");
    const productId = existing?.id ?? next("P");
    const previous = existing?.versions.at(-1);
    const priceChanged =
      !previous ||
      previous.unitPriceCents !== input.unitPriceCents ||
      previous.effectiveFrom !== input.effectiveFrom ||
      previous.effectiveTo !== input.effectiveTo;
    if (priceChanged && existing && !input.note.trim()) throw new Error("价格调整必须填写版本备注");
    const versionSequence = (previous?.sequence ?? 0) + 1;
    const versions = priceChanged
      ? [
          ...(existing?.versions ?? []),
          {
            id: `${productId}-V${versionSequence}`,
            sequence: versionSequence,
            unitPriceCents: input.unitPriceCents,
            effectiveFrom: input.effectiveFrom,
            effectiveTo: input.effectiveTo,
            createdAt: at,
            note: input.note.trim() || "新增演示价格",
          },
        ]
      : (existing?.versions ?? []);
    const product = {
      id: productId,
      name: input.name.trim(),
      category: input.category.trim(),
      unit: input.unit.trim(),
      status: input.status,
      versions,
    };
    state = {
      ...state,
      products: existing
        ? state.products.map((p) => (p.id === id ? product : p))
        : [...state.products, product],
      asOf: at,
    };
  };
  return {
    getSnapshot: () => structuredClone(state),
    async createInquiry() {
      const at = now();
      const id = next("INQ");
      state = {
        ...state,
        inquiries: [
          {
            id,
            createdAt: at,
            updatedAt: at,
            params: { ...blankParams },
            messages: [],
            matchedProductId: null,
            quoteId: null,
          },
          ...state.inquiries,
        ],
        asOf: at,
      };
      return id;
    },
    async parseInquiry(id, text) {
      if (!text.trim()) throw new Error("请输入询价内容");
      const i = getInquiry(id);
      editable(i);
      const at = now();
      const result = parseInquiry(text, i.params, state.products);
      updateInquiry({
        ...i,
        messages: [
          ...i.messages,
          { id: next("MSG"), role: "customer", text: text.trim(), createdAt: at },
        ],
        updatedAt: at,
      });
      updateParams(id, result.params, "模拟解析完成。", at);
    },
    async updateParams(id, params) {
      updateParams(id, { ...params }, "结构化参数已确认。", now());
    },
    async matchProduct(id) {
      const i = getInquiry(id);
      editable(i);
      const at = now();
      const { product, price } = matchProduct(i.params, state.products, at);
      updateInquiry(
        append(
          { ...i, matchedProductId: product.id },
          `已精确匹配 ${product.name}（${product.id}），可用价格版本 ${price.id}。`,
          at,
        ),
      );
    },
    async calculateQuote(id) {
      const i = getInquiry(id);
      editable(i);
      if (!i.matchedProductId) throw new Error("请先完成产品匹配");
      const at = now();
      const breakdown = calculateQuote(i.params, state.products, at);
      if (breakdown.productId !== i.matchedProductId) throw new Error("产品匹配已失效，请重新匹配");
      const quoteId = next("QUO");
      const q: Quote = {
        id: quoteId,
        inquiryId: id,
        customer: i.params.customer,
        breakdown,
        status: "草稿",
        createdAt: at,
        submittedAt: null,
        review: null,
      };
      state = {
        ...state,
        quotes: [
          ...state.quotes.map((old) =>
            old.id === i.quoteId && old.status === "草稿"
              ? { ...old, status: "已作废" as const }
              : old,
          ),
          q,
        ],
      };
      updateInquiry(
        append(
          { ...i, quoteId },
          `确定性计价完成：${quoteId}。已记录价格版本及计算明细，待提交人工审批。`,
          at,
        ),
      );
    },
    async submitQuote(id) {
      const q = getQuote(id);
      if (q.status !== "草稿") throw new Error("只有草稿报价可以提交");
      const i = getInquiry(q.inquiryId);
      if (i.quoteId !== id) throw new Error("报价已被修订");
      const at = now();
      const current = calculateQuote(i.params, state.products, at);
      if (
        current.priceVersionId !== q.breakdown.priceVersionId ||
        current.totalCents !== q.breakdown.totalCents
      )
        throw new Error("价格或参数已变更，请重新匹配并计算报价");
      state = {
        ...state,
        quotes: state.quotes.map((x) =>
          x.id === id ? { ...x, status: "待审批", submittedAt: at } : x,
        ),
      };
      updateInquiry(append(i, `${id} 已提交人工审批，参数与计价快照已锁定。`, at));
    },
    async reviewQuote(id, decision, comment) {
      const q = getQuote(id);
      if (q.status !== "待审批") throw new Error("该报价已处理，不可重复审批");
      if (!comment.trim()) throw new Error("请填写审批意见");
      const at = now();
      if (decision === "已通过") {
        const p = state.products.find((p) => p.id === q.breakdown.productId);
        if (
          !p ||
          p.status !== "启用" ||
          !p.versions.some(
            (v) =>
              v.id === q.breakdown.priceVersionId &&
              Date.parse(v.effectiveFrom) <= Date.parse(at) &&
              Date.parse(at) < Date.parse(v.effectiveTo),
          )
        )
          throw new Error("报价使用的价格版本已失效或产品停用，请驳回后修订");
      }
      state = {
        ...state,
        quotes: state.quotes.map((x) =>
          x.id === id
            ? {
                ...x,
                status: decision,
                review: {
                  decision,
                  comment: comment.trim(),
                  reviewer: "演示审批员",
                  reviewedAt: at,
                },
              }
            : x,
        ),
        asOf: at,
      };
      updateInquiry(
        append(getInquiry(q.inquiryId), `${id} ${decision}。审批意见：${comment.trim()}`, at),
      );
    },
    async reviseInquiry(id) {
      const i = getInquiry(id);
      const q = state.quotes.find((x) => x.id === i.quoteId);
      if (q?.status !== "已驳回") throw new Error("只有被驳回的询价可以修订");
      updateInquiry(
        append(
          { ...i, quoteId: null, matchedProductId: null },
          `开始修订。原报价 ${q.id} 及审批记录已保留。`,
          now(),
        ),
      );
    },
    async saveProduct(id, input) {
      saveProduct(id, input);
    },
  };
}
export function inquiryStatus(inquiry: Inquiry, quotes: Quote[]): string {
  const q = quotes.find((q) => q.id === inquiry.quoteId);
  return (
    q?.status ??
    (missingParams(inquiry.params).length
      ? "待补充"
      : inquiry.matchedProductId
        ? "已匹配"
        : "待匹配")
  );
}
