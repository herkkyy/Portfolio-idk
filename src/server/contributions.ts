type Day = { date: string; count: number };
type Result = { days: Day[] | null; status: number; seconds: number };

function calendar(days: Day[]) {
  // GitHub's calendar starts on a week boundary and may include extra days.
  const sorted = days.sort((a, b) => a.date.localeCompare(b.date)).slice(-365);
  if (sorted.length !== 365 || sorted.some(({ date, count }, index) =>
    !/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
    !Number.isSafeInteger(count) || count < 0 ||
    (index && Date.parse(date) - Date.parse(sorted[index - 1].date) !== 86400000)
  )) throw new Error("Incomplete calendar");
  return sorted;
}

// Public day cells carry only a relative level. The matching tooltip contains the count.
export function parseCalendar(html: string) {
  const counts = new Map<string, number>();
  for (const [, id, value] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g)) {
    counts.set(id, value === "No" ? 0 : Number(value.replaceAll(",", "")));
  }
  const days = [];
  for (const [tag] of html.matchAll(/<td\b[^>]+>/g)) {
    const id = tag.match(/\bid="(contribution-day-component-[\d-]+)"/)?.[1];
    const date = tag.match(/\bdata-date="([\d-]+)"/)?.[1];
    if (id && date) days.push({ date, count: counts.get(id) ?? NaN });
  }
  return calendar(days);
}

async function loadCalendar(): Promise<Result> {
  const token = process.env.GITHUB_TOKEN;
  const init = { signal: AbortSignal.timeout(5500), cache: "no-store" as const };
  const response = token ? await fetch("https://api.github.com/graphql", {
    ...init, method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: '{user(login:"herkkyy"){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}' }),
  }) : await fetch("https://github.com/users/herkkyy/contributions", {
    ...init, headers: { "Accept-Language": "en-US" },
  });
  if (response.status === 429 || (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0")) {
    const reset = Number(response.headers.get("x-ratelimit-reset")) - Date.now() / 1000;
    return { days: null, status: 429, seconds: Math.ceil(Math.max(60, reset, Number(response.headers.get("retry-after")) || 0)) };
  }
  if (response.status === 401) return { days: null, status: 200, seconds: 300 };
  if (!response.ok) throw new Error("GitHub unavailable");
  if (!token) return { days: parseCalendar(await response.text()), status: 200, seconds: 3600 };
  const { data, errors } = await response.json();
  if (errors?.some((e: { type: string }) => e.type === "RATE_LIMITED")) {
    return { days: null, status: 429, seconds: 600 };
  }
  if (errors) throw new Error("GitHub calendar unavailable");
  const weeks: { contributionDays: { date: string; contributionCount: number }[] }[] =
    data.user.contributionsCollection.contributionCalendar.weeks;
  const days = weeks.flatMap((week) => week.contributionDays.map(({ date, contributionCount }) =>
    ({ date, count: contributionCount })));
  return { days: calendar(days), status: 200, seconds: 3600 };
}

let pending: Promise<Result> | undefined;
let cached: { result: Result; until: number } | undefined;
export function getCalendar() {
  if (cached && cached.until > Date.now()) return cached.result;
  return pending ??= loadCalendar()
    .catch(() => ({ days: null, status: 502, seconds: 60 }))
    .then((result) => {
      cached = { result, until: Date.now() + result.seconds * 1000 };
      pending = undefined;
      return result;
    });
}
