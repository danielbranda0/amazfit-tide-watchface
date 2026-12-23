# Tide watch face for Amazfit T-Rex 3 Pro

**English** · [Português](README.pt-BR.md)

A Zepp OS watch face that shows the tides of **Salvador, Bahia, Brazil** at a glance: next high and low tide, tidal coefficient, tomorrow's trend and estimated underwater visibility, next to weather, steps, calories and battery. The tide data is stored on the watch, so tides work **offline**.

![Rising tide in blue and falling tide in orange](docs/images/rising-falling.png)

> The pictures in this page are renders made from the real code and images. Weather, steps, calories and battery show sample values.

**Contents:** [What it shows](#what-it-shows) · [Reading the tide](#reading-the-tide) · [Tidal coefficient](#what-is-the-tidal-coefficient) · [Data sources](#where-the-data-comes-from) · [Install](#install-it-on-your-watch) · [Make it yours](#make-it-yours-other-city-language-background) · [Alternative faces](#alternative-faces-amber-series) · [How it works](#how-it-works) · [Problems](#troubleshooting)

## What it shows

![Numbered guide to each part of the watch face](docs/images/anatomy.png)

| # | Item | Details |
|---|---|---|
| 1 | Date | Weekday, day and month |
| 2 | Tide level and direction | 17 chevrons on the left edge. Top = high tide, bottom = low tide |
| 3 | Weather | Icon, current temperature, daily low / high, synced by the Zepp app |
| 4, 9 | Next high and next low | Time and height. The one that comes first is coloured |
| 5 | Tidal coefficients | The two values of the day |
| 6, 12 | Steps and calories | Read directly from the watch |
| 7 | Time | |
| 8 | Battery | Green, yellow up to 50%, red up to 20% |
| 10 | Estimated visibility | Based only on the coefficient, see [below](#what-is-the-tidal-coefficient) |
| 11 | Trend | Red up = coefficient rises tomorrow, green down = it drops, dash = same |

The labels are in Portuguese. An [English set](#2-switch-the-labels-to-english) is included.

## Reading the tide

- **Blue chevrons pointing up:** the tide is rising.
- **Orange chevrons pointing down:** the tide is falling.
- **White chevron:** where the tide is now, between the last and the next one.

![Four moments of the tide, from just after low to almost low again](docs/images/tide-cycle.png)

On the always-on display the background turns black and the chevrons go away to save battery. The coloured HIGH or LOW label still tells the direction.

![Active screen and always-on display](docs/images/active-aod.png)

## What is the tidal coefficient?

A number from about **20 to 120** that tells how big the tide is on a given day. It was created in France, with Brest as the reference port.

- **High coefficient** (spring tides, around new and full moon): the water rises and falls a lot, with stronger currents.
- **Low coefficient** (neap tides, around the quarter moons): small range and calmer water.

Around Salvador, divers and spearfishers often prefer low coefficients, because less moving water tends to stir up less sediment. The face turns that into a rough label, using the highest coefficient of the day:

| Coefficient | Label | In Portuguese |
|---|---|---|
| up to 45 | Excellent | Excelente |
| 46–60 | Very good | Muito boa |
| 61–75 | Good | Boa |
| 76–90 | Fair | Regular |
| above 90 | Poor | Ruim |

It is a rule of thumb. Wind, swell and rain can matter much more.

## Where the data comes from

| Data | Source | Period |
|---|---|---|
| Tide times and heights | **Brazilian Navy**, Navy Hydrography Center (CHM), tide table for station 31, *Porto de Salvador – Capitania dos Portos da Bahia* (Salvador's port authority, 12°58.4′ S, 38°31′ W) | Dec 2026 – Dec 2027 |
| Tidal coefficients | 2026–2027 table supplied by the author. The Navy table has no coefficients | Dec 2026 – Dec 2027 |
| Weather, steps, calories, battery | The watch itself | Live |

The official 2027 table is on the [CHM website](https://www.marinha.mil.br/chm/tabuas-de-mare-2027). All **1,410** tides of 2027 in this repository were compared one by one with the official PDF, with no difference. The December 2026 days come from the 2026 edition.

Times are local (UTC−3) and heights are in metres, exactly as published.

> [!WARNING]
> **Not for navigation.** Always check the official tide table and the sea conditions before diving, sailing or swimming. This project is not affiliated with the Brazilian Navy, Zepp Health or Amazfit.

## Install it on your watch

You need an **Amazfit T-Rex 3 Pro (48 mm)**, the Zepp app on your phone, a computer and [Node.js 22 or newer](https://nodejs.org).

1. **Download** this repository: green **Code** button > **Download ZIP**, then extract it.
2. **Turn on developer mode** in the Zepp app: Profile > Settings > About, tap the Zepp icon 7 times.
3. **Create the QR code.** On Windows, double-click `install.bat`. On any system, run this inside the folder:

   ```bash
   npx @zeppos/zeus-cli login
   npx @zeppos/zeus-cli preview
   ```

   Sign in with the **same account** used in the Zepp app.
4. **Scan it:** Zepp app > Profile > your watch > Developer Mode (end of the page) > Scan. The phone's normal camera does not work.

The QR code is valid for 7 days. Run step 3 again whenever you need a new one.

## Make it yours: other city, language, background

You do not need to know how to code. Pick what you want to change, then repeat steps 3 and 4 above.

| I want to change | Edit | Then run |
|---|---|---|
| City and tides | `data/tides.csv` and `data/config.json` | `node tools/build-data.mjs` |
| Coefficients | `data/coefficients.csv` (optional) | `node tools/build-data.mjs` |
| Labels to English | copy `i18n/en/images` | nothing |
| Background picture | any photo | `python tools/set-background.py photo.jpg` |
| Name on the watch | `appName` and `name` in `app.json` | nothing |
| Watch model | `platforms` in `app.json` | nothing |
| Visibility bands | `limites` in `utils/tide.js` | nothing |

`install.bat` already runs `build-data.mjs` for you.

### 1. Use the tides of your city

Get the tide table of your port from the official source in your country, and type or paste it in `data/tides.csv`. One line per tide, high **and** low, in order:

```csv
date,time,height_m
2027-01-01,04:42,0.85
2027-01-01,11:04,1.78
2027-01-01,17:12,0.88
2027-01-01,23:42,1.85
```

Then set the place and its time zone in `data/config.json`:

```json
{
  "place": "Porto de Salvador, Bahia, Brazil",
  "source": "Marinha do Brasil (CHM), station 31",
  "utcOffsetHours": -3
}
```

Now run:

```bash
node tools/build-data.mjs
```

It checks the file and tells you if a tide is missing, out of order or badly typed.

**No coefficient table?** Delete `data/coefficients.csv`. The script estimates the coefficient from the tidal range of your port. In Salvador this estimate stays about 3 points from the table on average, and 8 at most.

**Limits:** use local times with a fixed UTC offset. Daylight saving time is not handled. The face expects the usual pattern of alternating highs and lows, so places with one tide per day may not look right.

### 2. Switch the labels to English

![Portuguese and English versions side by side](docs/images/languages.png)

Copy everything from `i18n/en/images/` into `assets/trex3pro48/images/` and replace the existing files.

### 3. Use your own background

```bash
pip install pillow
python tools/set-background.py photo.jpg --lang en --brightness 0.5
```

The picture is cropped to a square and darkened so the numbers stay readable. Lower `--brightness` for more contrast. Leave out `--lang en` to keep the Portuguese labels. Only use pictures you have the right to use.

### 4. Give it your own ID

Change `appId` in `app.json` to another number, so your version does not replace this one on the watch. To publish in the Zepp store, use the ID given by the [Zepp console](https://console.zepp.com).

### 5. Try another watch

The layout is made for **round 480 × 480** screens. To try another model with that screen, replace the numbers in `platforms`, inside `app.json`:

| Watch | `deviceSource` | Status |
|---|---|---|
| T-Rex 3 Pro 48 mm | 10551552, 10551553, 10551555 | Runs on the author's watch |
| T-Rex 3 | 8716544, 8716545, 8716547 | Not tested |
| Balance 2 | 9568512, 9568513, 9568515 | Not tested |

The numbers come from the [official device list](https://docs.zepp.com/docs/reference/related-resources/device-list/). The T-Rex 3 Pro 44 mm has a 466 × 466 screen and would need resized images.

### 6. Change shapes and colours

`tools/build_assets.py` draws every image again. Edit the colours near the top and run:

```bash
pip install pillow numpy scipy fonttools pycairo
python tools/build_assets.py --lang en
```

## Alternative faces: amber series

Three more faces live in [`alternatives/`](alternatives/). They use the same tide table and add a **7-day coefficient strip** (today plus the next six days), the **last, next and following tides** with times and heights, the estimated **height right now**, and **sunrise / sunset**. Each folder is a complete Zepp OS project with its own `install.bat`.

| Folder | Look | How it shows rising / falling |
|---|---|---|
| [`alternatives/amber`](alternatives/amber) | All amber | The bar is a ramp: it climbs to the right while the tide rises and descends while it falls |
| [`alternatives/amber-colors`](alternatives/amber-colors) | Amber with colour | Same ramp, in blue while rising and orange while falling |
| [`alternatives/amber-curve`](alternatives/amber-curve) | Amber with a curve | A 25-hour tide curve that starts at the last tide, with a marker for now |

**Amber** (rising, falling, always-on):

![Amber face](docs/images/alt-amber.png)

**Amber colors:**

![Amber colors face](docs/images/alt-amber-colors.png)

**Amber curve:**

![Amber curve face](docs/images/alt-amber-curve.png)

To install one, open its folder and run `install.bat`, then scan the QR code as described in [Install](#install-it-on-your-watch). Things to know:

- Labels are in Portuguese (ÚLTIMA = last, PRÓXIMA = next, DEPOIS = after, ENCHENDO = rising, VAZANDO = falling, HOJE = today).
- The images and `utils/layout.js` of these three faces are pre-generated; the tools in `tools/` only rebuild the main face. The tide table in `utils/data.js` has the same format as the main face, so you can copy yours over it.
- The curve face draws about 190 images on screen against about 75 for the other two, so it is the heaviest of the three.
- The height "now" is a cosine interpolation between two tides, an estimate. Do not use it for navigation.

## How it works

```text
app.json               Name, ID, permissions and supported watches
watchface/index.js     The screen: creates and updates every element
utils/tide.js          Finds the previous and next tide, level and trend
utils/data.js          Generated data, do not edit by hand
data/                  Tide and coefficient tables you can edit
assets/                Images used on the watch
i18n/en/images/        English labels
tools/                 Data, background and image scripts
```

- Every minute, and whenever the screen comes back, the face finds the last and the next tide. A cosine curve between them gives the level, a common approximation for the height between high and low water.
- Steps, calories, battery and weather use native Zepp OS widgets bound to system data.
- Each part of the screen is built in isolation. If one fails, the rest keeps working and a short message shows the reason.
- When the table ends, on 31 December 2027, the tide area stops showing valid data. Add the new year to `data/tides.csv` and install again.

## Troubleshooting

| Problem | What to try |
|---|---|
| Developer Mode does not show up | Close the Zepp app completely and open it again |
| The old version stays on the watch | Remove the watch face in the Zepp app and scan again |
| Weather is empty or wrong | Open the Zepp app with location turned on and let it sync |
| Tide values show 0 | The date is outside the period of `data/tides.csv` |
| Red text at the bottom of the screen | Open an issue with a photo of it |

## License

Code and graphics: [MIT](LICENSE). Tide data, coefficient table and font have their own terms, see [NOTICE](NOTICE.md). In particular, ask the Brazilian Navy before using its tide tables commercially.

Made in Salvador by [Daniel Brandão](https://github.com/danielbranda0).
