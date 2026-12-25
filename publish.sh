#!/usr/bin/env bash
set -euo pipefail
repo=danysdragons/cognitive-shuffle
url=https://github.com/$repo.git
gh api "repos/$repo" --jq .full_name
if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "$url"
fi
if [[ "$(git remote get-url --push origin)" != "$url" ]]; then
  echo "Unexpected push destination. Check origin." >&2
  exit 1
fi
git push -u origin main
if ! gh api "repos/$repo/pages" --jq .html_url 2>/dev/null; then
  gh api -X POST "repos/$repo/pages" -f 'source[branch]=main' -f 'source[path]=/docs' --jq .html_url
fi
gh api "repos/$repo/pages" --jq '{source,status,html_url}'
