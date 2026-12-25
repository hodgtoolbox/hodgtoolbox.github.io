# HODG ToolBox

In-store tools, served at https://hodgtoolbox.github.io/

| Folder | Tool |
| --- | --- |
| `/` | HODG ToolBox home page |
| `bidroom/` | Bidroom: job pricing, margin, price to beat, PDF import, guest quotes |
| `bidroom/bidroom-template.xlsx` | Bidroom template spreadsheet (moved from the Nardsulator repo) |
| `quote/` | Quote calculator (tax 10.25%, 11% rebate) |
| `comp/` | Price comp against Home Depot and Lowe's. `sunday.json` is the latest priced comp, `pool.json` is the items that rotate through the weekly list |
| `roofing/` | Roofing material calculator |
| `siding/` | Siding material calculator |
| `decking/` | TimberTech decking, railing and fastener catalog (cost is encrypted, retail is public) |
| `rays-list/` | Ray's List clearance tracker |
| `assets/toolbox.css` | Colors, lettering and the navigation bar shared by every tool, for light and dark |
| `assets/art/` | The material picture and strip for each tool |
| `assets/fonts/` | Barlow, the site's lettering (open license included) |
| `assets/pdfjs/` | PDF.js 3.11.174, which Ray's List uses to read and show tags |

Each tool is one `index.html` in its own folder. To add a tool, make a folder, copy the `tb-nav` bar from any tool, and add a card on the home page.

The old addresses (`bidroom.html`, `calculator.html`, `roofing.html`, `siding.html`, `/Clearancelist/`) forward to the new folders, so saved bookmarks still work. `move/` receives work saved in a browser at the site's previous address.

## Shared pieces

- `assets/toolbox.js` and `assets/toolbox.css`: colors, the bar, dialogs, saved jobs, the ? help and Send to Bidroom.
- `sw.js`: keeps the last copy of each page so the tools open without a signal. Pages always come fresh when there is one. Add new pages to its list, and raise the number in `NAME` to clear old copies.
