# Files and storage

## Find the upload destination first

1. Open **文件中心 → 存储设置** and check the current provider. Keep the existing selection for this exercise.
2. Go to **文件管理 → Upload file**. Pick a harmless test file such as `guide.png` and locate the upload by time, type and size. The server may assign a new name. Use the displayed name when searching.
3. Open **Details** on the matching row. Compare its thumbnail and size with the local file, then open and close the image preview.

[![Active storage and the local, COS, OSS and S3 choices](/images/guides/storage-en.png)](/images/guides/storage-en.png)

**Check your result.** If the file is listed but preview fails, test the download first. Changing providers does not move existing objects.

## Upload and preview

Images can be JPG, PNG or WebP. The limit is 10 MB per file. PDF preview supports rotation and printing.

Upload through `POST /admin/file/asset/upload` and link the returned file identifier to your record. Use authenticated `info` and `download` operations. When a preview fails, download the same file. If that works, check browser and format support. Otherwise check file access and storage connectivity.

The stored PNG has a generated name. Compare its thumbnail, size and timestamp to identify it.

[![Image thumbnail, stored name and size](/images/guides/files-en.png)](/images/guides/files-en.png)

## Switch providers

Storage settings supports local disk, Tencent COS, Alibaba OSS and Amazon S3. Persist the local directory. For cloud storage, use a private bucket and configure `INTEGRATION_MASTER_KEY` on the server to encrypt stored credentials.

A change affects new uploads. Retain the previous storage configuration and objects. Download samples from before and after the switch. Verify writes, reads and access controls against a test bucket for each provider.

## Developer example

List stored filenames, types and sizes. This reads metadata. File contents use a separate download request.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.fileAssetPage({
  body: { page: 1, size: 20 }
})
console.table(data.list.map(({ name, mime, bytes }) => ({ name, mime, bytes })))
```

[Requests and permissions](../reference/api#files)
