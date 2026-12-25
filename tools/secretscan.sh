#!/bin/bash
# Fails if anything that looks like a key, token or password value is in the files that get published or committed.
# Run by tools/build.sh; also usable on its own: tools/secretscan.sh
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PAT='(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|gh[ousr]_[A-Za-z0-9]{30,}|(^|[^A-Za-z0-9])sk-[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{35}|xox[abpr]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|vercel_blob_rw_[A-Za-z0-9_]{10,}|[A-Za-z0-9_]*(TOKEN|SECRET|PASSWORD|API_KEY)[A-Za-z0-9_]*["'"'"']?\s*[:=]\s*["'"'"'][^"'"'"'$ {}]{6,}["'"'"'])'
hits=$(cd "$ROOT" && git ls-files -co --exclude-standard | grep -vE '\.(png|jpe?g|gif|webp|glb|ico)$' | grep -v '^tools/secretscan.sh$' | xargs -d '\n' grep -nIE "$PAT" 2>/dev/null)
if [ -n "$hits" ]; then echo "secret scan: something that looks like a key is in the repository — move it to a Vercel environment variable:" >&2; echo "$hits" | cut -c1-160 >&2; exit 1; fi
echo "secret scan ok"
