# OneButtonUpdatePrice-NeverSink-Filter-for-PoE2

A lightweight **browser extension** (Manifest V3 for Chrome, Edge, Brave, and Opera) that adds an **"Update Prices"** button for pre-set prices in various currency types — automatically triggering the **"Naive Price Sort"** action across all economy-tiered sections within **"Currency & Rewards"** on [FilterBlade](https://www.filterblade.xyz/?game=Poe2).

Designed for use with [NeverSink-Filter-for-PoE2](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2) on FilterBlade.

## Features

- Adds an **Update Prices** button (with a live progress counter and **Stop** toggle) directly under the **Currency & Rewards** header.
- Recursively expands and runs **Naive Price Sort** on every economy-tiered section inside **Currency & Rewards** (including `Currency`, `Emotions (Delirium)`, `Catalysts (Breach)`, `Omen (Ritual)`, `Essences`, `Socketables`, `Lineage Gems`, and `Uniques`).
- Leaves lower sections (`Endgame`, `Campaign`, `Miscellaneous`) untouched.
- Automatically confirms FilterBlade's `"This will revert all of your current tiering changes. Are you sure?"` dialog **only** while clicking **Naive Price Sort** — all other confirmation dialogs behave normally.
- Never clicks **RESET** and never saves or exports your filter automatically.
- Collapses the last opened section neatly after finishing.

## Installation (Browser Extension)

### Option 1: From Releases (Recommended)
1. Go to the **Releases** page of this repository and download the latest `.zip` archive (`OneButtonUpdatePrice-NeverSink-Filter-for-PoE2-v1.0.0.zip`).
2. Extract the archive to a permanent folder on your computer.
3. Open your browser's extensions page:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
   - Brave: `brave://extensions/`
4. Enable **Developer mode** (toggle in the top-right corner).
5. Click **Load unpacked** and select the extracted folder (the one containing `manifest.json`).
6. Open or refresh `https://www.filterblade.xyz/?game=Poe2` and go to the **CUSTOMIZE** tab.

### Option 2: From Source
1. Clone this repository:
   ```bash
   git clone https://github.com/someonewhhho/OneButtonUpdatePrice-NeverSink-Filter-for-PoE2.git
   ```
2. Follow steps 3–6 above, selecting the cloned repository folder.

## Usage

1. Open [FilterBlade (PoE 2)](https://www.filterblade.xyz/?game=Poe2) and navigate to **CUSTOMIZE**.
2. Click the **Update Prices** button directly under **Currency & Rewards**.
3. Wait until the status reads **Done! Updated: 8** (or click **Stop** at any time to abort).
4. Review your tiers and save/export your filter as usual.
<img width="1485" height="547" alt="image" src="https://github.com/user-attachments/assets/351fc969-bc6c-47f3-a46a-84c1f0eb0878" />

## Project Structure

- `manifest.json` — Browser extension manifest (Manifest V3).
- `main-world.js` — Safely auto-confirms only the tiering-revert prompt during automated sorting.
- `content.js` — Injects the button bar and runs the recursive accordion traversal and price sort.
- `styles.css` — Styling matched to FilterBlade's dark theme.

## Related & Disclaimer

- Works with [NeverSink's Filter for PoE 2](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2) via [FilterBlade](https://www.filterblade.xyz/?game=Poe2).
- This is an unofficial fan-made browser extension and is not affiliated with NeverSink, FilterBlade, or Grinding Gear Games.
