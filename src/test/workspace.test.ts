import { describe, expect, it } from "vitest";
import { demoRoles, filterActivities, pages } from "@/mock-data/workspace";
describe("Workspace demo behavior", () => {
  it("offers only the three requested simulated roles", () => {
    expect([...demoRoles]).toEqual(["管理员", "销售人员", "普通员工"]);
  });
  it("filters activities by type and keyword together", () => {
    expect(filterActivities("华东", "客户询价").map((a) => a.id)).toEqual(["INQ-20261202-008"]);
    expect(filterActivities("华东", "知识文档")).toEqual([]);
  });
  it("provides all requested module destinations", () => {
    expect(pages.map((p) => p.path)).toEqual([
      "/",
      "/inquiries",
      "/inquiry-history",
      "/products",
      "/approvals",
      "/knowledge",
      "/documents",
      "/courses",
      "/learning-history",
      "/settings",
    ]);
  });
});
