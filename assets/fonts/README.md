# Fonts

**Samsung Sharp Sans** is the primary typeface for this campaign. It is Samsung's proprietary corporate font, so
it is **not included** in this repository. Get the font files through your Samsung brand or partner channel.

## Add it

Copy the files into this folder (`assets/fonts/`). Any file whose name contains `SharpSans` or `Sharp Sans` and ends
in `.woff2`, `.woff`, `.otf` or `.ttf` is picked up automatically. The weight is read from the file name:

| Name contains | Weight |
|---|---|
| `Regular` (or nothing) | 400 |
| `Medium` | 500 |
| `Bold` | 700 (also used for the 800-weight prices) |

Example: `SamsungSharpSans-Regular.otf`, `SamsungSharpSans-Medium.otf`, `SamsungSharpSans-Bold.otf`.
A copy installed system-wide under the family name "Samsung Sharp Sans" is also used.

Then run `npm run all`. The build log and `docs/QC_REPORT.md` state which typeface actually rendered.
Check QC afterwards: if Samsung Sharp Sans is wider than the fallback, any line that no longer fits is reported.

## Fallback

`fallback/` holds Montserrat (SIL Open Font License, see `fallback/OFL-Montserrat.txt`). It is a geometric sans of
similar width, used whenever Samsung Sharp Sans is absent.
