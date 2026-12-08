const KEY = "mn-slack-app"
const HOSTS = ["app.slack.com", "hackclub.slack.com", "hackclub.enterprise.slack.com"]

export function enabled() {
  try { return localStorage.getItem(KEY) === "1" } catch { return false }
}

export function setEnabled(on) {
  try { localStorage.setItem(KEY, on ? "1" : "0") } catch {}
}

// https://hackclub.slack.com/archives/C123/p1700000000123456?thread_ts=... -> slack://channel?...
export function deepLink(href) {
  let url
  try { url = new URL(href) } catch { return null }
  if (!HOSTS.includes(url.hostname)) return null

  const team = document.querySelector('meta[name="slack-team"]')?.content
  const [kind, first, second] = url.pathname.split("/").filter(Boolean)
  const channel = kind === "client" ? second : kind === "archives" ? first : null
  if (!team || !/^[CDG][A-Z0-9]+$/.test(channel || "")) return null

  const params = new URLSearchParams({ team, id: channel })
  const stamp = kind === "archives" && /^p(\d{7,})$/.exec(second || "")
  if (stamp) params.set("message", `${stamp[1].slice(0, -6)}.${stamp[1].slice(-6)}`)
  const thread = url.searchParams.get("thread_ts")
  if (stamp && thread) params.set("thread_ts", thread)

  return `slack://channel?${params}`
}

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (!enabled()) return

  const link = event.target.closest?.("a[href]")
  const target = link && deepLink(link.href)
  if (!target) return

  event.preventDefault()
  window.location.href = target
})
