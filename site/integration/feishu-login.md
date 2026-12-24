# 飞书登录

适用于 Jim **业务租户**和飞书企业自建应用。先准备一个已有的 Jim 员工账号。平台租户 `platform` 只显示企业微信。

## 1. 获取应用 ID 和密钥

进入 [飞书开发者后台](https://open.feishu.cn/app)，切换到目标企业，打开现有自建应用。首次接入时点「创建企业自建应用」，填写名称、描述和图标。

在 **基础信息 → 凭证与基础信息 → 应用凭证** 复制 `App ID`，按提示查看同一应用的 `App Secret`。密钥只填入受保护的 Jim 配置页。

| Jim 字段 | 从飞书复制 |
| --- | --- |
| 企业 ID | 下一步查到的 `data.tenant_key` |
| 应用 ID | 应用凭证中的 `App ID`，通常以 `cli_` 开头 |
| 应用密钥 | 应用凭证中的 `App Secret` |

## 2. 获取企业 ID（tenant_key）

1. 登录 [飞书 API 调试台](https://open.feishu.cn/api-explorer?from=guide)，选择刚才的应用和准备登录的企业。使用测试企业时，应用版本和成员身份也要选择对应的测试环境。
2. 搜索 [获取用户信息](https://open.feishu.cn/document/server-docs/authentication-management/login-state-management/get)，核对接口为 `GET /open-apis/authen/v1/user_info`。
3. 选择用户身份 `user_access_token`，按调试台提示用目标企业成员账号授权，发起请求。
4. 在成功响应的 `data` 中找到 **tenant_key**，只复制它的值。不要粘贴整份响应、访问令牌或个人的 `open_id`。操作参考 [飞书 API 调试台指南](https://open.feishu.cn/document/tools-and-sdks/api-explorer-guide)。

例如，下方应复制 `demo_tenant_key`。该值仅用于说明字段位置。

```json
{ "code": 0, "data": { "tenant_key": "demo_tenant_key" } }
```

## 3. 配置两个重定向 URL

在飞书应用的 **开发配置 → 安全设置 → 重定向 URL** 追加以下两个地址。用实际后台域名替换示例，保留查询参数。按控制台要求在「版本管理与发布」创建版本、设置应用可用范围并发布，确保测试成员能授权。[飞书授权码说明](https://open.feishu.cn/document/common-capabilities/sso/api/obtain-oauth-code)。

| 用途 | 示例 |
| --- | --- |
| 首次绑定 | `https://admin.example.com/?social=feishu&flow=bind` |
| 后续登录 | `https://admin.example.com/?social=feishu&flow=login` |

## 4. 在 Jim 启用飞书

1. 确认后台 HTTPS 根地址已加入服务端 `AUTH_ADMIN_ORIGINS`，同域 `/admin` 指向后端，已配置 `INTEGRATION_MASTER_KEY`（64 位十六进制，保留已有密钥）。
2. 登录业务租户，打开 **应用与授权 → 第三方登录 → 飞书 → 配置**。按上表填写三个字段和后台 HTTPS 根地址，如 `https://admin.example.com`。
3. 核对生成的两个回调地址，打开「启用登录」，点「验证并保存」。确认飞书显示 **已启用**。

## 5. 绑定并测试

1. 在 **个人中心 → 账号安全 → 第三方账号** 点飞书旁的「绑定」。用查询企业 ID 时所选企业的成员账号扫描弹窗中的二维码。手机确认后，当前标签页完成飞书授权并返回 Jim，检查「已绑定」。
2. 另开无痕窗口，输入相同的业务租户编码，点飞书图标。扫描登录框内的二维码，授权返回后核对 Jim 账号。

## 疑问解答

- **保存成功但身份验证失败**。保存时校验 App ID 和 App Secret。绑定时 Jim 还要比对 `tenant_key`，并用 `open_id` 识别成员。检查飞书账号当前组织和应用环境。
- **绑定成功但登录无法跳转**。分别核对 `flow=bind` 与 `flow=login`，检查配置是否已生效。
- **看不到飞书入口**。核对业务租户、启用状态和强制二次验证策略。

[返回第三方登录](./integrations#social-login)
