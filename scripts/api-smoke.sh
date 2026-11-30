#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
USER_ID="${USER_ID:-1}"

# Helper to extract a JSON field via node (no jq dependency required).
json_get() {
  node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log($1);"
}

# 1. First feed page: should return 200 with 10 profiles and a non-null nextCursor.
echo "=== 1. First feed page ==="
FEED_PAGE_1=$(curl -sS -w "\nHTTP_STATUS:%{http_code}" "${BASE_URL}/api/feed?userId=${USER_ID}")
echo "$FEED_PAGE_1"
STATUS_1=$(echo "$FEED_PAGE_1" | sed -n 's/HTTP_STATUS://p')
if [ "$STATUS_1" != "200" ]; then
  echo "ERROR: Expected 200 on first feed page (got ${STATUS_1}). Did you run 'npx tsx scripts/seed.ts' or pass a valid USER_ID?"
  exit 1
fi
BODY_1=$(echo "$FEED_PAGE_1" | sed '/HTTP_STATUS:/d')
NEXT_CURSOR=$(echo "$BODY_1" | json_get "d.nextCursor ?? ''")
P1=$(echo "$BODY_1" | json_get "d.profiles[0].id")
P2=$(echo "$BODY_1" | json_get "d.profiles[1].id")
TARGET_ID=$(echo "$BODY_1" | json_get "d.profiles[2].id")

# 2. Next feed page using the cursor: should return 200 with the next batch of profiles (no overlap with page 1).
echo -e "\n=== 2. Next feed page using cursor ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" --get \
  --data-urlencode "userId=${USER_ID}" \
  --data-urlencode "cursor=${NEXT_CURSOR}" \
  "${BASE_URL}/api/feed"

# 3. Record impressions for two profile ids: should return 200 with {"recorded":2}.
echo -e "\n=== 3. Record impressions for two profile ids (${P1}, ${P2}) ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST "${BASE_URL}/api/impressions" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":${USER_ID},\"profileIds\":[${P1},${P2}]}"

# 4. Fresh feed without those two: should return 200 and exclude profile ids ${P1} and ${P2}.
echo -e "\n=== 4. Fresh feed without the two impressed profiles ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" "${BASE_URL}/api/feed?userId=${USER_ID}"

# 5. One-way LIKE: should return 201 with matched=false and match=null.
echo -e "\n=== 5. One-way LIKE (${USER_ID} -> ${TARGET_ID}) ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST "${BASE_URL}/api/swipe" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":${USER_ID},\"targetId\":${TARGET_ID},\"action\":\"LIKE\"}"

# 6. Reverse LIKE from the other user: should return 201 with matched=true and the match object.
echo -e "\n=== 6. Reverse LIKE (${TARGET_ID} -> ${USER_ID}) ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST "${BASE_URL}/api/swipe" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":${TARGET_ID},\"targetId\":${USER_ID},\"action\":\"LIKE\"}"

# 7. Same swipe again (idempotent duplicate): should return 200 with no error.
echo -e "\n=== 7. Same swipe again (${USER_ID} -> ${TARGET_ID} LIKE) ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST "${BASE_URL}/api/swipe" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":${USER_ID},\"targetId\":${TARGET_ID},\"action\":\"LIKE\"}"

# 8. PASS after LIKE on the same target: should return 409 CONFLICT.
echo -e "\n=== 8. PASS after LIKE on same target (${USER_ID} -> ${TARGET_ID}) ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST "${BASE_URL}/api/swipe" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":${USER_ID},\"targetId\":${TARGET_ID},\"action\":\"PASS\"}"

# 9. Self-swipe: should return 400 BAD_REQUEST.
echo -e "\n=== 9. Self-swipe (${USER_ID} -> ${USER_ID}) ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST "${BASE_URL}/api/swipe" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":${USER_ID},\"targetId\":${USER_ID},\"action\":\"LIKE\"}"

# 10. Unknown target: should return 404 NOT_FOUND.
echo -e "\n=== 10. Unknown target (${USER_ID} -> 99999999) ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST "${BASE_URL}/api/swipe" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":${USER_ID},\"targetId\":99999999,\"action\":\"LIKE\"}"

# 11. GET matches for both users: should return 200 and list each other as an active match.
echo -e "\n=== 11a. GET matches for user ${USER_ID} ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" "${BASE_URL}/api/matches?userId=${USER_ID}"

echo -e "\n=== 11b. GET matches for user ${TARGET_ID} ==="
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" "${BASE_URL}/api/matches?userId=${TARGET_ID}"
