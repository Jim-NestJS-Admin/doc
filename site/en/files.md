# Files and storage

## Upload and preview

In File center → File management, upload a sample image or PDF. Search by name and check its type, size and creator in the details. Images can be JPG, PNG or WebP. The limit is 10 MB per file. PDF preview supports rotation and printing.

Upload through `POST /admin/file/asset/upload` and link the returned file identifier to your record. Use authenticated `info` and `download` operations. When a preview fails, download the same file. If that works, check browser and format support. Otherwise check file access and storage connectivity.

## Switch providers

Storage settings supports local disk, Tencent COS, Alibaba OSS and Amazon S3. Persist the local directory. For cloud storage, use a private bucket and configure `INTEGRATION_MASTER_KEY` on the server to encrypt stored credentials.

A change affects new uploads. Retain the previous storage configuration and objects. Download samples from before and after the switch. Verify writes, reads and access controls against a test bucket for each provider.

[Requests and permissions](./api#files)
