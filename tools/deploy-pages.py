#!/usr/bin/env python3
"""Deploy a static export directory to Cloudflare Pages (direct upload).

Usage: deploy-pages.py <dist_dir> <project_name> [branch]
Branch defaults to "preview" (a preview deployment). Use "main" for production.

Auth: account-scoped calls go through the custom.cloudflare Secure Vault
surrogate (cf.py). Asset uploads use the short-lived JWT from the Pages
upload-token endpoint, exactly like wrangler does.
"""
import base64
import json
import mimetypes
import os
import sys
import urllib.request

sys.path.insert(0, "/home/hatch/workspace/karnet/telegram-bot/serverless/deploy")
from cf import call  # noqa: E402
from blake3 import blake3  # noqa: E402

ACCOUNT_ID = "dee4b3c7d7946a6dd442f664472670a4"
API = "https://api.cloudflare.com/client/v4"


def file_hash(path: str, data: bytes) -> str:
    ext = os.path.splitext(path)[1]
    return blake3(base64.b64encode(data) + ext.encode()).hexdigest()[:32]


def jwt_post(path: str, jwt: str, payload) -> dict:
    body = json.dumps(payload).encode()
    req = urllib.request.Request(API + path, data=body, method="POST")
    req.add_header("Authorization", f"Bearer {jwt}")
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as exc:
        return json.loads(exc.read().decode() or "{}")


def main() -> int:
    dist, project = sys.argv[1], sys.argv[2]
    branch = sys.argv[3] if len(sys.argv) > 3 else "preview"

    files = {}
    for root, _dirs, names in os.walk(dist):
        for name in names:
            full = os.path.join(root, name)
            rel = "/" + os.path.relpath(full, dist).replace(os.sep, "/")
            with open(full, "rb") as fh:
                data = fh.read()
            files[rel] = (file_hash(rel, data), data)
    print(f"{len(files)} files, {sum(len(d) for _, d in files.values()) / 1e6:.1f} MB")

    out = call("GET", f"/accounts/{ACCOUNT_ID}/pages/projects/{project}/upload-token")
    if not out.get("success"):
        raise RuntimeError(f"upload-token failed: {out.get('errors')}")
    jwt = out["result"]["jwt"]

    # Upload assets in batches (API limit: 40 MB and 1000 files per request).
    items = []
    for rel, (h, data) in files.items():
        ctype = mimetypes.guess_type(rel)[0] or "application/octet-stream"
        items.append({"key": h, "value": base64.b64encode(data).decode(),
                      "metadata": {"contentType": ctype}, "base64": True})
    batch, batch_bytes = [], 0
    batches = []
    for it in items:
        size = len(it["value"])
        if batch and (batch_bytes + size > 35_000_000 or len(batch) >= 900):
            batches.append(batch)
            batch, batch_bytes = [], 0
        batch.append(it)
        batch_bytes += size
    if batch:
        batches.append(batch)
    for i, b in enumerate(batches):
        out = jwt_post("/pages/assets/upload", jwt, b)
        if not out.get("success"):
            raise RuntimeError(f"asset upload batch {i} failed: {out.get('errors')}")
        print(f"uploaded batch {i + 1}/{len(batches)} ({len(b)} files)")

    hashes = sorted({h for h, _ in files.values()})
    out = jwt_post("/pages/assets/upsert-hashes", jwt, {"hashes": hashes})
    if not out.get("success"):
        raise RuntimeError(f"upsert-hashes failed: {out.get('errors')}")

    manifest = {rel: h for rel, (h, _) in files.items()}
    boundary = "----pagesdeploy"
    parts = []

    def part(pname, data: bytes, ctype="text/plain"):
        head = (f"--{boundary}\r\nContent-Disposition: form-data; "
                f"name=\"{pname}\"\r\nContent-Type: {ctype}\r\n\r\n")
        parts.append(head.encode() + data + b"\r\n")

    part("manifest", json.dumps(manifest).encode(), "application/json")
    part("branch", branch.encode())
    part("commit_message", b"Sarraff SEO additive upgrade preview (static export)")
    body = b"".join(parts) + f"--{boundary}--\r\n".encode()
    out = call("POST", f"/accounts/{ACCOUNT_ID}/pages/projects/{project}/deployments",
               body, f"multipart/form-data; boundary={boundary}")
    if not out.get("success"):
        raise RuntimeError(f"deployment failed: {out.get('errors')}")
    dep = out["result"]
    print(f"deployment {dep['id']} env={dep.get('environment')} url={dep.get('url')}")
    print(f"aliases: {dep.get('aliases')}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
