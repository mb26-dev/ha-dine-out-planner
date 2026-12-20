<p align="center"><img src="https://raw.githubusercontent.com/mb26-dev/ha-dine-out-planner/main/images/banner.png" alt="Dine Out Planner" width="640"></p>

<p align="center">
<a href="https://github.com/hacs/integration"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5.svg" alt="HACS Custom"></a>
<a href="https://github.com/mb26-dev/ha-dine-out-planner/releases"><img src="https://raw.githubusercontent.com/mb26-dev/ha-dine-out-planner/main/.github/badge-release.svg" alt="Release v0.4.1"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="License MIT"></a>
<a href="https://ko-fi.com/mb26dev"><img src="https://img.shields.io/badge/Ko--fi-support-FF5E5B?logo=ko-fi&logoColor=white" alt="Ko-fi"></a>
</p>

Your favourite restaurants in Home Assistant: is it open right now, how long does the drive take with today's traffic, and is it open when your calendar says you're going there. One tap opens the navigation, another one reserves or calls.

## 📸 Screenshots

| Tonight's dinner | Find a place | Closed that day | Details |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/mb26-dev/ha-dine-out-planner/main/images/overview.png" width="200"> | <img src="https://raw.githubusercontent.com/mb26-dev/ha-dine-out-planner/main/images/search.png" width="200"> | <img src="https://raw.githubusercontent.com/mb26-dev/ha-dine-out-planner/main/images/problem.png" width="200"> | <img src="https://raw.githubusercontent.com/mb26-dev/ha-dine-out-planner/main/images/details.png" width="200"> |

## Features

- **Search by name or cuisine** around where you are right now (`italian`, `sushi`, `thai`, …), with an *Open now* filter and a 2 to 30 km radius. Tap the heart to keep a place.
- **Live status for every favourite**: open, closes soon, opens soon, closed, special hours on holidays, temporarily or permanently closed. A ring shows how much of today's opening time is left, a band shows the whole week.
- **Live traffic**: drive time with today's traffic, the usual drive time and the delay in between.
- **Calendar check**: events in your calendars that point to a restaurant (a Google Maps link, a favourite's name or an address) are checked against the opening hours at that exact time, holidays included. If it is closed or closes soon after you arrive, you get a notification with up to three open favourites of the same cuisine.
- **Leave-by reminder**: two hours before the event the drive is calculated with live traffic, and all your phones get *Leave in 10 min* with a Navigate button. If the traffic gets much worse after that, one update follows.
- **Navigation and reservation**: Google Maps or Waze, your own reservation link (LINE, WhatsApp, booking page), the restaurant's website or a call.
- **Follows you when you travel**: distances and the *Nearby* tab use the first person of your group with a fresh location, and home otherwise.
- **Automations**: one device per favourite with `binary_sensor.dop_<name>_open`, `sensor.dop_<name>_status` and `sensor.dop_<name>_travel_time`, plus `sensor.dine_out_planner_next_dine_out`, `sensor.dine_out_planner_leave_by` and the events `dine_out_planner_leave_now`, `dine_out_planner_event_problem` and `dine_out_planner_favourite_closed_permanently`.
- **Six languages**: card, settings and push notifications in English, German, Spanish, French, Chinese (Simplified) and Thai. The card follows each user's Home Assistant language, or a language you set per card.
- **Budget guard**: every Google request is counted per month, live traffic per route element as Google bills it. Traffic is only fetched for places that are open or open within the hour, at most every 30 minutes while a card is on screen, and spread evenly over the month. Defaults stay inside Google's free monthly caps (900 for Places, 4,500 for Routes); searches, photos and route lists stop before the limit, calendar reminders keep working a little longer.
- **Restart-proof (optional)**: if Home Assistant restarts often, turn on *Keep Google data across restarts* in the settings. Opening hours and today's photo links are then stored locally and only refreshed once a day, instead of on every restart. Google's terms only allow storing place IDs, so it is off by default; turning it off deletes the local copy.

## Installation

### HACS (recommended)

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mb26-dev&repository=ha-dine-out-planner&category=integration)

