# Files and storage

## Configure uploads {#upload-policy}

1. Open **File center → Storage settings → Upload policy**. Set a whole number from 1 to 1024 MiB (default 500), select at least one format and save the policy. This requires `file:storage:update`. No restart is needed.
2. To test in a sandbox tenant, set 20 MiB and allow MP4. Drop a 15 MiB video onto the **Files** list, then download it. Disable MP4 and try again. The new upload should be rejected and the existing file should still download. Restore your settings.
3. Each tenant has its own policy. Clients can read `GET /admin/file/asset/upload-policy` with upload permission. Settings use `GET` and `POST /admin/file/storage/upload-policy`. The server checks the detected format and current policy again before saving.

The default list includes JPG/JPEG, PNG, WebP, GIF, PDF, DOCX, XLSX, PPTX, UTF-8 TXT, HTML, CSS, JS, MP4, WebM, MOV, MP3, WAV, M4A and ZIP. Office files are capped at the lower of the tenant limit and 10 MiB. ZIP accepts a limited set of media, PDF and text entries, up to 1,024 entries without encryption or nested archives. Directory checks do not scan the contents for malware. Keep storage private.

Only supported files up to 10 MiB have inline previews. Other files require download permission. For large downloads, browsers with a file save picker can stream to disk. Other browsers may buffer the entire file.

### Upload and preview are separate

- A document can contain ordinary HTTP or HTTPS hyperlinks, static SVG shapes and one level of XLSX workbooks referenced by Word or PowerPoint charts. The server checks the nested workbook and counts its entries and expanded bytes against the parent limits. Scripts, macros, active SVG, OLE objects and automatic remote media links are rejected.
- Preview runs in a sandbox. It does not follow document links or fetch remote resources. If rendering fails, download the original. Links in the original are unchanged.
- For source files, enable HTML, CSS and JS in **Storage settings → Upload policy**. Saved policies keep their existing selections. These formats must be UTF-8 text. File Center stores them privately and serves them as authenticated binary attachments with MIME sniffing disabled. Open downloaded code in an editor and review it before running it.
- This policy applies to chunked File Center uploads. It does not enable arbitrary executables, public hosting, CMS resources or form attachments. Binary transfer does not execute a file. Plan for storage quotas, bandwidth and malware scanning when accepting untrusted uploads.

## Preview files and return to the list {#viewer}

Select **Preview** in **File center → Files**.

- **Images** open in the Element Plus image viewer. Zoom, rotate or switch between images on the current page. Press Esc to close.
- **Office and PDF** open at `/file/preview/:id` in the same tab. Use **Back**, Esc or browser Back to restore the search, filters, page, sorting and scroll position. Arrows switch documents on this list page without adding history entries.
- Refresh the page or open the preview link in a new tab to load the document again. The URL contains the file ID. The viewer checks both file details (`file:asset:info`) and download (`file:asset:read`) permissions. A copied URL opens only that document.
- Switch Excel sheets at the bottom. Word pages are centered. Select slide thumbnails on wide screens or scroll on narrow screens. PDF supports paging, rotation, printing and continuous reading for 2–50 pages.
- **Video and audio** play in a centered player if the browser supports the codec. Files over 10 MiB and unsupported formats show metadata and a download action without loading the original.

### Reuse the viewer

Form and approval attachments keep the overlay so users can return to their draft. Pass `page` for standalone documents. See `admin/src/views/file/preview.vue` for routing and access checks.

Import `@/components/JimFileViewer/index.vue`. See `admin/src/views/file/asset.vue` for the integration. Map visible fields on the current page to an array of `{ id, name, mime, bytes }` with a zero-based index.

```vue
<JimFileViewer
  v-if="opened && canDownload"
  v-model:index="index"
  :items="items"
  :load="load"
  @download="download"
  @close="opened = false"
/>
```

Return a `Promise<Blob>` from `load(item, signal)` and forward the abort signal to the authorized request. Switching files or closing the viewer cancels loading and releases temporary URLs. Authorize `download(item)` separately. Unmount the viewer on permission loss and enforce tenant and record access on the server.

## Try an Office preview {#office}

1. Create a DOCX with “Device check” in the body. With upload and read access, go to **File center → Files → Upload file**.
2. Select **Preview** on the uploaded row. Check the text and layout. In XLSX, switch sheets at the bottom. In PPTX, scroll through slides. The first preview loads the viewer on demand.
3. If the file expands beyond 16 MiB, rendering fails or loading takes longer than 15 seconds, select **Download** to open the original locally.

Import `@/components/JimOfficePreview/index.vue` in your page. Pass a server-validated Blob obtained with download permission as `file` and the filename as `name`. Handle `error` with an error message and an authorized download and `close` by closing the dialog. Rendering runs in a browser sandbox without a public file URL. Unmount the viewer when access expires.

