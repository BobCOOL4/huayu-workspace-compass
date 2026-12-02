# 询报价模块：第二阶段交付与 FastAPI 接口边界

## 已完成

保留企业工作台、现有导航、视觉体系和所有页面路由，只替换以下四个业务页面：

| 页面           | 路径               | 功能                                                                                                               |
| -------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| 询价工作台     | `/inquiries`       | 历史对话、新建询价、自然语言规则解析、预设案例、缺参提示、结构化参数确认、精确匹配、确定性计价、提交审批与驳回修订 |
| 询价记录       | `/inquiry-history` | 编号、客户、需求、数量、时间、状态、金额、搜索筛选、完整过程与历史报价抽屉                                         |
| 产品与价格管理 | `/products`        | 虚构产品目录、新增、编辑分类和状态、价格调整、有效期与不可变价格历史                                               |
| 报价审批       | `/approvals`       | 待审批列表、数量、单价、折扣、费用、总额、版本、意见、通过/驳回与关联询价                                          |

上传要求中提到“五个页面”，实际列出四个模块页面；第五个现有企业工作台保持原样，首页统计仍是第一阶段独立演示数据，并未改成询报价实时统计。知识库和培训模块未开发。

## 业务约定

- 金额全部使用整数人民币分，折扣使用整数基点（500 = 5%）。计算为：单价 × 数量 − 四舍五入到分的折扣减免 + 附加费用。折扣乘法使用 BigInt，避免浮点金额误差。
- 解析器只提取字段，不接收 AI 生成总价作为报价。未知产品、缺参、计价单位错误、产品停用、失效价格均不能生成有效报价。
- 参数修改需先确认；确认后旧草稿作废并清除匹配。提交时再次校验当前价格，版本变更需重算。
- 价格有效期是 UTC 的 `[effectiveFrom, effectiveTo)`。重叠版本选最近生效时间，同生效时间选版本号较大者。旧版本保持不可变；已有报价保存自己的完整计价快照。
- 提交后锁定参数；审批必须填写意见，不可重复审批。批准前检查报价所用历史版本有效性及产品启用状态。驳回可修订后重算提交；旧报价及审批意见永久保留在本次会话中。
- 所有状态仅在当前 React 会话内共享。刷新恢复种子数据，其他浏览器窗口不共享。不使用数据库、HTTP API、localStorage 或真实 AI 模型。

## 后续接口建议（本阶段仅定义，未连接）

当前 `src/types/quotation.ts` 定义 `QuotationService` 的异步操作边界，`src/lib/quotation-service.ts` 是内存演示实现。页面通过共享 provider 调用该边界。后续将其替换为 HTTP 适配器，界面与计算契约不变。

| FastAPI 建议接口                            | 请求 / 返回                                        | 对应服务操作                                 |
| ------------------------------------------- | -------------------------------------------------- | -------------------------------------------- |
| `GET /api/v1/quotation-workspace`           | 返回 `QuotationSnapshot`，用于初始目录、记录和报价 | `getSnapshot`（HTTP 适配器需异步初始化缓存） |
| `POST /api/v1/inquiries`                    | 创建空询价，返回 `Inquiry`                         | `createInquiry`                              |
| `POST /api/v1/inquiries/{id}/messages`      | `{ text }`；返回参数、缺参列表、对话更新           | `parseInquiry`                               |
| `PATCH /api/v1/inquiries/{id}/parameters`   | `InquiryParams`，返回更新询价并作废旧草稿          | `updateParams`                               |
| `POST /api/v1/inquiries/{id}/match`         | 返回产品和有效价格版本，匹配失败返回校验错误       | `matchProduct`                               |
| `POST /api/v1/inquiries/{id}/quotes`        | 服务端重新确定性计价，返回完整 `Quote`             | `calculateQuote`                             |
| `GET /api/v1/inquiries`                     | 支持 `query/status/page/page_size`，返回列表和总数 | 记录搜索与筛选（当前内存实现）               |
| `GET /api/v1/inquiries/{id}`                | 返回询价、对话、所有报价版本和审计记录             | 完整询价详情                                 |
| `POST /api/v1/quotes/{id}/submit`           | 校验快照并锁定报价，返回待审批报价                 | `submitQuote`                                |
| `POST /api/v1/quotes/{id}/review`           | `{ decision, comment }`，返回审批与询价更新        | `reviewQuote`                                |
| `POST /api/v1/inquiries/{id}/revise`        | 保留旧报价，重新开放驳回询价                       | `reviseInquiry`                              |
| `GET /api/v1/quotes`                        | 支持 `query/status/page/page_size`                 | 审批列表                                     |
| `GET /api/v1/products`                      | 支持 `query/category/status`                       | 目录搜索与筛选                               |
| `POST /api/v1/products`                     | `ProductInput`，返回新产品及 V1                    | `saveProduct(null, input)`                   |
| `PATCH /api/v1/products/{id}`               | 分类/状态；名称与单位变更另建产品                  | `saveProduct(id, input)` 元数据分支          |
| `POST /api/v1/products/{id}/price-versions` | 单价、有效期、备注，创建版本                       | `saveProduct(id, input)` 价格分支            |
| `GET /api/v1/products/{id}/price-versions`  | 所有不可变历史版本                                 | 价格历史抽屉                                 |

### 服务端接入要求

- 用 Pydantic 严格验证整数金额、数量、基点与 UTC 时间；计算必须在 FastAPI 服务端重新执行，不能信任浏览器算出的总价。
- 批准、驳回、修订、创建版本需要事务和审计记录；发送请求需幂等键、版本锁或 ETag，重复审批返回 409。
- 422 返回 `{ code, message, field_errors }`；状态冲突返回 409；不存在返回 404。页面将错误显示在操作处，不吞掉校验失败。
- 真正接入前必须补充组织隔离、服务端身份认证和角色权限；目前角色切换纯演示，不是授权。
- 对话历史、客户需求和审计数据需要访问控制、数据保留策略与日志脱敏。

## 尚未实现

真实 AI/FastAPI 连接、数据库持久化、多组织权限、多用户并发、自动税费或物流规则、批量多产品报价、正式报价单导出、真实邮件通知和支付。当前自然语言解析只支持可识别的中文数字/百分比和显式字段，不声称理解任意复杂需求；可用右侧表单补全。