1. Open **HACS** in Home Assistant, search for **Dine Out Planner** and install it.
2. Restart Home Assistant.
3. **Settings → Devices & services → Add integration → Dine Out Planner**.

<details>
<summary>Not showing up in HACS yet? Add it as a custom repository</summary>

1. HACS → ⋮ → **Custom repositories** → add `https://github.com/mb26-dev/ha-dine-out-planner`, type **Integration**.
2. Install **Dine Out Planner** and restart Home Assistant.

</details>

### Manual

Copy `custom_components/dine_out_planner` into your `config/custom_components/` folder and restart Home Assistant.

The card is part of the integration and loads by itself. Add it to a dashboard with:

```yaml
type: custom:dine-out-planner-card
title: Dining out
```

| Option | Default | |
|---|---|---|
| `title` | none | Heading above the card |
| `layout` | `full` | `compact` shows the next dinner and every favourite nearby that is open right now, closed ones are left out; good for the home dashboard and wall panels |
| `default_tab` | `nearby` | `all` starts with all favourites instead of the ones nearby |
| `show_search` | `true` | Search field and cuisine chips |
| `show_budget` | `true` | Monthly API usage in the footer |
| `frame` | `default` | `gold` gives the card a dark background with a glowing gold frame, for gold-themed dashboards |
| `language` | `auto` | `en`, `de`, `es`, `fr`, `zh` or `th`; `auto` follows the user's Home Assistant language |

## Google API key

1. In the [Google Cloud Console](https://console.cloud.google.com/), create a project with billing enabled.
2. Enable **Places API (New)** and **Routes API**.
3. Create an API key and restrict it to these two APIs.
4. Optional but recommended: set a daily quota for both APIs in the console as a second safety net.

Enter the key when you add the integration. It is only used by Home Assistant and never sent to the browser.

### What it costs

Google bills per request and includes a free monthly volume per request type. Dine Out Planner keeps the number of requests small:

| Request | When | Typical month (20 favourites) |
|---|---|---|
| Place details (opening hours, rating, phone) | once a day per favourite | about 600 |
| Search | each time you search | as many as you search |
| Photo | at most once a day per favourite, only for tiles you look at | up to 600 |
| Route list with traffic | when the card opens (at most every 10 min) or after you moved more than 1 km | depends on use |
| Route for an event | twice per event | 2 per dinner |

The open/closed status is calculated locally every minute from the stored hours, so it costs nothing. Set the monthly limits under **Configure → Settings**; `sensor.dine_out_planner_api_usage` shows how much is used.

## Settings

**Configure** on the integration offers three things:

- **Settings**: the people in your group (default `person.magnus` and `person.bow`; the first one with a fresh location is the starting point), the notify services that get reminders (all of them do), the calendars to check, travel mode (car, scooter or walking), navigation app, nearby radius, calendar look-ahead, default dinner length, leave-by buffer, time of the daily refresh and the monthly API limits.
- **Manage favourites**: rename, change the cuisine, add your own reservation link or a note, or remove a favourite.
- **Import Google Maps links**: paste one link per line, short links included.

### Calendar tips

The calendar check finds the restaurant in this order:

1. a Google Maps link in the event location or description,
2. the name of a favourite in the location or the title,
3. any other address in the location field (one search, remembered for that event).

All-day events and events without a location are ignored.

## Privacy

Only the Google place IDs of your favourites and what you typed yourself (names, notes, links) are stored. Opening hours, ratings, photos and routes stay in memory and are fetched again, as Google's terms require.

## Support

If Dine Out Planner saves you a closed-door evening, you can [buy me a coffee on Ko-fi](https://ko-fi.com/mb26dev).

## License

MIT
