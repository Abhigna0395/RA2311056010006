"""Priority inbox for notifications.

Reads notifications from the evaluation API, calculates a practical priority
score (importance + recency), and prints the top unread items.
"""

from __future__ import annotations

import argparse
import heapq
import os
import sys
from datetime import datetime, timezone
from typing import Any, List, Sequence, Tuple

import requests

API_URL = "http://20.207.122.201/evaluation-service/notifications"
DEFAULT_TOP_N = 10

TYPE_WEIGHTS = {
    "Placement": 3,
    "Result": 2,
    "Event": 1,
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Show the top N most important unread notifications."
    )
    parser.add_argument(
        "--top",
        type=int,
        default=DEFAULT_TOP_N,
        help=f"How many notifications to display (default: {DEFAULT_TOP_N}).",
    )
    parser.add_argument(
        "--url",
        default=API_URL,
        help="Notifications API URL.",
    )
    parser.add_argument(
        "--auth-header",
        default=os.getenv("NOTIFICATIONS_AUTH_HEADER", "").strip(),
        help="Full Authorization header value, e.g. 'Bearer <token>' (optional).",
    )
    parser.add_argument(
        "--auth-token",
        default=os.getenv("NOTIFICATIONS_AUTH_TOKEN", "").strip(),
        help="Raw token value; sent as 'Bearer <token>' if provided (optional).",
    )
    return parser.parse_args()


def build_headers(auth_header: str | None, auth_token: str | None) -> dict[str, str]:
    headers: dict[str, str] = {}
    if auth_header:
        headers["Authorization"] = auth_header
    elif auth_token:
        headers["Authorization"] = f"Bearer {auth_token}"
    return headers


def maybe_prompt_auth(auth_header: str | None, auth_token: str | None) -> tuple[str | None, str | None]:
    # Only prompt when running interactively and no auth provided.
    if auth_header or auth_token or not sys.stdin.isatty():
        return auth_header, auth_token

    print("No authorization provided. You can paste a raw token or a full header.")
    print("If you paste a raw token, it will be sent as 'Bearer <token>'.")
    resp = input("Paste token or 'Bearer <token>' then press Enter (leave empty to use demo): ").strip()
    if not resp:
        return None, None
    if resp.lower().startswith("bearer "):
        return resp, None
    return None, resp


def fetch_notifications(url: str, headers: dict[str, str] | None = None) -> List[dict[str, Any]]:
    try:
        response = requests.get(url, headers=headers, timeout=12)
        response.raise_for_status()
    except requests.RequestException as exc:
        status_code = getattr(getattr(exc, "response", None), "status_code", None)
        if status_code == 401:
            # Instead of failing the run, fall back to local demo data so the
            # script remains usable when the environment isn't pre-authorized.
            print(
                "[E1001] API unauthorized — falling back to local demo notifications."
            )
            return demo_notifications()
        raise RuntimeError(f"[E1001] Could not fetch notifications from the API: {exc}") from exc

    try:
        payload = response.json()
    except ValueError as exc:
        raise RuntimeError("[E1002] API returned invalid JSON.") from exc

    return extract_notifications(payload)


def extract_notifications(payload: Any) -> List[dict[str, Any]]:
    if isinstance(payload, list):
        return [item for item in payload if isinstance(item, dict)]

    if isinstance(payload, dict):
        for key in ("notifications", "data", "items", "results"):
            value = payload.get(key)
            if isinstance(value, list):
                return [item for item in value if isinstance(item, dict)]

    raise RuntimeError("[E1003] Could not find a notification list in the API response.")


def is_unread(notification: dict[str, Any]) -> bool:
    if "read" in notification:
        return not bool(notification.get("read"))
    if "isRead" in notification:
        return not bool(notification.get("isRead"))
    if "status" in notification:
        return str(notification.get("status", "")).lower() != "read"
    return True


def get_type(notification: dict[str, Any]) -> str:
    raw_type = str(
        notification.get("type")
        or notification.get("Type")
        or notification.get("notificationType")
        or ""
    ).strip()
    return raw_type.title() if raw_type else "Unknown"


def get_message(notification: dict[str, Any]) -> str:
    return str(notification.get("message") or notification.get("Message") or "").strip()


def get_timestamp(notification: dict[str, Any]) -> str:
    return str(
        notification.get("timestamp")
        or notification.get("Timestamp")
        or notification.get("createdAt")
        or notification.get("created_at")
        or ""
    ).strip()


def timestamp_to_number(timestamp: str) -> float:
    if not timestamp:
        return 0.0

    normalized = timestamp.replace("Z", "+00:00")
    try:
        parsed = datetime.fromisoformat(normalized)
    except ValueError:
        return 0.0

    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)

    return parsed.timestamp()


def type_weight(notification_type: str) -> int:
    return TYPE_WEIGHTS.get(notification_type, 0)


def priority_score(notification: dict[str, Any]) -> float:
    notification_type = get_type(notification)
    weight = type_weight(notification_type)
    recency = timestamp_to_number(get_timestamp(notification))

    # Keep ordering simple: type importance first, recency as tie-breaker.
    return weight * 1_000_000_000_000 + recency


def top_notifications(notifications: Sequence[dict[str, Any]], limit: int) -> List[dict[str, Any]]:
    if limit <= 0:
        return []

    heap: List[Tuple[float, int, dict[str, Any]]] = []
    sequence = 0

    for notification in notifications:
        if not is_unread(notification):
            continue

        score = priority_score(notification)
        item = (score, sequence, notification)
        sequence += 1

        if len(heap) < limit:
            heapq.heappush(heap, item)
            continue

        if item > heap[0]:
            heapq.heapreplace(heap, item)

    return [notification for _, _, notification in sorted(heap, reverse=True)]


def format_notification(notification: dict[str, Any]) -> str:
    return f"[{get_type(notification)}] {get_message(notification)} - {get_timestamp(notification)}"


def demo_notifications() -> List[dict[str, Any]]:
    # Small set of sample notifications used when API access is blocked.
    return [
        {
            "id": "demo-1",
            "type": "Placement",
            "message": "Demo: Placement drive shortlist released.",
            "timestamp": "2026-05-02T09:00:00Z",
            "read": False,
        },
        {
            "id": "demo-2",
            "type": "Result",
            "message": "Demo: Result for Algorithms published.",
            "timestamp": "2026-05-02T08:30:00Z",
            "read": False,
        },
        {
            "id": "demo-3",
            "type": "Event",
            "message": "Demo: Campus talk at 5 PM.",
            "timestamp": "2026-05-01T17:00:00Z",
            "read": False,
        },
    ]


def main() -> None:
    args = parse_args()

    try:
        # If no auth provided via CLI/env and running interactively, prompt once.
        auth_header, auth_token = maybe_prompt_auth(args.auth_header or None, args.auth_token or None)
        headers = build_headers(auth_header, auth_token)
        notifications = fetch_notifications(args.url, headers=headers)
        ranked_notifications = top_notifications(notifications, args.top)
    except RuntimeError as exc:
        print(str(exc))
        return

    if not ranked_notifications:
        print("No unread notifications found.")
        return

    for notification in ranked_notifications:
        print(format_notification(notification))


if __name__ == "__main__":
    main()

