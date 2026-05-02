# Priority Inbox Frontend

Minimal Next.js frontend to display notifications with priority, pagination and details.

Quick start

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Start dev server:

```bash
npm run dev
```

Environment

- `NEXT_PUBLIC_NOTIFICATIONS_API` - optional override for the base API URL.
- `NEXT_PUBLIC_NOTIFICATIONS_AUTH_HEADER` - optional Authorization header value.
- The UI also lets you paste a token directly and stores it in local browser storage.

Query params supported on the home page:

- `page`
- `limit`
- `notification_type`

Notes

- Notifications are marked read locally when opened.
- Detail pages first try the notification id route, then fall back to a wider list lookup.
- The app will gracefully fall back to demo notifications if the API returns 401.
