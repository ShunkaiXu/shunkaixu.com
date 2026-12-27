// Keep counting visits in the existing Cloudflare KV namespace, without a public leaderboard.
fetch('/api/hello', {method: 'POST', credentials: 'same-origin'}).catch(() => {});
