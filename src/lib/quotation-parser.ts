import type { InquiryParams, ParseResult, Product } from "@/types/quotation";
import { missingParams, normalizeName, decimalToInteger } from "@/lib/quotation-engine";
/** Local extraction only. It never returns prices or quote totals; unknown values stay unknown. */
export function parseInquiry(
  text: string,
  previous: InquiryParams,
  products: Product[],
): ParseResult {
  const params = { ...previous };
  const customer = /(?:^|[；;，,。\n])\s*客户(?:名称)?\s*[:：]?\s*([^；;，,。\n]+)/.exec(text);
  const naturalCustomer = /^([^；;，,。\n]{2,30}?)(?:需要|想采购|采购)/.exec(text);
  const customerName = customer?.[1] ?? naturalCustomer?.[1];
  if (customerName) params.customer = customerName.trim();
  const namedProduct = /产品(?:名称)?\s*[:：]\s*([^；;，,。\n]+)/.exec(text);
  if (namedProduct?.[1]) params.productName = namedProduct[1].trim();
  else {
    const matched = products.filter(
      (p) =>
        normalizeName(text).includes(normalizeName(p.name)) ||
        normalizeName(text).includes(normalizeName(p.id)),
    );
    if (matched.length === 1 && matched[0]) params.productName = matched[0].name;
    if (matched.length > 1) params.productName = "多个产品（请明确单个产品）";
    if (matched.length === 0 && /需要|采购|产品/.test(text)) {
      const naturalProduct = /(?:需要|采购|产品\s*[:：]?)\s*([^；;，,。\n]+)/.exec(text)?.[1];
      params.productName =
        naturalProduct?.replace(/-?\d+(?:\.\d+)?\s*(个|套|件|箱)/g, "").trim() || "";
    }
  }
  const quantity =
    /(?:数量\s*[:：]?\s*)?(-?\d+(?:\.\d+)?)\s*(个|套|件|箱)/.exec(text) ??
    /数量\s*[:：]?\s*(-?\d+(?:\.\d+)?)/.exec(text);
  if (quantity?.[1]) params.quantity = Number(quantity[1]);
  if (quantity?.[2]) params.unit = quantity[2];
  const unit = /(?:计价)?单位\s*[:：]\s*([^；;，,。\n]+)/.exec(text);
  if (unit?.[1]) params.unit = unit[1].trim();
  const discount = /(?:折扣|优惠)\s*[:：]?\s*(-?\d+(?:\.\d+)?)\s*%/.exec(text);
  if (discount?.[1]) {
    try {
      params.discountBps = decimalToInteger(discount[1]);
    } catch {
      params.discountBps = -1;
    }
  }
  const fee = /(?:附加费用|附加费|运费)\s*[:：]?\s*(-?\d+(?:\.\d+)?)\s*(?:元)?/.exec(text);
  if (fee?.[1]) {
    try {
      params.extraFeeCents = decimalToInteger(fee[1]);
    } catch {
      params.extraFeeCents = -1;
    }
  }
  return { params, missing: missingParams(params) };
}
