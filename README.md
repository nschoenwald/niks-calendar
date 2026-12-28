# Nik's Calendar

[![Foundry VTT](https://img.shields.io/badge/Foundry%20VTT-V14-orange.svg)](https://foundryvtt.com)
[![Systems](https://img.shields.io/badge/Systems-Any-blue.svg)](https://foundryvtt.com/packages/systems)
[![Latest Release](https://img.shields.io/github/v/release/nschoenwald/niks-calendar?color=purple)](https://github.com/nschoenwald/niks-calendar/releases/latest)
[![Latest Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-calendar/latest/module.zip?label=latest%20downloads)](https://github.com/nschoenwald/niks-calendar/releases/latest)
[![Total Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-calendar/module.zip?label=total%20downloads)](https://github.com/nschoenwald/niks-calendar/releases)

A calendar and clock for your world, with moons, seasons, weather, events and nights that can get dark. Works with **any game system** in **Foundry VTT v14** (14.371 or newer).

---

## ✨ Features

- **Calendar bar**: Date, time, a small sky with sun or moon, the phases of the moons, and the weather. Today's events are shown below it. Click the date to open the calendar. In the settings, every user can hide the moons and make the bar more transparent. It is fully visible while you point at it.
- **Top or bottom**: Drag the bar to the top or bottom of the screen. Every user has their own position.
- **Time buttons**: Your own steps, such as 10 minutes, 1 hour, 8 hours and 1 day, forward and back.
  - **Click** advances by that amount: 10:31 becomes 10:41.
  - **Shift and click** advances **to the next full** one: 10:31 becomes 10:40. The setting **Click on a time button** swaps the two. Buttons that go to the next full one are underlined, and the tooltip shows the resulting time.
  - The gear in the time menu changes the buttons, up to six. Every GM has their own.
- **Time menu** (clock button):
  - Every step in both ways, each button showing where it leads.
  - To the next dawn, noon, dusk, midnight or event.
  - Type a time: `45m`, `1d 4h`, `-2h`, `18:30` for the next half past six, or `>15m` for the next full quarter of an hour.
  - **Set date and time**, where you choose whether time passes or the date was only wrong.
  - **Undo** for the last changes.
- **In combat**: The bar hides until combat is over. Every user can choose a smaller bar or no change instead.
- **Without players** (off by default): The bar can hide while no players are connected. Every GM decides that for themselves.
- **Running clock**: Start it with the play button. It stops while the game is paused and during combat. The speed is a setting. GMs who don't use the clock can hide the button in the settings.
- **Calendar window**: Months with full and new moons, weather and events. Select a day to see its sunrise and sunset, season, moons, weather and events. Double-click a day to add an event.
- **Events**: Once, or every few days, weeks, months or years, or at every full moon. With length, color, icon and description, for everyone or only for the GM. When an event begins, a reminder can appear in chat. Events are journal pages in a journal named **Calendar**.
- **List of events**: All events in one window, sorted by when they happen next, with a search in names and descriptions. Open it with the list button in the calendar window or by right-clicking the bar.
- **Weather** (off by default): Choose a climate in **Set Up Calendar** to turn it on. The weather fits the climate and season, and always stays the same for a day. GMs see the weather of days to come, and can change it or roll again. Scenes can have their own climate.
- **Dark nights** (off by default): With the setting **Scenes get dark at night**, scenes with **Global Illumination** get dark at dusk and bright at dawn. You choose how dark, and whether full moons make nights a little brighter. Each scene can switch this on or off in the **Environment** tab of its configuration. A locked darkness level is never changed. When you switch it off again, scenes go back to the darkness level they had before.
- **Weather on scenes** (off by default): Shows rain, snow and fog with Foundry's scene effects.
- **Matches your interface**: Follows Foundry's light and dark themes and Carolingian UI.

---

## 📅 Calendars

| Calendar | Setting |
|---|---|
| Gregorian | Earth |
| Hijri | Earth, the Islamic calendar with fixed rules. Can be a day or two off from calendars that wait for the new moon to be seen |
| Simple Fantasy Calendar | Any world. 12 months of 30 days, a good start for your own calendar |
| Golarion: Absalom Reckoning, Imperial Calendar | Pathfinder |
| Pact Standard | Starfinder |
| Greyhawk, classic | Greyhawk with 364 days |
| Barovia | Ravenloft |
| Krynn | Dragonlance, with Solamnic or elven names |
| Athas | Dark Sun |
| Mystara | Mystara |
| Cerilia | Birthright |
| Exandria | Critical Role |
| The Empire | Warhammer Fantasy |
| Third Imperium | Traveller. Days are counted through the year |
| Forbidden Lands | Forbidden Lands |
| Drakkenheim | Drakkenheim |
| Intergalactic Astramark | Trisurus |
| Renescara | Renescara |
| Harptos, Khorvaire | Forgotten Realms and Eberron. With the D&D 5e system, its own versions are used, and this module adds moons and daylight |
| Greyhawk | Greyhawk with 360 days, from the D&D 5e system |
| From the system | The calendar your game system uses |

Not everything about these calendars is defined in the official books. Where moons, seasons or names aren't, this module uses values that fans use, or its own.

**Your own calendar**: In **Set Up Calendar**, choose the calendar that comes closest and click **Duplicate…**. There you can change the names of months, days of the week, festivals, moons and seasons, and the colors of the moons. The pen button renames your own calendars again. For other lengths of months or weeks, export the calendar, change the file, and import it. The same file also takes a calendar to another world.

---

## ⚙️ For GMs

- **First start**: A window asks for the calendar, the current date and the climate. You find it again in **Game Settings → Configure Settings → Nik's Calendar**.
- **What players see**: The exact time, only the time of day ("Evening"), or only the date. Players see the weather up to today and the events you share.
- **Only one calendar module**: Simple Timekeeping and Calendaria also replace the calendar of the world. While one of them is active, Nik's Calendar stays off and tells you so.
- **Changing the calendar** keeps the time that has passed in your world, so the date changes. Set the date in the same window. Events keep their date numbers and may need a look.
- **D&D 5e**: This calendar takes the place of the system's own. Rests, items that recover at dawn or dusk, and bastions keep working. Advancing exactly to sunrise counts as sunrise.
- **Pathfinder 2e and Starfinder 2e**: Choose the calendar **From the system** to see the same date and time as in the World Clock, with its date theme. Other calendars count on their own. With the setting **Sunrise and sunset** on **Always the same**, the World Clock's dawn and dusk are used. If a scene's darkness follows the World Clock, this module leaves it alone. With rules-based vision, Foundry can't tell which scenes are outdoors, so set **Darkness follows the time of day** to **Yes** in those that are.
- **Correcting a date** causes no recovery and no reminders. Effects with a duration can still run out, because Foundry checks them itself.
- **Keyboard**: Shortcuts for the bar, the calendar, the list of events and the first time button can be set in **Configure Controls**. They have no keys at first.
- **Hidden bar**: The calendar also has a button in the **Journal Notes** controls on the left.

---

## 🧑‍💻 For Module Developers

**API**: on `game.modules.get("niks-calendar").api` and `globalThis.NiksCalendar` after `init`. Dates are `{ year, month, day }`, with the year as shown and month and day from 1. Festivals between months count as months.

- `now()`: date and time, and `text` with both in words.
- `sunrise(date)`, `sunset(date)`: decimal hours, today by default.
- `moons(date)`: name, phase and illumination of each moon.
- `weather(date, climate)`: type, temperature in °C, wind and precipitation, or `null` without weather.
- `setWeather({ type, temperature }, { date, days, climate })`: change the weather, or undo changes with `null`.
- `advanceBy("1d 4h")`: change the time by an amount. GM only, like the next one.
- `advanceToNext("10m")`: to the next full amount, a time of day (`"18:30"`), or `"dawn"`, `"noon"`, `"dusk"`, `"midnight"`.
- `getEvents({ from, to })`: events the user can see.
- `createEvent({ name, text, hidden, event })`, with `event`:
  ```js
  {
    start: { year: 4724, month: 4, day: 12, hour: 18, minute: 30 }, // hour: null for all day
    days: 1,
    repeat: { unit: "week", every: 2, until: null }, // none, day, week, month, year or moon
    color: "#c9593f", icon: "fa-solid fa-star",
    remind: "gm" // none, gm or players
  }
  ```
- `registerCalendar(id, config)`: add a calendar from your module, in `init`. `config` has the format of Foundry's `CONFIG.time.worldCalendarConfig`.
- `openCalendar(date)`: open the calendar window.
- `openEvents()`: open the list of events.

**Hooks**, called on every client when time goes forward, with `{ from, to }` in seconds of world time: `niks-calendar.dayChanged`, `.sunrise` and `.sunset` (with `count`), `.seasonChanged`, `.weatherChanged` (with `weather` and `previous`), `.eventStarted` (with `event`).

**World time**: The calendar is Foundry's own, at `game.time.calendar`. Corrected dates have `options.niksCalendar.correct` in the `updateWorldTime` hook.

---

## 📜 Credits and Rights

- Names and dates of several calendars are based on [Calendaria](https://github.com/Sayshal/Calendaria) by 3 Death Saves (MIT license, see `LICENSE`).
- Nik's Calendar is unofficial Fan Content permitted under the [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy). Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.
- Nik's Calendar uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's Fan Content Policy ([paizo.com/licenses/fancontent](https://paizo.com/licenses/fancontent)). Nik's Calendar is not published, endorsed, or specifically approved by Paizo. For more information about Paizo Inc. and Paizo products, visit [paizo.com](https://paizo.com/).
- The calendars of Exandria (Critical Role Productions), Warhammer Fantasy (Games Workshop), Traveller (Mongoose Publishing, Far Future Enterprises), Forbidden Lands (Free League Publishing) and Drakkenheim (Dungeon Dudes, Ghostfire Gaming) are unofficial fan content. Their names are the property of their owners, who have not published, endorsed or approved this module.
- Renescara is a setting by Tyler (Sayshal), free to use.

---

## 📦 Installation

Paste this manifest URL in **Add-on Modules → Install Module**:
```
https://github.com/nschoenwald/niks-calendar/releases/latest/download/module.json
```

Requires **Foundry VTT 14.371** or newer. Works with any game system.

---

## Modules by Nik

All modules by Nik, with what they do: **[nschoenwald.github.io](https://nschoenwald.github.io/)**
