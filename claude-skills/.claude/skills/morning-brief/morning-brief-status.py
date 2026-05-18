import pathlib, os, json
home = pathlib.Path.home()
cfg  = home / ".claude" / "morning-brief.config.json"
keys = home / ".claude" / "google-oauth.keys.json"
if not cfg.exists():
    print("FIRST_RUN")
else:
    c = json.loads(cfg.read_text())
    missing = []
    if c.get("sources", {}).get("calendar") and not keys.exists():
        missing.append("google_keys")
    if c.get("sources", {}).get("jira") and not os.environ.get("JIRA_API_TOKEN"):
        missing.append("jira_token")
    print("INCOMPLETE:" + ",".join(missing) if missing else "READY")
