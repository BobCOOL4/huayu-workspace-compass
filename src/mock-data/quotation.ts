import { blankParams, type QuotationSnapshot, type Product, type Inquiry } from "@/types/quotation";
import { calculateQuote } from "@/lib/quotation-engine";
export const demoAsOf = "2026-12-02T09:00:00.000Z";
export const inquiryExamples = [
  {
    title: "完整询价",
    label: "礼盒采购 · 含折扣",
    text: "客户：星河商贸（DEMO）；产品：演示礼盒 A；数量：100 个；折扣：5%；附加费用：20元。",
  },
  {
    title: "补充参数",
    label: "缺少数量与单位",
    text: "客户：云帆商贸（DEMO）；产品：演示礼盒 A。",
  },
  {
    title: "价格失效",
    label: "检验报价拦截",
    text: "客户：晨光商贸（DEMO）；产品：演示展示盒 C；数量：50 个。",
  },
];
export function createQuotationSeed(): QuotationSnapshot {
  const products: Product[] = [
    {
      id: "DEMO-P001",
      name: "演示礼盒 A",
      category: "包装礼盒",
      unit: "个",
      status: "启用",
      versions: [
        {
          id: "DEMO-P001-V1",
          sequence: 1,
          unitPriceCents: 1000,
          effectiveFrom: "2026-10-01T00:00:00.000Z",
          effectiveTo: "2026-12-01T00:00:00.000Z",
          createdAt: "2026-10-01T00:00:00.000Z",
          note: "初始演示价格",
        },
        {
          id: "DEMO-P001-V2",
          sequence: 2,
          unitPriceCents: 1200,
          effectiveFrom: "2026-12-01T00:00:00.000Z",
          effectiveTo: "2028-01-01T00:00:00.000Z",
          createdAt: "2026-12-01T00:00:00.000Z",
          note: "十二月演示价格",
        },
      ],
    },
    {
      id: "DEMO-P002",
      name: "演示包装套装 B",
      category: "包装套装",
      unit: "套",
      status: "启用",
      versions: [
        {
          id: "DEMO-P002-V1",
          sequence: 1,
          unitPriceCents: 2800,
          effectiveFrom: "2026-11-01T00:00:00.000Z",
          effectiveTo: "2028-01-01T00:00:00.000Z",
          createdAt: "2026-11-01T00:00:00.000Z",
          note: "套装演示价格",
        },
      ],
    },
    {
      id: "DEMO-P003",
      name: "演示展示盒 C",
      category: "展示包装",
      unit: "个",
      status: "启用",
      versions: [
        {
          id: "DEMO-P003-V1",
          sequence: 1,
          unitPriceCents: 1800,
          effectiveFrom: "2026-10-01T00:00:00.000Z",
          effectiveTo: "2026-11-30T00:00:00.000Z",
          createdAt: "2026-10-01T00:00:00.000Z",
          note: "已到期演示版本",
        },
      ],
    },
    {
      id: "DEMO-P004",
      name: "演示纸套 D",
      category: "包装辅材",
      unit: "件",
      status: "停用",
      versions: [
        {
          id: "DEMO-P004-V1",
          sequence: 1,
          unitPriceCents: 500,
          effectiveFrom: "2026-11-01T00:00:00.000Z",
          effectiveTo: "2028-01-01T00:00:00.000Z",
          createdAt: "2026-11-01T00:00:00.000Z",
          note: "停用产品演示",
        },
      ],
    },
  ];
  const first: Inquiry = {
    id: "DEMO-INQ-001",
    createdAt: demoAsOf,
    updatedAt: demoAsOf,
    params: {
      ...blankParams,
      customer: "星河商贸（DEMO）",
      productName: "演示礼盒 A",
      quantity: 100,
      unit: "个",
      discountBps: 500,
      extraFeeCents: 2000,
    },
    messages: [
      { id: "m1", role: "customer", text: inquiryExamples[0]?.text ?? "", createdAt: demoAsOf },
      {
        id: "m2",
        role: "system",
        text: "参数完整；已精确匹配 DEMO-P001。确定性计算：已生成报价并提交人工审批。",
        createdAt: demoAsOf,
      },
    ],
    matchedProductId: "DEMO-P001",
    quoteId: "DEMO-QUO-001",
  };
  const second: Inquiry = {
    id: "DEMO-INQ-002",
    createdAt: "2026-12-02T08:30:00.000Z",
    updatedAt: demoAsOf,
    params: { ...blankParams, customer: "云帆商贸（DEMO）", productName: "演示包装套装 B" },
    messages: [
      {
        id: "m3",
        role: "customer",
        text: "客户：云帆商贸（DEMO）；产品：演示包装套装 B。",
        createdAt: demoAsOf,
      },
      { id: "m4", role: "system", text: "请补充数量和计价单位。", createdAt: demoAsOf },
    ],
    matchedProductId: null,
    quoteId: null,
  };
  return {
    products,
    inquiries: [first, second],
    quotes: [
      {
        id: "DEMO-QUO-001",
        inquiryId: first.id,
        customer: first.params.customer,
        breakdown: calculateQuote(first.params, products, demoAsOf),
        status: "待审批",
        createdAt: demoAsOf,
        submittedAt: demoAsOf,
        review: null,
      },
    ],
    asOf: demoAsOf,
  };
}
