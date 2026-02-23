# Vibe Dice — Chennai Vintage Map MVP

Runnable front-end MVP implementing the PRD flows:

1. Onboarding + Google auth (mock)
2. Preferences capture and persistence
3. Chennai event discovery map with preference filters
4. Join/create event rooms + lightweight live chat
5. Meetup intent confirmation + revoke

## Run locally

```bash
python3 -m http.server 4173
```

Open: `http://localhost:4173`

## Notes

- Data persistence uses `localStorage` only (MVP scope).
- Google auth is mocked with an explicit action button.
- Chennai-only locality list and 18+ age ranges are enforced in UI.
- Includes reduced-motion support and vintage postcard design cues.
