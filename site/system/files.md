# 文件、预览与存储

## 先确认上传到哪里

1. 进入 **文件中心 → 存储设置**，记下「当前」显示的存储方式。第一次练习沿用管理员已配置的存储，别切换供应商。
2. 回到 **文件管理 → 上传文件**，选一个不含个人信息的测试文件，如 `guide.png`。上传后按创建时间、类型和大小找刚上传的一行。系统可能会生成新的文件名，搜索时以列表显示的名字为准。
3. 打开该行 **详情**，核对缩略图和文件大小。再打开预览，能看清图片后关闭即可。

[![存储设置中当前生效的存储和可选的本地、COS、OSS、S3](/images/guides/storage-zh.png)](/images/guides/storage-zh.png)

**做完后检查**　列表里能找到记录但预览打不开时，先试下载。切换存储不会把已有对象搬到新位置。

## 上传和预览

图片可用 JPG、PNG、WebP，单文件上限 10 MB。PDF 可以旋转和打印。

客户端通过 `POST /admin/file/asset/upload` 上传，用返回的文件标识关联业务记录。读取时走 `info` 和 `download` 的鉴权流程。预览失败先尝试下载同一份文件。能下载时检查格式与浏览器支持，否则检查文件权限和存储连通性。

这张 PNG 上传后变成了一串字符。用左侧缩略图和右侧的大小、时间确认它就是刚才的图片。

[![图片文件的缩略图、存储名称和大小](/images/guides/files-zh.png)](/images/guides/files-zh.png)

## 切换存储

在「存储设置」选择本地、腾讯云 COS、阿里云 OSS 或 Amazon S3。本地目录需要持久化。云存储使用私有桶，在服务端配置 `INTEGRATION_MASTER_KEY` 用于加密保存凭据。

切换只影响新上传的文件。保留旧配置和原始对象，分别下载切换前后的样本。各云厂商需要在自己的测试桶验证上传、回读和鉴权。

## 开发示例

列出当前页的文件名、格式和字节数，只读文件记录，下载内容还要走下载接口。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.fileAssetPage({
  body: { page: 1, size: 20 }
})
console.table(data.list.map(({ name, mime, bytes }) => ({ name, mime, bytes })))
```

[查看接口与权限码](../reference/api#files)
