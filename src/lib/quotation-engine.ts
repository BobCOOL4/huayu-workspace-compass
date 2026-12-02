import type { InquiryParams, PriceVersion, Product, QuoteBreakdown } from "@/types/quotation";
export function normalizeName(value: string) {
  return value.replace(/\s|（DEMO）|\(DEMO\)/gi, "").toLowerCase();
}
export function money(cents: number) {
  return `¥${(cents / 100).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
export function formatTime(value: string) {
  return value.replace("T", " ").slice(0, 16);
}
export function missingParams(params: InquiryParams): string[] {
  const errors: string[] = [];
  if (!params.customer.trim()) errors.push("客户名称");
  if (!params.productName.trim()) errors.push("产品名称");
  if (!Number.isSafeInteger(params.quantity) || (params.quantity ?? 0) <= 0)
    errors.push("数量（正整数）");
  if (!params.unit.trim()) errors.push("计价单位");
  if (
    !Number.isSafeInteger(params.discountBps) ||
    params.discountBps < 0 ||
    params.discountBps > 10000
  )
    errors.push("折扣比例（0–100%）");
  if (!Number.isSafeInteger(params.extraFeeCents) || params.extraFeeCents < 0)
    errors.push("附加费用（非负金额）");
  return errors;
}
export function activePrice(product: Product, at: string): PriceVersion | null {
  const time = Date.parse(at);
  if (!Number.isFinite(time)) return null;
  return (
    product.versions
      .filter((v) => Date.parse(v.effectiveFrom) <= time && time < Date.parse(v.effectiveTo))
      .sort(
        (a, b) =>
          Date.parse(b.effectiveFrom) - Date.parse(a.effectiveFrom) || b.sequence - a.sequence,
      )[0] ?? null
  );
}
export function matchProduct(
  params: InquiryParams,
  products: Product[],
  at: string,
): { product: Product; price: PriceVersion } {
  const missing = missingParams(params);
  if (missing.length) throw new Error(`请补充或修正：${missing.join("、")}`);
  const product = products.find(
    (p) =>
      normalizeName(p.name) === normalizeName(params.productName) ||
      normalizeName(p.id) === normalizeName(params.productName),
  );
  if (!product) throw new Error("产品不存在：未在演示产品目录中找到精确匹配。");
  if (product.status !== "启用") throw new Error("产品已停用，不能生成报价。");
  if (params.unit !== product.unit)
    throw new Error(`计价单位不匹配，该产品按“${product.unit}”计价。`);
  const price = activePrice(product, at);
  if (!price) throw new Error("价格规则已失效或尚未生效，禁止生成有效报价。");
  return { product, price };
}
export function calculateQuote(
  params: InquiryParams,
  products: Product[],
  at: string,
): QuoteBreakdown {
  const { product, price } = matchProduct(params, products, at);
  const quantity = params.quantity;
  if (quantity === null) throw new Error("缺少数量");
  if (!Number.isSafeInteger(price.unitPriceCents) || price.unitPriceCents < 0)
    throw new Error("基础价格无效");
  const subtotalCents = price.unitPriceCents * quantity;
  // BigInt keeps the discount multiplication exact; nearest-cent rounding, halves round up.
  if (!Number.isSafeInteger(subtotalCents)) throw new Error("报价金额超出可计算范围");
  const discountCents = Number(
    (BigInt(subtotalCents) * BigInt(params.discountBps) + 5000n) / 10000n,
  );
  const totalCents = subtotalCents - discountCents + params.extraFeeCents;
  if (!Number.isSafeInteger(totalCents)) throw new Error("报价金额超出可计算范围");
  return {
    productId: product.id,
    productName: product.name,
    unit: product.unit,
    priceVersionId: price.id,
    unitPriceCents: price.unitPriceCents,
    quantity,
    subtotalCents,
    discountBps: params.discountBps,
    discountCents,
    extraFeeCents: params.extraFeeCents,
    totalCents,
    calculatedAt: at,
    effectiveFrom: price.effectiveFrom,
    effectiveTo: price.effectiveTo,
  };
}
export function decimalToInteger(text: string, scale = 100): number {
  if (!/^\d+(?:\.\d{1,2})?$/.test(text.trim())) throw new Error("请输入非负数字，最多两位小数");
  const value = Math.round(Number(text) * scale);
  if (!Number.isSafeInteger(value)) throw new Error("数值超出范围");
  return value;
}
