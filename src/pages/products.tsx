import { useState, type FormEvent } from "react";
import { Plus, Pencil, History, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  FormField,
} from "@/components/quotation/shared";
import { useQuotation } from "@/components/quotation/provider";
import { activePrice, decimalToInteger, formatTime, money } from "@/lib/quotation-engine";
import type { Product, ProductStatus, ProductInput } from "@/types/quotation";
function ProductForm({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { busy, run, error: serviceError } = useQuotation();
  const latest = product?.versions.at(-1);
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "包装礼盒");
  const [unit, setUnit] = useState(product?.unit ?? "个");
  const [status, setStatus] = useState<ProductStatus>(product?.status ?? "启用");
  const [price, setPrice] = useState(String((latest?.unitPriceCents ?? 0) / 100));
  const [from, setFrom] = useState(latest?.effectiveFrom.slice(0, 16) ?? "2026-12-01T00:00");
  const [to, setTo] = useState(latest?.effectiveTo.slice(0, 16) ?? "2028-01-01T00:00");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const input: ProductInput = {
        name,
        category,
        unit,
        status,
        unitPriceCents: decimalToInteger(price),
        effectiveFrom: new Date(`${from}:00Z`).toISOString(),
        effectiveTo: new Date(`${to}:00Z`).toISOString(),
        note,
      };
      setError("");
      const success = await run(async (s) => {
        await s.saveProduct(product?.id ?? null, input);
        return true;
      });
      if (success) onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "请检查字段");
    }
  }
  return (
    <form onSubmit={submit} className="product-form">
      <div className="product-form-grid">
        <FormField label="产品名称 *">
          <Input
            aria-label="产品名称"
            required
            value={name}
            disabled={Boolean(product)}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
          />
        </FormField>
        <FormField label="产品分类 *">
          <Input
            aria-label="产品分类"
            required
            value={category}
            maxLength={40}
            onChange={(e) => setCategory(e.target.value)}
          />
        </FormField>
        <FormField label="计价单位 *">
          <Input
            aria-label="产品计价单位"
            required
            value={unit}
            disabled={Boolean(product)}
            maxLength={10}
            onChange={(e) => setUnit(e.target.value)}
          />
        </FormField>
        <FormField label="产品状态">
          <QuoteFilter
            label="产品编辑状态"
            value={status}
            onChange={(v) => setStatus(v === "停用" ? "停用" : "启用")}
            options={["启用", "停用"]}
          />
        </FormField>
        <FormField label="基础价格（元） *">
          <Input
            aria-label="产品基础价格"
            type="number"
            min="0"
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </FormField>
        <div />
        <FormField label="生效时间（UTC） *">
          <Input
            aria-label="价格生效时间"
            type="datetime-local"
            required
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </FormField>
        <FormField label="失效时间（UTC，不含） *">
          <Input
            aria-label="价格失效时间"
            type="datetime-local"
            required
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </FormField>
      </div>
      <FormField label="版本备注（调整价格时必填）">
        <Textarea
          aria-label="价格版本备注"
          value={note}
          maxLength={300}
          onChange={(e) => setNote(e.target.value)}
          placeholder="填写本次价格调整的演示原因…"
        />
      </FormField>
      {product && (
        <p className="product-version-note">
          价格或有效期变更将创建新版本，原价格和已有报价快照不会被覆盖。同一时刻以最近生效版本为准，同生效时间以较新版本为准。
        </p>
      )}
      {serviceError && (
        <p className="field-error" role="alert">
          {serviceError}
        </p>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <DialogFooter>
        <Button variant="outline" type="button" onClick={onClose}>
          取消
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "保存中…" : product ? "保存产品与价格" : "新增演示产品"}
        </Button>
      </DialogFooter>
    </form>
  );
}
export function ProductsPage() {
  const { state } = useQuotation();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部分类");
  const [status, setStatus] = useState("全部状态");
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const [history, setHistory] = useState<string | null>(null);
  const categories = ["全部分类", ...new Set(state.products.map((p) => p.category))];
  const rows = state.products.filter(
    (p) =>
      `${p.id}${p.name}`.toLowerCase().includes(query.toLowerCase()) &&
      (category === "全部分类" || p.category === category) &&
      (status === "全部状态" || p.status === status),
  );
  const product = state.products.find((p) => p.id === history);
  const current = product ? activePrice(product, state.asOf) : null;
  return (
    <>
      <QuotationHeader
        title="产品与价格管理"
        description="虚构产品目录、计价规则与不可变的价格版本"
      >
        <Button onClick={() => setEditing(null)}>
          <Plus />
          新增产品
        </Button>
      </QuotationHeader>
      <div className="quote-summary-strip">
        <div>
          <Package size={20} />
          <strong>{state.products.length}</strong>
          <span>演示产品</span>
        </div>
        <div>
          <strong>{state.products.filter((p) => p.status === "启用").length}</strong>
          <span>启用产品</span>
        </div>
        <div>
          <strong>
            {
              state.products.filter((p) => p.status === "启用" && !activePrice(p, state.asOf))
                .length
            }
          </strong>
          <span>无有效价格</span>
        </div>
        <div>
          <strong>{state.products.reduce((n, p) => n + p.versions.length, 0)}</strong>
          <span>价格版本</span>
        </div>
      </div>
      <section className="data-panel quote-records">
        <div className="quote-table-toolbar">
          <QuoteSearch
            label="搜索产品"
            value={query}
            onChange={setQuery}
            placeholder="搜索产品编号或名称…"
          />
          <div className="flex gap-3">
            <QuoteFilter
              label="产品分类筛选"
              value={category}
              onChange={setCategory}
              options={categories}
            />
            <QuoteFilter
              label="产品状态筛选"
              value={status}
              onChange={setStatus}
              options={["全部状态", "启用", "停用"]}
            />
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table quotation-table">
            <thead>
              <tr>
                <th>产品编号 / 名称</th>
                <th>分类</th>
                <th>计价单位</th>
                <th>基础价格</th>
                <th>当前价格版本</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const price = activePrice(p, state.asOf);
                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                      <small>{p.id}</small>
                    </td>
                    <td>{p.category}</td>
                    <td>{p.unit}</td>
                    <td>
                      {price ? money(price.unitPriceCents) : "—"}
                      {!price && <small className="field-error">价格已失效 / 未生效</small>}
                    </td>
                    <td>
                      {price?.id ?? "无有效版本"}
                      {price && (
                        <small>
                          {price.effectiveFrom.slice(0, 10)} 至 {price.effectiveTo.slice(0, 10)}
                        </small>
                      )}
                    </td>
                    <td>
                      <QuoteStatus status={p.status} />
                    </td>
                    <td>
                      <div className="flex gap-4">
                        <Button variant="link" onClick={() => setEditing(p.id)}>
                          <Pencil size={13} />
                          编辑
                        </Button>
                        <Button variant="link" onClick={() => setHistory(p.id)}>
                          <History size={13} />
                          价格版本
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <EmptyState title="暂无匹配的产品" description="请调整搜索条件或新增演示产品。" />
        )}
        <div className="table-footer">共 {rows.length} 个产品 · 所有价格仅为虚构演示价格</div>
      </section>
      <Dialog
        open={editing !== undefined}
        onOpenChange={(v) => {
          if (!v) setEditing(undefined);
        }}
      >
        <DialogContent className="product-dialog">
          <DialogHeader>
            <DialogTitle>{editing === null ? "新增演示产品" : "编辑产品与价格"}</DialogTitle>
            <DialogDescription>仅限虚构包装产品，禁止填写真实生产规格或配方。</DialogDescription>
          </DialogHeader>
          {editing !== undefined && (
            <ProductForm
              key={editing ?? "new"}
              product={state.products.find((p) => p.id === editing) ?? null}
              onClose={() => setEditing(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>
      <Sheet
        open={Boolean(history)}
        onOpenChange={(v) => {
          if (!v) setHistory(null);
        }}
      >
        <SheetContent className="quotation-drawer">
          <SheetHeader>
            <SheetTitle>价格版本历史</SheetTitle>
            <SheetDescription>
              {product?.name} · {product?.id}
            </SheetDescription>
          </SheetHeader>
          <div className="price-history">
            {product?.versions
              .slice()
              .reverse()
              .map((v) => (
                <article key={v.id}>
                  <div className="flex justify-between gap-3">
                    <h3>{v.id}</h3>
                    <QuoteStatus
                      status={
                        current?.id === v.id
                          ? "当前有效"
                          : Date.parse(v.effectiveFrom) > Date.parse(state.asOf)
                            ? "待生效"
                            : Date.parse(v.effectiveTo) <= Date.parse(state.asOf)
                              ? "已失效"
                              : "已被新版本替代"
                      }
                    />
                  </div>
                  <strong>
                    {money(v.unitPriceCents)} / {product.unit}
                  </strong>
                  <dl>
                    <div>
                      <dt>生效时间</dt>
                      <dd>{formatTime(v.effectiveFrom)} UTC</dd>
                    </div>
                    <div>
                      <dt>失效时间（不含）</dt>
                      <dd>{formatTime(v.effectiveTo)} UTC</dd>
                    </div>
                    <div>
                      <dt>创建时间</dt>
                      <dd>{formatTime(v.createdAt)} UTC</dd>
                    </div>
                  </dl>
                  <p>{v.note}</p>
                </article>
              ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
