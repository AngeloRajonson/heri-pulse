# SharePoint Hosting Guide (HERi Pulse Frontend)

## Goal
Deploy the Next.js frontend as static files into SharePoint and keep the NestJS API hosted separately.

## 1. Build SharePoint package
From repo root:

```powershell
Set-Location "C:\Users\angelo\Documents\HERi-Pulse"
powershell -ExecutionPolicy Bypass -File .\scripts\build-sharepoint.ps1 `
  -ApiUrl "https://api.heri.mg/api/v1" `
  -BasePath "sites/heri/SiteAssets/heri-pulse" `
  -OutputZip "sharepoint/heri-pulse-sharepoint.zip"
```

Generated artifact:
- `sharepoint/heri-pulse-sharepoint.zip`

## 2. Upload to SharePoint
1. Open your SharePoint site.
2. Go to `Site contents` > `Site Assets`.
3. Create folder: `heri-pulse`.
4. Extract and upload all files from the zip into that folder.

Resulting app URL example:
- `https://tenant.sharepoint.com/sites/heri/SiteAssets/heri-pulse/en/`

## 3. Add app to a SharePoint page
1. Edit SharePoint page.
2. Add `Embed` web part.
3. Use URL:
- `https://tenant.sharepoint.com/sites/heri/SiteAssets/heri-pulse/en/`
4. Publish page.

## 4. Backend CORS (required)
Set backend env:

```env
CORS_ORIGINS=https://tenant.sharepoint.com
```

If multiple domains:

```env
CORS_ORIGINS=https://tenant.sharepoint.com,https://tenant-admin.sharepoint.com
```

Restart backend after env change.

## 5. Frontend API endpoint
The static app uses:
- `NEXT_PUBLIC_API_URL`

Set this at build time (already handled by `build-sharepoint.ps1` via `-ApiUrl`).

## 6. Notes
- This approach hosts frontend on SharePoint and backend elsewhere.
- If you later need SSO with Microsoft account in-page, add Azure AD app registration + frontend auth flow.
