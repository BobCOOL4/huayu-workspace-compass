import { createContext, useContext, useState, type ReactNode } from "react";
import { createDemoQuotationService } from "@/lib/quotation-service";
import type { QuotationService, QuotationSnapshot } from "@/types/quotation";
interface QuotationContextValue {
  state: QuotationSnapshot;
  activeId: string | null;
  selectInquiry: (id: string) => void;
  busy: boolean;
  error: string;
  clearError: () => void;
  run: <T>(action: (service: QuotationService) => Promise<T>) => Promise<T | undefined>;
}
const QuotationContext = createContext<QuotationContextValue | null>(null);
export function QuotationProvider({ children }: { children: ReactNode }) {
  const [service] = useState(() => createDemoQuotationService());
  const [state, setState] = useState(() => service.getSnapshot());
  const [activeId, setActiveId] = useState<string | null>("DEMO-INQ-002");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run<T>(action: (s: QuotationService) => Promise<T>): Promise<T | undefined> {
    setBusy(true);
    setError("");
    try {
      const result = await action(service);
      setState(service.getSnapshot());
      return result;
    } catch (e) {
      setError(e instanceof Error ? e.message : "操作失败，请重试");
      return undefined;
    } finally {
      setBusy(false);
    }
  }
  return (
    <QuotationContext.Provider
      value={{
        state,
        activeId,
        selectInquiry: setActiveId,
        busy,
        error,
        clearError: () => setError(""),
        run,
      }}
    >
      {children}
    </QuotationContext.Provider>
  );
}
export function useQuotation() {
  const context = useContext(QuotationContext);
  if (!context) throw new Error("QuotationProvider is required");
  return context;
}
