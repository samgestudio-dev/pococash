# 0017 · English and Taglish; every text is a string

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-12-23
- **Source:** PRODUCT.md → "Languages", `shared/strings/`

## Context
Most borrowers in the Philippines mix Tagalog and English. The app was English only, with its texts typed into the pages.

## Decision
- Two languages: English (the source) and Taglish. Chosen on the first opening, after the splash; changed in Account → Language, at once.
- Every text has an id in `shared/strings`. No translation yet: the English shows, never a blank.
- Legal documents stay in English until Legal gives a translation.
- Taglish is `<html lang="fil">` and `fil-PH` towards the phone and the server.

## Consequences
- Whole sentences with variables, so the word order can change; plural forms have their own strings.
- Taglish runs longer: pages must hold about 40 % more text (Tune → Language → Test language shows it).
- The server answers in the app's language for the texts it owns.
