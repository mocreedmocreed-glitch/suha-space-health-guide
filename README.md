# Suha – Astronaut Health Console (by Team Beanovators)

*Suha (السُّها) is a faint star in the Big Dipper that Arab astronomers used as an eyesight test. Suha helps astronauts see faint health signs early, before they grow.*

Prototype for the **NASA Space Apps Challenge 2026** challenge *Create Health Monitoring Software for Astronauts on Space Missions*.

One dashboard for **physical health, sleep and fatigue, and mental wellbeing**, with alerts that explain **why** they appeared and link to the related risk from NASA's Human Research Program.

> **All data is simulated.** This is not a medical device and does not diagnose or treat. Demo ranges are not medical thresholds.

## Run it

No installation. Open `index.html` in Chrome, Edge or Firefox.

Quick demo: on the sign-in page, click **Demo astronaut**, **Demo flight surgeon** or **Demo general user**.

## Three roles

| Role | What they see |
|---|---|
| Astronaut | Dashboard, daily check-in, physical health, sleep & fatigue, mood & wellbeing, alerts |
| Flight surgeon | Crew overview and crew alerts. Mood only when the astronaut shares it. Notes are never shared |
| General user | Explore the demo, track own health on Earth, or follow an analog-mission training routine |

## Key features

- **Green / yellow / red status**: safe, watch closely, needs medical attention.
- **SOS button**: sends latest readings and location to the flight surgeon with top priority and notifies Mission Control (simulated).
- **Wasl (وصل)**: daily notes from the flight surgeon, replies, and one-tap consultation requests.
- **Automatic danger signals**: simulated smartwatch and smart-suit readings feed the alert engine, so the medical team sees warning signs even if the astronaut does not ask.
- **Disorientation check** in the daily check-in, plus balance, nutrition, water, exercise, sleep, mood and stress tracking.
- **Crew tracker**: simulated beacons in the watch and suit show where each astronaut is. If a signal is lost (for example during a spacewalk), Suha automatically alerts the flight surgeon, notifies Mission Control (simulated), tells the nearest crewmate and shares the last known location.
- **Crew & chat**: list of registered astronauts, group chat, and one tap to ask the nearest crewmate for help.
- **Mars mode**: simulates the message delay between the ship and Earth (about 3 to 22 minutes one way on a real Mars trip; the demo uses 14 minutes, compressed to 8 seconds). Messages in Wasl and the Mission Control channel show "in transit" with a countdown, while alerts, SOS and the nearest crewmate keep working onboard. Linked to NASA's "Distance from Earth" hazard.
- **Radiation card**: simulated daily dosimeter readings, mission total and a demo budget (not a real limit), inspired by the CSA radiation monitoring work. Linked to NASA's "Space radiation" hazard, so all five hazards are now addressed.
- **Weekly health report**: a one-page summary per astronaut for the flight surgeon (readings, alerts with NASA risks, wellbeing if shared), printable or saved as PDF.
- **Suha noticed**: one friendly sentence on the dashboard that sums up today.
- **Full Arabic interface**: one button (ع / EN) switches every page to Arabic, right-to-left (js/i18n-ar.js). Ask Suha and Wasl understand Arabic and answer in Arabic.
- **Two doctors**: a flight surgeon (physical health) and a psychologist (mental health), each with their own pages, alerts and private Wasl channel. Demo replies in Wasl are simulated and answer in the language the astronaut writes in.
- **Devices page**: pair, sync, connect or disconnect the smartwatch, smart suit and a sleep ring (simulated Bluetooth), and see which device sends each reading.
- **Installable on phones (PWA)** when served from a website such as GitHub Pages (manifest.webmanifest + sw.js).
- **Space Academy (general users)**: 5 levels of space knowledge (5 questions each, pass with 4/5 to unlock the next), ranks from Space Cadet to Astronaut Candidate, XP and stars. Two mini games inspired by real astronaut tasks (docking with the station in microgravity, dodging debris on a spacewalk). The final reward: a learning certificate (not an official NASA certificate), a simulated talk with a fictional astronaut, and links to real NASA learning and internship pages. Suha cannot enrol anyone in a NASA test.
- **Ask Suha (assistant)**: an in-app agent that answers questions from the app's own data (status, sleep, vitals, mood, nearest crewmate) and can take actions (open the check-in, request a consultation, open SOS). It runs locally with rules and never diagnoses. Future plan: connect it to a large language model through a secure server.
- **Mission Control channel** in Wasl (simulated, not an official NASA service).
- **Original animated illustrations**: every page has its own hand-coded SVG scene.
- **Privacy by default**: mood is shared only if the astronaut agrees; notes are never shared.

## Project structure

```
index.html        page skeleton, loads the scripts in order
css/styles.css    visual identity (colors as variables)
js/data.js        DATA: simulated crew + 30 days of readings, demo ranges, alert rules, NASA resources
js/logic.js       LOGIC: alert engine and calculations (no HTML)
js/charts.js      COMPONENTS: SVG line and bar charts
js/art.js         ILLUSTRATIONS: original animated SVG scenes for each page
js/agent.js       ASSISTANT: the Ask Suha agent (rules + app data + actions)
js/i18n-ar.js     Full Arabic interface: dictionary + translator applied to every page
js/academy.js     Space Academy: levels, quizzes, games, certificate, astronaut chat
js/features.js    Day-2 features: Mars mode, radiation card, weekly report, Suha noticed, Arabic labels, PWA
js/app.js         UI: pages, router (URL hash), events, browser storage
```

To change a demo threshold, edit `METRICS` in `js/data.js`. To add an alert, add it to `ALERT_RULES` (data.js) and its check to `evaluateAlerts` (logic.js).

## NASA and partner resources used

- [5 Hazards of Human Spaceflight – NASA HRP](https://www.nasa.gov/hrp/hazards): our features are mapped to the five hazards (NASA space hazards page).
- [Risks of Human Spaceflight – NASA HRP](https://www.nasa.gov/hrp/risks): every alert rule is linked to one of these risks.
- [Monitoring Radiation for Astronaut Health – CSA](https://www.asc-csa.gc.ca/eng/news/articles/2026/2026-02-26-monitoring-radiation-astronaut-health.asp): basis for the simulated radiation card.

## Future plan

- Real smartwatch and smart-suit integration (today: simulated).
- Real link to a medical station on Earth and Mission Control, with a backend and encrypted accounts.
- Live video consultations in Wasl.
- Connect Ask Suha to a large language model through a secure server (API keys never in the browser).
- Real dosimeter data for the radiation card (today: simulated).
- Onboard first-aid guide written with medical experts.
- Validated wellbeing questionnaires chosen with psychologists.
- Full Arabic interface.

## Use of AI

Claude (Anthropic) was used for planning, UI design and code generation. The team reviewed, tested and adapted the result. No NASA logos or branding are used.

## Team

Suha by Team Beanovators · Al-Balqa Applied University · Amman, Jordan
