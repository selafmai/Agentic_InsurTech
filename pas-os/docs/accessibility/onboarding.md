# Onboarding accessibility notes (concert weather demo)

**Target:** WCAG 2.1 AA for zero-party capture and consent steps (PRD NFR).

## Scope

- Static embed: `demos/concert-weather/onboarding/index.html`
- Automated checks: `tests/onboarding-a11y.test.ts` (structure + axe critical/serious)

## Checklist (baseline)

| Criterion | Onboarding status | Follow-up |
|-----------|-------------------|-----------|
| 1.3.1 Info and relationships | `label[for]`, `fieldset`/`legend`, `aria-labelledby` on form | Wire live React/widget with same semantics |
| 2.4.6 Headings and labels | `h1` page title, `h2` section | Add step indicator when multi-page |
| 3.3.2 Labels or instructions | Event ID + consent hint copy | Localize strings |
| 4.1.2 Name, role, value | Native controls only in v1 HTML | Audit custom components in embed SDK |

## Test commands

```bash
cd pas-os && npm install && npm test
```

## Not yet covered

- Color contrast on branded theme (pending design tokens)
- Keyboard trap tests in modal consent flow
- Screen reader announcement for parametric trigger alerts (settlement UX)