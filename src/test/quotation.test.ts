import { describe, expect, it } from "vitest";
import { createQuotationSeed, demoAsOf } from "@/mock-data/quotation";
import { calculateQuote, activePrice, missingParams } from "@/lib/quotation-engine";
import { parseInquiry } from "@/lib/quotation-parser";
import { createDemoQuotationService, inquiryStatus } from "@/lib/quotation-service";
import { blankParams, type InquiryParams, type ProductInput } from "@/types/quotation";
const valid: InquiryParams = {
  ...blankParams,
  customer: "测试客户（DEMO）",
  productName: "演示礼盒 A",
  quantity: 100,
  unit: "个",
  discountBps: 500,
  extraFeeCents: 2000,
};
function productInput(price: number): ProductInput {
  return {
    name: "演示礼盒 A",
    category: "包装礼盒",
    unit: "个",
    status: "启用",
    unitPriceCents: price,
    effectiveFrom: "2026-12-01T00:00:00.000Z",
    effectiveTo: "2028-01-01T00:00:00.000Z",
    note: "演示调价",
  };
}
describe("Deterministic quotation business rules", () => {
  it("calculates only from catalogue pricing, quantities, explicit discount and fee", () => {
    const result = calculateQuote(valid, createQuotationSeed().products, demoAsOf);
    expect(result).toMatchObject({
      unitPriceCents: 1200,
      subtotalCents: 120000,
      discountCents: 6000,
      extraFeeCents: 2000,
      totalCents: 116000,
      priceVersionId: "DEMO-P001-V2",
    });
  });
  it("does not use an AI suggested amount as a quotation result", () => {
    const products = createQuotationSeed().products;
    const parsed = parseInquiry(
      "客户：测试客户；产品：演示礼盒 A；数量：100 个；AI建议总价1元",
      blankParams,
      products,
    );
    expect(calculateQuote(parsed.params, products, demoAsOf).totalCents).toBe(120000);
  });
  it("blocks missing necessary parameters", () => {
    expect(missingParams({ ...valid, quantity: null, unit: "" })).toEqual([
      "数量（正整数）",
      "计价单位",
    ]);
    expect(() =>
      calculateQuote({ ...valid, quantity: null }, createQuotationSeed().products, demoAsOf),
    ).toThrow("数量");
  });
  it("blocks nonexistent products", () => {
    expect(() =>
      calculateQuote(
        { ...valid, productName: "不存在的演示产品" },
        createQuotationSeed().products,
        demoAsOf,
      ),
    ).toThrow("产品不存在");
  });
  it("blocks expired price rules", () => {
    expect(() =>
      calculateQuote(
        { ...valid, productName: "演示展示盒 C" },
        createQuotationSeed().products,
        demoAsOf,
      ),
    ).toThrow("价格规则已失效");
  });
  it("blocks inactive products", () => {
    expect(() =>
      calculateQuote(
        { ...valid, productName: "演示纸套 D", unit: "件" },
        createQuotationSeed().products,
        demoAsOf,
      ),
    ).toThrow("停用");
  });
  it("blocks unit mismatches", () => {
    expect(() =>
      calculateQuote({ ...valid, unit: "箱" }, createQuotationSeed().products, demoAsOf),
    ).toThrow("计价单位不匹配");
  });
  it("blocks invalid quantities, discount and fee instead of creating effective quotes", () => {
    for (const p of [
      { ...valid, quantity: 0 },
      { ...valid, quantity: 1.5 },
      { ...valid, discountBps: 10001 },
      { ...valid, extraFeeCents: -1 },
    ])
      expect(() => calculateQuote(p, createQuotationSeed().products, demoAsOf)).toThrow();
  });
  it("retains parameters when a follow-up adds only quantity and unit", () => {
    const products = createQuotationSeed().products;
    const first = parseInquiry("客户：云帆商贸；产品：演示礼盒 A", blankParams, products);
    const second = parseInquiry("补充数量：100 个", first.params, products);
    expect(second.params).toMatchObject({
      customer: "云帆商贸",
      productName: "演示礼盒 A",
      quantity: 100,
      unit: "个",
    });
    expect(second.missing).toEqual([]);
  });
  it("retains an explicitly unknown product instead of falling back to the previous product", () => {
    expect(
      parseInquiry("产品：不存在的演示产品", valid, createQuotationSeed().products).params
        .productName,
    ).toBe("不存在的演示产品");
  });
  it("uses half-open price periods, including the start and excluding the end", () => {
    const p = createQuotationSeed().products.find((p) => p.id === "DEMO-P003");
    if (!p) throw new Error("fixture missing");
    expect(activePrice(p, "2026-10-01T00:00:00.000Z")?.id).toBe("DEMO-P003-V1");
    expect(activePrice(p, "2026-11-30T00:00:00.000Z")).toBeNull();
  });
});
describe("Shared quotation service flow and version integrity", () => {
  it("connects inquiry → follow-up → matching → calculation → submission → approval", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    const id = await s.createInquiry();
    await s.parseInquiry(id, "客户：星河商贸；产品：演示礼盒 A");
    await expect(s.calculateQuote(id)).rejects.toThrow();
    await s.parseInquiry(id, "数量：100 个；折扣：5%；附加费用：20元");
    await s.matchProduct(id);
    await s.calculateQuote(id);
    const q = s.getSnapshot().quotes.at(-1);
    if (!q) throw new Error("quote missing");
    expect(q.breakdown.totalCents).toBe(116000);
    await s.submitQuote(q.id);
    await s.reviewQuote(q.id, "已通过", "演示核对通过");
    const state = s.getSnapshot();
    const inquiry = state.inquiries.find((i) => i.id === id);
    if (!inquiry) throw new Error("inquiry missing");
    expect(inquiryStatus(inquiry, state.quotes)).toBe("已通过");
    expect(state.quotes.find((x) => x.id === q.id)?.review?.comment).toBe("演示核对通过");
  });
  it("keeps historical price versions and quote calculation snapshots after price changes", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    const before = s.getSnapshot();
    await s.saveProduct("DEMO-P001", productInput(1500));
    const after = s.getSnapshot();
    const p = after.products.find((p) => p.id === "DEMO-P001");
    expect(p?.versions).toHaveLength(3);
    expect(p?.versions.slice(0, 2)).toEqual(
      before.products.find((p) => p.id === "DEMO-P001")?.versions,
    );
    expect(after.quotes).toEqual(before.quotes);
    expect(calculateQuote(valid, after.products, demoAsOf)).toMatchObject({
      unitPriceCents: 1500,
      priceVersionId: "DEMO-P001-V3",
      totalCents: 144500,
    });
  });
  it("blocks submission of a draft when the effective price changes", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    const id = await s.createInquiry();
    await s.updateParams(id, valid);
    await s.matchProduct(id);
    await s.calculateQuote(id);
    const q = s.getSnapshot().quotes.at(-1);
    if (!q) throw new Error("quote missing");
    await s.saveProduct("DEMO-P001", productInput(1500));
    await expect(s.submitQuote(q.id)).rejects.toThrow("价格或参数已变更");
    expect(s.getSnapshot().quotes.find((x) => x.id === q.id)?.status).toBe("草稿");
  });
  it("rejects then permits revision and a new quote while retaining the rejected quote", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    await s.reviewQuote("DEMO-QUO-001", "已驳回", "请调整折扣");
    await s.reviseInquiry("DEMO-INQ-001");
    await s.updateParams("DEMO-INQ-001", { ...valid, discountBps: 0 });
    await s.matchProduct("DEMO-INQ-001");
    await s.calculateQuote("DEMO-INQ-001");
    const newest = s.getSnapshot().quotes.at(-1);
    if (!newest) throw new Error("quote missing");
    expect(newest.breakdown.totalCents).toBe(122000);
    expect(s.getSnapshot().quotes[0]?.status).toBe("已驳回");
    await s.submitQuote(newest.id);
    await s.reviewQuote(newest.id, "已通过", "调整后通过");
    expect(s.getSnapshot().quotes[0]?.review?.comment).toBe("请调整折扣");
  });
  it("requires an approval opinion and prevents repeated approvals", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    await expect(s.reviewQuote("DEMO-QUO-001", "已通过", " ")).rejects.toThrow("审批意见");
    await s.reviewQuote("DEMO-QUO-001", "已通过", "核对完成");
    await expect(s.reviewQuote("DEMO-QUO-001", "已驳回", "重复")).rejects.toThrow("不可重复审批");
  });
  it("locks submitted and approved inquiry parameters", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    await expect(s.updateParams("DEMO-INQ-001", valid)).rejects.toThrow("不可修改");
    await s.reviewQuote("DEMO-QUO-001", "已通过", "通过");
    await expect(s.parseInquiry("DEMO-INQ-001", "数量：10 个")).rejects.toThrow("不可修改");
  });
  it("invalidates calculated drafts when parameters change", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    const id = await s.createInquiry();
    await s.updateParams(id, valid);
    await s.matchProduct(id);
    await s.calculateQuote(id);
    const q = s.getSnapshot().quotes.at(-1);
    if (!q) throw new Error("quote missing");
    await s.updateParams(id, { ...valid, quantity: 200 });
    expect(s.getSnapshot().quotes.find((x) => x.id === q.id)?.status).toBe("已作废");
    await expect(s.submitQuote(q.id)).rejects.toThrow();
  });
  it("blocks approving a quote whose historical price version has expired", async () => {
    let clock = demoAsOf;
    const s = createDemoQuotationService(() => clock);
    clock = "2028-01-01T00:00:00.000Z";
    await expect(s.reviewQuote("DEMO-QUO-001", "已通过", "通过")).rejects.toThrow("失效");
    await s.reviewQuote("DEMO-QUO-001", "已驳回", "价格已失效");
    expect(s.getSnapshot().quotes[0]?.status).toBe("已驳回");
  });
  it("rejects invalid price periods without mutating product history", async () => {
    const s = createDemoQuotationService(() => demoAsOf);
    const before = s.getSnapshot().products;
    await expect(
      s.saveProduct("DEMO-P001", {
        ...productInput(1500),
        effectiveTo: "2026-11-01T00:00:00.000Z",
      }),
    ).rejects.toThrow("晚于");
    expect(s.getSnapshot().products).toEqual(before);
  });
});
