"""
Reddit Scout v2 — 24/7 engine.

Runs on a schedule (GitHub Actions). Scans target subreddits, has Claude
score + draft replies, then:
  1. Writes all leads to leads.json (committed to the repo) — the Scout UI
     artifact pulls this file, so the app opens with fresh leads instantly.
  2. Pushes ONLY hot leads (score >= HOT_THRESHOLD) to Telegram with the
     link + ready-to-paste draft, so you can act from a notification.

This script never posts to Reddit. Read-only access only.

Env vars: REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, ANTHROPIC_API_KEY,
          TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
Deps:     pip install praw anthropic pyyaml requests
"""

import json
import os
import pathlib
import time

import anthropic
import praw
import requests
import yaml

HERE = pathlib.Path(__file__).parent
CONFIG = yaml.safe_load((HERE / "config.yaml").read_text())
STATE_FILE = HERE / "seen.json"
LEADS_FILE = HERE / "leads.json"

MODEL = "claude-sonnet-5"
HOT_THRESHOLD = 8          # Telegram ping only for these
LEAD_TTL_HOURS = 72        # drop leads older than this from leads.json
MAX_LEADS = 100


def load_json(path, default):
    if path.exists():
        try:
            return json.loads(path.read_text())
        except json.JSONDecodeError:
            return default
    return default


def telegram_send(text: str) -> None:
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    chat_id = os.environ.get("TELEGRAM_CHAT_ID")
    if not token or not chat_id:
        return
    requests.post(
        f"https://api.telegram.org/bot{token}/sendMessage",
        json={"chat_id": chat_id, "text": text, "disable_web_page_preview": True},
        timeout=30,
    )


def keyword_hit(text: str, keywords: list) -> bool:
    t = text.lower()
    return any(k.lower() in t for k in keywords)


def evaluate(client, game: dict, post):
    competitors = game.get("competitors") or []
    comp_line = (
        f"Honest games you can recommend before ours: {', '.join(competitors)}.\n"
        if competitors
        else ""
    )
    prompt = f"""You are helping a solo indie game dev (Isac, based in Sweden, who
also runs a commercial diving company) do authentic, non-spammy Reddit
participation. Here is a Reddit post from r/{post.subreddit.display_name}:

TITLE: {post.title}
BODY: {(post.selftext or "")[:2000]}

Our game: {game["name"]}. {game["pitch"]}
{comp_line}
{CONFIG["reply_rules"]}

Respond with ONLY a JSON object, no markdown fences:
{{
  "score": <1-10, how valuable is it for us to reply. 10 = someone explicitly
   asking for a game exactly like ours. 1 = irrelevant or spammy to reply>,
  "reason": "<one short phrase on why this score, e.g. 'directly asking for a
   bitlife alternative' or 'off-topic meme thread'>",
  "mentions_game": <true if the draft should mention our game, false if a
   purely helpful reply is smarter here>,
  "draft": "<the reply, following every rule above>"
}}"""
    msg = client.messages.create(
        model=MODEL, max_tokens=600,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = msg.content[0].text.strip()
    raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return None


def main() -> None:
    reddit = praw.Reddit(
        client_id=os.environ["REDDIT_CLIENT_ID"],
        client_secret=os.environ["REDDIT_CLIENT_SECRET"],
        user_agent=os.environ.get(
            "REDDIT_USER_AGENT",
            "reddit-scout v2 (read-only monitor by u/Wrexist)",
        ),
    )
    reddit.read_only = True
    claude = anthropic.Anthropic()

    seen = set(load_json(STATE_FILE, []))
    leads = load_json(LEADS_FILE, [])
    known_ids = {l["id"] for l in leads}
    cutoff = time.time() - CONFIG["lookback_minutes"] * 60
    hot = 0

    for game_id, game in CONFIG["games"].items():
        for sub_name in game["subreddits"]:
            try:
                for post in reddit.subreddit(sub_name).new(limit=50):
                    if post.id in seen or post.id in known_ids:
                        continue
                    if post.created_utc < cutoff or post.stickied:
                        continue
                    text = f"{post.title} {post.selftext or ''}"
                    if not keyword_hit(text, game["keywords"]):
                        continue

                    seen.add(post.id)
                    result = evaluate(claude, game, post)
                    if not result or result.get("score", 0) < CONFIG["min_score"]:
                        continue

                    lead = {
                        "id": post.id,
                        "game": game_id,
                        "sub": post.subreddit.display_name,
                        "title": post.title,
                        "body": (post.selftext or "")[:2000],
                        "url": f"https://reddit.com{post.permalink}",
                        "created": post.created_utc,
                        "comments": post.num_comments,
                        "score": result["score"],
                        "reason": result.get("reason", ""),
                        "mentions": bool(result.get("mentions_game")),
                        "draft": result["draft"],
                    }
                    leads.append(lead)
                    known_ids.add(post.id)

                    if lead["score"] >= HOT_THRESHOLD:
                        hot += 1
                        why = f" — {lead['reason']}" if lead.get("reason") else ""
                        tag = "" if lead["mentions"] else "\n(helpful-only reply, no product mention)"
                        telegram_send(
                            f"🎯 HOT {lead['score']}/10 — {game['name']}{why}\n"
                            f"r/{lead['sub']}: {lead['title']}\n"
                            f"{lead['url']}{tag}\n\n"
                            f"DRAFT (edit before posting!):\n{lead['draft']}"
                        )
            except Exception as e:
                print(f"r/{sub_name}: {e}")

    # prune + persist
    now = time.time()
    leads = [l for l in leads if now - l["created"] < LEAD_TTL_HOURS * 3600]
    leads.sort(key=lambda l: (-l["score"], -l["created"]))
    LEADS_FILE.write_text(json.dumps(leads[:MAX_LEADS], indent=1))
    STATE_FILE.write_text(json.dumps(sorted(seen)[-5000:]))
    print(f"Done. {len(leads)} live leads, {hot} hot pings sent.")


if __name__ == "__main__":
    main()
