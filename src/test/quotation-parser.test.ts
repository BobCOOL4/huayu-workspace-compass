import { describe, expect, it } from "vitest";
import { createQuotationSeed } from "@/mock-data/quotation";
import { parseInquiry } from "@/lib/quotation-parser";
import { blankParams } from "@/types/quotation";
import { calculateQuote } from "@/lib/quotation-engine";

describe("Natural language extraction boundaries", () => {
  it("never quotes a prior known product when a new natural-language demand names an unknown product", () => {
    const state = createQuotationSeed();
    const previous = {
      ...blankParams,
      customer: "旧客户",
      productName: "演示礼盒 A",
      quantity: 100,
      unit: "个",
    };
    const result = parseInquiry("新客户需要不存在的展示产品 100 个", previous, state.products);
    expect(result.params.customer).toBe("新客户");
    expect(result.params.productName).toBe("不存在的展示产品");
    expect(() => calculateQuote(result.params, state.products, state.asOf)).toThrow("产品不存在");
  });
  it("identifies the named catalogue product from a simple natural-language demand", () => {
    const state = createQuotationSeed();
    const result = parseInquiry(
      "星河商贸需要演示礼盒 A 100 个，折扣5%，附加费用20元",
      blankParams,
      state.products,
    );
    expect(result.params).toMatchObject({
      customer: "星河商贸",
      productName: "演示礼盒 A",
      quantity: 100,
      unit: "个",
      discountBps: 500,
      extraFeeCents: 2000,
    });
    expect(calculateQuote(result.params, state.products, state.asOf).totalCents).toBe(116000);
  });
});
