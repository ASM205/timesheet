# Timesheet App

A small React Native (Expo, TypeScript) app where a staff member submits timesheet entries, sees them grouped by week with totals, and keeps them after the app is closed and reopened.

Built in about 1 hour of the 2-hour budget, using Claude (browser chat) for generation and VS Code for every edit.

## Run it

```bash
npm install
npx expo start        # scan the QR code with Expo Go (same Wi-Fi)
npx expo start --tunnel   # if the QR code won't connect
npm test              # unit tests for the pure logic
```

Tested on a **physical Android phone via Expo Go**. iOS was not tested (see Limitations).

## What it does

- **Form:** date, start time, end time, unpaid break (minutes), optional note. Date and times use the native Android pickers.
- **Automatic total:** hours are calculated after removing the break, and shown live in the form before you submit.
- **Validation with clear messages:** empty fields, invalid times or dates, end not after start, break not a whole number, break not shorter than the shift, future dates, and overlap with an existing entry on the same day.
- **List:** each entry shows its date, times, hours and a `Submitted` status. Entries are grouped by week, each week has a subtotal, and a "This week" card shows the current week's total.
- **Persistence:** entries are saved on the device with AsyncStorage and reloaded on launch.
- **Extras beyond the brief:** "Repeat last shift" button, same-day overlap check, and a block on future dates.

## Project structure

```
App.tsx                      wires the hook to the form and list, handles safe-area insets
src/lib/types.ts             Entry type
src/lib/time.ts              parsing, validation, hours calculation, week start, formatting
src/lib/weeks.ts             group entries by week, date helpers
src/lib/overlap.ts           same-day overlap detection
src/lib/storage.ts           load/save with AsyncStorage
src/hooks/useEntries.ts      state + persistence + addEntry
src/components/EntryForm.tsx
src/components/EntryList.tsx
```

All logic lives in plain functions under `src/lib/` with no React or device dependencies, so it is unit tested. Components only display what the logic returns.

## Design decisions and assumptions

| Decision | Reason |
|---|---|
| **Work in integer minutes**, convert to hours only for display | Avoids floating-point errors. Stored entries hold `minutes`, not `hours`. |
| **Dates and times are plain strings** (`YYYY-MM-DD`, `HH:mm`), not `Date` objects | Avoids timezone shifts (`new Date("2026-12-20")` parses as UTC) and serialises cleanly to JSON. Date arithmetic uses UTC parts on those strings. |
| **Weeks run Monday to Sunday** | ISO convention. A Sunday entry belongs to the week that started the previous Monday (covered by a test). |
| **Weekly total is shown two ways** | A "This week" card for the current week, and a subtotal on each week group, so older weeks are still visible. |
| **Overnight shifts are rejected** | The brief asks for an error when end is before start. End equal to start is also rejected. |
| **Break is required** (enter `0` for none) | An empty field is an error rather than a silent default. Must be a whole number, and shorter than the shift. |
| **Overlap rule:** two entries on the same date overlap if each starts before the other ends | Back-to-back shifts (09:00-12:00 then 12:00-17:00) are allowed. |
| **Future dates blocked** | The picker has a maximum date (convenience), and `validateEntry` rejects them (the real guard). Only the date is checked, not the time of day, so today's shift can be entered before it finishes. |
| **`today` is a parameter of `validateEntry`** | Keeps the function deterministic so tests don't depend on the real clock. |
| **Weekly grouping is derived on render**, not stored | One source of truth (the flat entries array), nothing to keep in sync. |
| **Storage key is versioned** (`timesheet:entries:v1`) | Allows a migration if the data shape changes. Loaded data is shape-checked because TypeScript types don't exist at runtime. |
| **Save runs only after the initial load finishes** | Otherwise the empty starting array would overwrite saved data on startup. |

## Tests

Jest (`jest-expo`) covers:

- time parsing, date validation (including `2026-02-30` and leap years), hours calculation
- every validation rule, including empty fields, end before or equal to start, bad break values, future date, today allowed
- week start across month and year boundaries, and Sunday belonging to the previous Monday
- week grouping and totals, newest first
- overlap detection: partial, contained, containing, identical, back-to-back (allowed), different date (allowed)

UI behaviour was checked by hand on the phone (see the AI log for bugs found that way).

## Limitations and what I'd do with more time

- **Edit and delete entries.** Not built. This is the biggest gap for real use, and the next thing I'd add (long-press row, then Edit / Delete, with a confirm).
- **Save-failure feedback.** A failed write is currently swallowed. It should show a "Couldn't save" message.
- **Android only.** The form uses `DateTimePickerAndroid`, which doesn't exist on iOS. iOS would render the `<DateTimePicker>` component instead.
- **List is a `ScrollView` with `.map`**, fine for a small list but not virtualised. A `SectionList` (with the form as the header) is the production approach.
- **"Today" comes from the phone's clock**, so the future-date rule can be bypassed by changing it. A real app would validate on a server.
- **Only one status (`Submitted`).** Approval flow, backend sync and auth are out of scope.
- **Accessibility:** minimal labels only. It needs proper labels, larger touch targets and contrast checks.
- **More ideas I considered:** monthly summary with averages, month filter, CSV export through the share sheet, weekly hour target.

## How I used AI

**Workflow.** Claude in the browser for all generation, VS Code for all file changes (copy and paste between them, no agent). I planned before building: time budget, stack, data model and file structure, then worked in small steps, one file per prompt, in this order: pure logic and tests, storage and hook, form, list, then extras. I ran the app on my phone and committed after each step.

**What I used it for.** Planning and time-boxing, drafting the logic and test cases, explaining unfamiliar parts (Expo, TypeScript, mapping from Kotlin/Compose), choosing extras, and debugging from screenshots and error output.

**What I did myself.** Environment setup, running and testing every step on a real device, reading generated code before using it, deciding scope (which extras to add or skip), and diagnosing bugs.

### Where I caught or corrected the AI's output

> Fill in your own wording and add anything I've missed. These are the ones I know of.

1. **Bottom buttons covered the latest entry.** The generated `App.tsx` hard-coded `paddingTop: 48` and ignored the bottom inset, so content ran under the Android navigation bar. I found it on a real device. Fixed with `react-native-safe-area-context` and padding on `contentContainerStyle`.
2. **Duplicate import** in `EntryList.tsx` (`../lib/time` imported twice). Merged by hand.
3. **Duplicate entries after "Repeat last shift".** I expected the overlap check to block them. Cause: I had never created `src/lib/overlap.ts`, because the file was in an earlier reply and I skipped that step. Found by testing, then created the file, tests and wiring. Lesson: a one-file-at-a-time copy workflow needs a checklist of what has actually been created.
4. **Stale data.** Some duplicates were from a scratch "Add test entry" button used to verify persistence. Cleared the app's storage.
5. **Future-date change would have broken the existing tests** (they used a fixed date that became "the future"). Fix: pass a fixed `today` into `validateEntry` in tests. Also avoided a circular import by moving `todayString` into `time.ts` and re-exporting it from `weeks.ts`.
6. **[Add any others: lint warnings, picker quirks, jest setup errors, things you changed.]**

### What I'd tell someone reviewing AI-generated code

Read every line before pasting it. Run each step before moving on, and test on a real device, because the AI did not catch layout and safe-area issues. Keep logic in pure functions so the AI's output can be verified by tests rather than by trust.
