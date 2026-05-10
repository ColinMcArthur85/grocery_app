# GROC-002 — Dark Mode Option

> **Status:** Draft
> **Created:** 2026-05-07
> **Ticket:** GROC-002

---

## 1. Problem Statement

The app scaffold uses a screaming white screen by default. This is blinding, particularly when checking or updating the Grocery App early in the morning or late at night. Users need an option to switch the UI to a dark theme.

---

## 2. Solution Overview

Implement a user-toggleable Dark Mode using `next-themes` (which is already installed in the package payload) and Tailwind CSS dark mode utilities. Add a theme toggle switch (System / Light / Dark) to the Settings page.

---

## 3. User Journey

**As the Household (Colin or Tonia):**
1. Open the Grocery App.
2. The app respects the OS/device system preference for light/dark mode by default.
3. To manually override, tap the **Settings** tab.
4. Locate the "Appearance" section.
5. Select "Light", "Dark", or "System".
6. The app instantly switches themes and remembers the preference across sessions on that browser.

---

## 4. Acceptance Criteria

- [ ] A user can toggle between "Light", "Dark", and "System" appearance on the Settings tab.
- [ ] Changing the theme instantly applies dark mode styling across the entire application shell (tab bar, background, text colors, etc.).
- [ ] The user's theme preference is saved in local storage and remembered on reload.
- [ ] If set to "System" (the default), the app automatically matches the device's system dark mode setting.
- [ ] No "flash of incorrect theme" (FOUC) when loading the app.

---

## 5. Out of Scope

- Synchronizing the dark mode preference to the user's database profile (it will remain a local device/browser setting via `next-themes` local storage).
- Advanced theming or custom accent colors.

---

## 6. Edge Cases & Error States

| Scenario | Expected behavior |
|---|---|
| User changes system theme while app is open and set to "System" | App updates immediately to match the new system theme. |
| User accesses app on a device without dark mode support | App falls back to the default Light mode. |

---

## 7. Ubiquitous Language Check

| Term used | Canonical? | Notes |
|---|---|---|
| App | ✅ | |
| Household | ✅ | |

---

## 8. Colin's Preferences Walkthrough

Before building, read `.claude/references/colin-preferences.md` and note any preference that applies:

- Keep things simple; standard shadcn/ui components (which use Tailwind's `dark:` classes natively) are perfect here. 

---

## 9. Schema / Data Model

No database changes required. Preference is stored in the browser's `localStorage`.

---

## 10. Files to Touch

| File | What changes |
|---|---|
| `src/components/providers.tsx` | Wrap the app with `<ThemeProvider>` from `next-themes` |
| `src/app/layout.tsx` | Ensure `suppressHydrationWarning` is on `<html>` to prevent FOUC |
| `src/app/(app)/settings/page.tsx` | Add the Theme selector UI (radio buttons, select, or toggle) |

---

## 11. Cost Impact

No third-party cost impact.

---

## 12. Open Questions

1. Should the theme toggle be placed in the Settings page, or easily accessible on the main UI? — *Assumption: Settings page is best to avoid cluttering the primary app interfaces.*

---

## 13. Sign-Off

- [ ] Colin has reviewed and approved this spec
- [ ] Acceptance criteria are testable
- [ ] Out-of-scope items confirmed