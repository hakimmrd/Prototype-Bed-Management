# Ward Board – Hospital Bed Management

A simple bed management system that runs in a web browser. No installation, no server, no internet needed.

## 1. How to run it

1. Unzip the folder.
2. Double-click `index.html`. It opens in your browser (Chrome, Edge, Firefox, Safari).

Keep the three files in the same folder: `index.html`, `style.css`, `app.js`.

## 2. What each file does

| File | Purpose |
|------|---------|
| `index.html` | Page layout: header, tabs, stat boxes, popup window |
| `style.css`  | All colours, spacing and fonts |
| `app.js`     | All logic: wards and beds, admit/reserve/discharge, stay calculation, report |

## 3. How to use it

- **Floor plan tab**: each box is a bed. Click a bed to open its popup.
  - Green (Available): admit a patient or reserve the bed.
  - Amber (Reserved): admit when the patient arrives, or cancel.
  - Red (Occupied): see patient details, stay length, charge. Discharge here.
  - Purple (Cleaning): click "Mark ready" when the bed is clean.
- **Report tab**: occupancy by ward, current patients, discharge history. Use "Print report" (choose "Save as PDF" in the print window for a PDF) or "Copy as CSV" and paste into Excel.
- A dashed red outline on a bed means the patient is past the expected discharge date.

## 4. How to edit (open the files in any text editor, e.g. Notepad, VS Code)

### Change wards, number of rooms/beds, and prices
In `app.js`, find the line starting with `var W=[`:

```js
var W=[{n:"ICU",p:"I",rooms:2,beds:3,rate:1200}, ... ];
```

Each ward has:
- `n` – ward name shown on screen
- `p` – one-letter prefix for bed names (must be unique per ward). Bed IDs look like `A2C` = prefix A, room 2, bed C.
- `rooms` – number of rooms
- `beds` – beds per room
- `rate` – price per night (in RM)

To add a ward, copy one entry, add a comma, and change the values:
`{n:"Surgical",p:"S",rooms:3,beds:4,rate:350}`

**Important:** after changing wards, open the page and click **Reset demo data** on the Report tab. Old saved data from your browser does not know about the new layout.

### Change the currency
In `app.js`, find `function rm(n)` and replace `"RM "` with your currency, e.g. `"$ "`.

### Change how billing works
Find `function nights(ms)`. Currently any part of a night counts as a full night (`Math.ceil`). Use `Math.floor` to count only full nights, or change the minimum of `1`.

### Start with an empty hospital (no demo patients)
In `app.js`, find `function seed()`. Delete the block that sets `s.beds[id].status="occupied"` / `"reserved"` / `"cleaning"` (the three `if / else if` lines), keeping the line that creates the bed. Then click Reset demo data.

### Change colours
At the top of `style.css`, the `:root` section holds the colours:
- `--av` / `--avb` = Available (text/border, background)
- `--rs` / `--rsb` = Reserved
- `--oc` / `--ocb` = Occupied
- `--cl` / `--clb` = Cleaning
- `--ac` = main accent (buttons)

There is a second set of the same names under the dark-mode section. Change both if you want both themes updated.

### Change the title
Edit the `<h1>` and `<title>` in `index.html`.

### Add a new field (e.g. patient age or doctor)
1. In `app.js`, function `bedModal`, add an `<input id="f-age">` in the "available" form.
2. In function `act`, in the admit/reserve part, add `b.age=val("f-age");`.
3. Show it: add it to the occupied popup in `bedModal`, or as a column in `renderRep`.

## 5. Where the data is stored

Data is saved in your browser (localStorage, key `wardboard-v1`). That means:
- It stays after closing the tab.
- It is only on this computer and this browser.
- Clearing browser data erases it.
- Two staff on two computers will NOT see the same beds.

To make it multi-user, you need a backend database (see next section).

## 6. Limits and next steps for real hospital use

This is a working prototype, not a certified medical system. Before real use you would need:
- Login and roles (nurse, doctor, admin)
- A shared database so all staff see the same live data
- Audit log (who changed what and when)
- Patient privacy protection and compliance with local law (e.g. PDPA in Malaysia)
- Bed transfers, isolation rooms, gender-based rooms, and integration with your hospital records system

## 7. Putting it online

Upload the three files to any static web host (Netlify, GitHub Pages, your IT department's web server). Remember that data is still stored per browser until you add a backend.
