export type ProductStatus = "启用" | "停用";
export interface PriceVersion {
  id: string;
  sequence: number;
  unitPriceCents: number;
  effectiveFrom: string;
  effectiveTo: string;
  createdAt: string;
  note: string;
}
export interface Product {
  id: string;
  name: string;
  category: string;
  unit: string;
  status: ProductStatus;
  versions: PriceVersion[];
}
export interface InquiryParams {
  customer: string;
  productName: string;
  quantity: number | null;
  unit: string;
  discountBps: number;
  extraFeeCents: number;
}
export interface Message {
  id: string;
  role: "customer" | "system";
  text: string;
  createdAt: string;
}
export interface Inquiry {
  id: string;
  createdAt: string;
  updatedAt: string;
  params: InquiryParams;
  messages: Message[];
  matchedProductId: string | null;
  quoteId: string | null;
}
export type QuoteStatus = "草稿" | "待审批" | "已通过" | "已驳回" | "已作废";
export interface QuoteBreakdown {
  productId: string;
  productName: string;
  unit: string;
  priceVersionId: string;
  unitPriceCents: number;
  quantity: number;
  subtotalCents: number;
  discountBps: number;
  discountCents: number;
  extraFeeCents: number;
  totalCents: number;
  calculatedAt: string;
  effectiveFrom: string;
  effectiveTo: string;
}
export interface Quote {
  id: string;
  inquiryId: string;
  customer: string;
  breakdown: QuoteBreakdown;
  status: QuoteStatus;
  createdAt: string;
  submittedAt: string | null;
  review: {
    decision: "已通过" | "已驳回";
    comment: string;
    reviewer: string;
    reviewedAt: string;
  } | null;
}
export interface QuotationSnapshot {
  products: Product[];
  inquiries: Inquiry[];
  quotes: Quote[];
  asOf: string;
}
export interface ProductInput {
  name: string;
  category: string;
  unit: string;
  status: ProductStatus;
  unitPriceCents: number;
  effectiveFrom: string;
  effectiveTo: string;
  note: string;
}
export interface ParseResult {
  params: InquiryParams;
  missing: string[];
}
export const blankParams: InquiryParams = {
  customer: "",
  productName: "",
  quantity: null,
  unit: "",
  discountBps: 0,
  extraFeeCents: 0,
};
/** Async boundary for the future HTTP/FastAPI adapter. All monetary fields are integer CNY cents. */
export interface QuotationService {
  getSnapshot(): QuotationSnapshot;
  createInquiry(): Promise<string>;
  parseInquiry(id: string, text: string): Promise<void>;
  updateParams(id: string, params: InquiryParams): Promise<void>;
  matchProduct(id: string): Promise<void>;
  calculateQuote(id: string): Promise<void>;
  submitQuote(id: string): Promise<void>;
  reviewQuote(id: string, decision: "已通过" | "已驳回", comment: string): Promise<void>;
  reviseInquiry(id: string): Promise<void>;
  saveProduct(id: string | null, input: ProductInput): Promise<void>;
}