Use matching builds with Office support and [resumable uploads](#resume). When upgrading from v1.0.0, back up the database and run migrations first. For a dedicated local development database, run `pnpm migration:local` in `server/`. Migration `FileOfficeMime1814906215554` widens `file_asset.mime` to 128 characters. Rollback refuses to narrow the column if any value exceeds 64 characters.

Download the original for layout and images. Office files allow up to 10 MiB and 512 archive entries. XLSX worksheets and shared strings are checked as streams, with a 64 MiB limit on the entire expanded workbook. Other XML entries are limited to 4 MiB each. DOCX and PPTX allow 20 MiB total after decompression. Use unencrypted documents without macros. Legacy DOC, XLS and PPT uploads are unsupported.

**Why can an Excel file under 1 MB fail?** The size on disk is compressed. Earlier versions rejected individual sheets larger than 4 MiB after decompression. Select the original file again after upgrading. If the expanded workbook still exceeds the limit, split it into smaller workbooks. Retrying the transfer only helps with temporary failures.

## Find the upload destination first

1. Open **File center → Storage settings** and check the current provider. Keep the existing selection for this exercise.
2. Go to **Files → Upload file**. Pick a harmless test file such as `guide.png` and locate the upload by time, type and size. The server may assign a new name. Use the displayed name when searching.
3. Open **Details** on the matching row. Compare its thumbnail and size with the local file, then open and close the image preview.

[![Active storage and the local, COS, OSS and S3 choices](/images/guides/storage-en.png)](/images/guides/storage-en.png)

**Check your result.** If the file is listed but preview fails, test the download first. Changing providers does not move existing objects.

## Upload and preview

JPG, PNG, GIF and WebP support [full-screen preview](#viewer). PDF preview supports rotation and printing.

Whole-file uploads through `POST /admin/file/asset/upload` still accept only these images and PDFs up to 10 MiB, subject to tenant policy. CMS and form attachments retain their original restrictions. Use authenticated `info` and `download` operations to read files.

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

## Pause, resume and cancel {#resume}

With upload permission, open **File center → Files** and drag one or more local files over the search panel or file list. Release when you see “Drop to upload to File Center”. Files upload in sequence. Drag outside the main content area to cancel. The sidebar, header and tabs do not accept files. You can also select **Upload file** to browse.

Track progress in the lower-right corner of the file list. Click the file name to collapse or expand the panel. You can search, change pages, preview files or add more files to the queue during an upload. Uploads continue on the dedicated preview page. Return to Files to check progress.

![Simulated upload paused with one more file queued](/images/guides/upload-queue-en.png)

`admin/src/views/file/FileUpload.vue` handles drag and drop and the progress panel. Its sibling `upload-queue.ts` processes files one at a time in memory and clears the queue on sign-out. After reloading, reselect the unfinished file before adding others.

Drop individual files only. Folders are unsupported. Empty files, unsupported formats and files over the current limit are skipped with individual reasons. Retry a failed upload or skip it if more files are waiting. **Cancel all** stops the current upload and clears the queue. Completed uploads remain available. After refreshing, reselect any pending files.

Use matching builds that include `fileUploadStart`. The v1.0.0 release still sends whole files. Use HTTPS or a loopback origin for browser SHA-256. Pick a synthetic 2–5 MiB PDF and throttle upstream traffic in browser developer tools.

1. Pause after the first part succeeds. Resume queries the server offset again. A partially transmitted part must be resent.
2. Pause and reload. Return to the same tenant, organization and account, then **select the same file again**. Verify that `upload-start` returns a positive `offset`. The browser does not save a copy.
3. Take the network offline and retry after reconnecting. If finalization fails, retry the original task first. Cancel clears temporary content only and cannot undo a committed upload.
4. Verify one new row and compare the downloaded bytes. Cancel a second upload, reselect the file and check that progress starts at zero.

| POST path under `/admin/file/asset/` | Request and result |
| --- | --- |
| `upload-start` | Send whole-file `sha256`, `bytes` and lowercase `extension` without a dot. Receive `uploadId`, committed byte offset and part size |
| `upload-part` | Pass the ID, `offset` and part `checksum` as query parameters. Send only `file` in the form. Identical retries do not append twice |
| `upload-finish` | Send `uploadId` in the body and as `Idempotency-Key`. The server verifies the whole file and applies existing type, quota and storage checks |
| `upload-cancel` | Send `uploadId`. An old ID cannot clear a new session |

Cancellation and replacement are blocked during finalization. After a timeout, retry in the same dialog or close it and check the list. On success the server retains the digest and ID for two minutes. Selecting identical content again in that window replays the receipt. Switching files ends this window.

Each tenant, organization and user combination has one task. Parts are 512 KiB up to 10 MiB and 4 MiB above that, except for a shorter last part. Allow 4 MiB plus multipart overhead at the proxy. Redis stores metadata and checksums for 30 minutes of inactivity. Private `.upload-parts` files are removed on success or cancellation. A five-minute sweep removes leftovers older than 40 minutes. Replicas must share this directory, Redis and final storage. The first part claims a slot (eight per tenant, 32 globally). Budget disk space for concurrent staged and final copies, plus temporary space for large cloud downloads. Complete old uploads before upgrading or start them again.

### When preview fails

Check the format in Details. For damaged files, incompatible layouts or browsers without decompression support, use an account with read access to download the original. If that fails, check permissions and storage connectivity. Keep private links out of external viewers.
