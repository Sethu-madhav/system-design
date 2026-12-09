import { defineLesson, defineScene, figure, md } from "@/content/author"

const eveningSlowdown = figure({
  phones: { kind: "mobile", label: "Evening users", at: [0, 1] },
  server: { kind: "server", label: "App server", at: [3, 1] },
  db: { kind: "db", label: "Database", at: [6, 1] },
}, "The photo app runs fast at noon, then slows down every evening.", (s) => [
  s.send("phones", "server", "GET /feed"),
  s.send("server", "db", "query"),
  s.note("server", "slow at 8 pm"),
])

const dailyToRps = figure({
  users: { kind: "mobile", label: "10M daily users", at: [0, 0] },
  day: { kind: "internet", label: "200M views a day", at: [3, 0] },
  server: { kind: "server", label: "App server", at: [6, 0] },
}, "200 million daily feed views average about 2,300 reads per second.", (s) => [
  s.send("users", "day", "20 views each"),
  s.send("day", "server", "divide by 86,400"),
  s.note("server", "2,300 reads/s"),
])

const mentalRounding = figure({
  exact: { kind: "server", label: "Divide by 86,400", at: [0, 0] },
  actual: { kind: "db", label: "2,315 reads/s", at: [3, 0] },
  rough: { kind: "server", label: "Divide by 100,000", at: [0, 2] },
  estimate: { kind: "db", label: "2,000 reads/s", at: [3, 2] },
}, "Rounding 86,400 up to 100,000 drops 5 zeros and lands close to the real rate.", (s) => [
  s.send("exact", "actual", "200M / 86,400"),
  s.send("rough", "estimate", "200M / 100,000"),
  s.note("actual", "exact average"),
  s.note("estimate", "a bit low, fast math"),
])

const peakLoad = figure({
  avg: { kind: "client", label: "Typical hour", at: [0, 0] },
  normal: { kind: "server", label: "App server", at: [3, 0] },
  peak: { kind: "mobile", label: "5x evening peak", at: [0, 2] },
  busy: { kind: "server", label: "App server", at: [3, 2] },
}, "Sizing for the daily average leaves the server five times too small at peak.", (s) => [
  s.send("avg", "normal", "2,300/s"),
  s.send("peak", "busy", "12,000/s"),
  s.note("normal", "daily average"),
  s.note("busy", "design for this"),
])

const readWriteSplit = figure({
  server: { kind: "server", label: "App server", at: [0, 1] },
  cache: { kind: "cache", label: "Cache", at: [3, 0] },
  db: { kind: "db", label: "Database", at: [3, 2] },
}, "At 100 reads per write, a cache absorbs feed reads while the database handles about 23 writes per second.", (s) => [
  s.send("server", "cache", "reads"),
  s.send("cache", "server", "cached feed", "data"),
  s.send("server", "db", "writes", "data"),
  s.note("cache", "2,300 reads/s"),
  s.note("db", "23 writes/s"),
])

const twitterSpike = figure({
  phones: { kind: "mobile", label: "Phones", at: [0, 0] },
  browsers: { kind: "client", label: "Browsers", at: [0, 4] },
  internet: { kind: "internet", label: "Internet", at: [3, 2] },
  twitter: { kind: "server", label: "Twitter servers", at: [6, 2] },
}, "Twitter on 3 August 2013 during Castle in the Sky in Japan. Tweet traffic jumped 25 times above steady state without an outage.", (s) => [
  s.send("phones", "internet", "Tweets"),
  s.send("browsers", "internet", "Tweets"),
  s.send("internet", "twitter", "143,199/s"),
  s.note("internet", "5,700/s average"),
  s.note("twitter", "143,199/s peak"),
])

const loadShedding = figure({
  ok: { kind: "mobile", label: "Within limit", at: [0, 0] },
  extra: { kind: "client", label: "Past the limit", at: [0, 4] },
  server: { kind: "server", label: "App server", at: [3, 2] },
  cache: { kind: "cache", label: "Cache", at: [6, 2] },
}, "Load shedding rejects extra requests fast so the remaining traffic finishes on time.", (s) => [
  s.send("ok", "server", "GET /feed"),
  s.send("server", "cache", "get"),
  s.send("server", "extra", "503 busy", "error"),
  s.note("server", "shed excess load"),
  s.note("cache", "stays fast"),
])

const reviewPlan = figure({
  users: { kind: "mobile", label: "10M daily users", at: [0, 1] },
  server: { kind: "server", label: "App server", at: [3, 1] },
  cache: { kind: "cache", label: "Cache", at: [6, 0] },
  db: { kind: "db", label: "Database", at: [6, 2] },
}, "The photo app plan. A cache absorbs 12,000 peak reads per second while the database takes 23 writes per second.", (s) => [
  s.send("users", "server", "feed and uploads"),
  s.send("server", "cache", "reads"),
  s.send("cache", "server", "feed", "data"),
  s.send("server", "db", "writes", "data"),
  s.note("cache", "12,000/s peak"),
  s.note("db", "23 writes/s"),
])

const scene = defineScene({
  phone: { kind: "mobile", label: "Phone", at: [0, 0], hidden: true },
  browser: { kind: "client", label: "Browser", at: [0, 2], hidden: true },
  tablet: { kind: "mobile", label: "Tablet", at: [0, 4], hidden: true },
  server: { kind: "server", label: "App server", at: [3, 2] },
  cache: { kind: "cache", label: "Cache", at: [6, 1] },
  db: { kind: "db", label: "Database", at: [6, 3] },
}).steps((s) => ({
  users: s.step(
    "Millions of phones and browsers open the photo feed throughout the day.",
    s.show("phone", "browser", "tablet"),
    s.parallel(
      s.send("phone", "server", "GET /feed"),
      s.send("browser", "server", "GET /feed"),
      s.send("tablet", "server", "GET /feed"),
    ),
  ),
  average: s.step(
    "200 million feed views spread over 86,400 seconds average about 2,300 reads per second.",
    s.parallel(
      s.send("phone", "server", "GET /feed"),
      s.send("browser", "server", "GET /feed"),
      s.send("tablet", "server", "GET /feed"),
    ),
    s.note("server", "2,300 reads/s"),
  ),
  peak: s.step(
    "During the evening rush, a 5x peak lifts feed traffic to about 12,000 reads per second.",
    s.focus("server"),
    s.parallel(
      s.send("phone", "server", "GET /feed"),
      s.send("browser", "server", "GET /feed"),
      s.send("tablet", "server", "GET /feed"),
    ),
    s.note("server", "12,000 reads/s at peak"),
  ),
  read: s.step(
    "For most feed requests, the server reads from the cache in memory and replies without touching the database.",
    s.send("server", "cache", "get feed", "request"),
    s.send("cache", "server", "photos", "data"),
    s.note("cache", "served from memory"),
  ),
  miss: s.step(
    "When a feed is not in the cache, the server queries the database and stores the result for the next read.",
    s.send("server", "cache", "get feed", "request"),
    s.note("cache", "cache miss"),
    s.send("server", "db", "query", "request"),
    s.send("db", "server", "rows", "data"),
  ),
  write: s.step(
    "A user posts a new photo. Two million uploads a day average about 23 writes per second to the database.",
    s.send("phone", "server", "POST /photo", "request"),
    s.send("server", "db", "insert", "data"),
    s.note("db", "23 writes/s"),
  ),
  ratio: s.step(
    "Reads outnumber writes by about 100 to 1, so each cached item serves many reads before anything changes it.",
    s.send("server", "cache", "100 reads", "request"),
    s.send("server", "db", "1 write", "data"),
    s.note("cache", "100 reads : 1 write"),
  ),
  overload: s.step(
    "When traffic passes the planned peak, queues grow, timeouts fire and clients get error replies.",
    s.parallel(
      s.send("server", "phone", "503", "error"),
      s.send("server", "browser", "503", "error"),
      s.send("server", "tablet", "503", "error"),
    ),
    s.note("server", "overloaded"),
    s.down("server"),
  ),
}))

export default defineLesson({
  title: "Estimating traffic",
  summary: "Turn daily user counts into requests per second, plan for evening peaks and read-to-write splits, and see how Twitter survived a 25x spike.",
  track: "estimation",
  order: 2,
  tags: [
    "requests per second",
    "traffic estimation",
    "peak traffic",
    "read-to-write ratio",
    "caching",
    "load shedding",
    "overload",
    "Twitter",
  ],
  sources: [
    {
      use: "link",
      repo: "donnemartin/system-design-primer",
      title: "The System Design Primer: back-of-the-envelope calculations",
      url: "https://github.com/donnemartin/system-design-primer#back-of-the-envelope-calculations",
    },
    {
      use: "link",
      title: "Twitter Engineering: New Tweets per second record, and how! (archived)",
      url: "https://web.archive.org/web/20240411190703/https://blog.twitter.com/engineering/en_us/a/2013/new-tweets-per-second-record-and-how",
    },
    {
      use: "link",
      title: "Google SRE book: Handling overload",
      url: "https://sre.google/sre-book/handling-overload/",
    },
    {
      use: "link",
      title: "Jeff Dean: Designs, lessons and advice from building large distributed systems",
      url: "https://www.cs.cornell.edu/projects/ladis2009/talks/dean-keynote-ladis2009.pdf",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## A feed that slows down every evening

    Your photo app runs fast at noon, so why does the feed stall at 8 pm?
    You built it on one app server and one database, and for months it
    handled every request without trouble. Now 10 million daily users open
    the app, and every evening photos crawl onto the screen.

    A product manager gives you one headline number, 10 million daily users,
    yet a server works one second at a time. Until you turn daily users into
    requests per second, you cannot tell whether you need a cache, a bigger
    database, or more servers.

    This lesson walks the photo app from daily users to requests per
    second, then to its evening peak and its mix of reads and writes. Then
    you check the same math on Twitter's record second in 2013.

    ${eveningSlowdown}

    ## From daily users to requests per second

    How do you turn daily users into work per second? Count how many people
    use the app in a day, multiply by how many times each person triggers
    the request, and divide by the seconds in a day.

    One day has 24 hours, each hour has 60 minutes, and each minute has 60
    seconds. Multiply 24 by 60 by 60 and you get 86,400 seconds in a day.
    Think of 86,400 as the one-second slots that hold a full day of traffic.

    - Daily requests equal daily users times actions per user.
    - Average requests per second equal daily requests divided by 86,400.

    Try the photo app before you read on. It has 10 million daily users, and
    each views the feed about 20 times a day. About how many feed reads hit
    the server each second?

    10 million users times 20 views makes 200 million feed views a day.
    Divide 200 million by 86,400 seconds and you get 2,315, or about 2,300
    reads per second.
    ${cue("average", "Spread evenly across the day, the app server averages about 2,300 reads per second")}.
    Imagine 2,300 people walking through one stadium gate every second,
    nonstop from midnight to midnight. That single number tells you your
    one-server app is already busy.

    ${dailyToRps}

    > note: Say about 2,300 rather than 2,315. Daily user counts move by hundreds of thousands from day to day, so extra digits pretend to know more than the inputs allow.

    ## Rounding so it stays in your head

    Do you need a calculator to divide by 86,400? At a whiteboard, stopping
    to punch numbers into a phone breaks your flow. You want math you can
    finish in five seconds.

    Round 86,400 up to 100,000, which is 10 to the power 5. As lesson 2.1
    showed, counting zeros keeps big numbers in your head. Dividing by
    100,000 means dropping 5 zeros.

    Try the photo app with that shortcut. 200 million has 8 zeros. Drop 5
    zeros and 3 remain, which leaves 2,000 reads per second. Because 100,000
    is bigger than 86,400, the real answer is a bit higher, about 15% above
    your mental figure. Nudge 2,000 up a little and you land near 2,300.

    Try another one in your head. Suppose a chat app sends 50 million
    messages a day. Drop 5 zeros and you get 500 messages per second. Bump
    that up a bit and you land near 580, or about 600 per second. Just as
    lesson 2.1 showed, an estimate looks for the right power of 10, not the
    fourth digit.

    ${mentalRounding}

    ## Plan for the peak

    If the photo app averages 2,300 reads per second, why does the feed slow
    down every evening? Traffic is not flat. Almost nobody refreshes a feed
    at 3 am, while millions open the app after dinner.

    Think of a neighborhood restaurant. Across a day it might average 20
    diners an hour, sit empty at 3 pm, and have a line out the door at 7 pm.
    A kitchen sized for 20 diners an hour collapses every dinner rush.

    Web traffic follows that same shape. The busiest hour runs 2 to 10 times
    the daily average, driven by evenings, commutes, and live events. Always
    design for the peak, not the average.

    Suppose our photo app hits a 5x peak in the evening. Multiply 2,300 by 5
    and you get 11,500, or about 12,000 reads per second.
    ${cue("peak", "At a 5x evening peak, the app server faces about 12,000 reads per second")}.
    One server that feels snappy at noon stalls under 12,000 reads a second
    at 8 pm. Apps concentrated in one time zone see sharper peaks than
    global apps, though major events still spike traffic everywhere.

    ${peakLoad}

    ## Reads and writes

    Do all requests put the same load on your database? Viewing a feed reads
    existing data. Uploading a photo writes new data that the database must
    save safely. Splitting reads from writes tells you whether a cache helps.

    Try estimating the photo app's writes before you read on. Users upload
    about 2 million new photos a day. Drop 5 zeros and nudge the result up.
    What rate do you get?

    2 million divided by 100,000 is 20, and dividing by 86,400 gives about
    23 writes per second. Compare 2,300 reads per second against 23 writes
    per second, and reads outnumber writes about 100 to 1.

    That split drives the design.
    ${cue("read", "The server can answer most feed requests from a cache in memory")}
    instead of hitting the database.
    ${cue("miss", "When a feed misses the cache, the server queries the database once")}
    and saves a copy for future readers. Meanwhile,
    ${cue("write", "new photo uploads go to the database at about 23 writes per second")}.

    The read to write ratio decides whether a cache pays off.
    ${cue("ratio", "At 100 reads for every write, users read each cached item many times before anything changes it")}.
    Memory absorbs almost all feed traffic while the database stays quiet.
    Now flip the ratio. Near 1 read per 1 write, such as a system that logs
    sensor readings people rarely reread, cached items change before anyone
    reads them again. A cache then adds moving parts and stale data without
    saving database work.

    As lesson 2.1 showed, Facebook's users read about 10 times what they
    create, which is why its caches took so much load off its databases. At
    100 to 1, our photo app leans even harder toward reads.

    ${readWriteSplit}

    ## Twitter's record second

    What happens to your traffic math when millions of people post in the
    same second? On 16 August 2013, Twitter's engineering blog published
    "New Tweets per second record, and how!" to explain a spike from earlier
    that month.

    Castle in the Sky aired on TV in Japan on Saturday, 3 August 2013.
    During one moment, viewers posted 143,199 Tweets in a single second. Put
    that number next to a typical day. The post reports daily traffic above
    500 million Tweets, which averages about 5,700 every second.

    Check that rate with our own rough arithmetic, not Twitter's. Divide 500
    million by 86,400 and you get about 5,800 Tweets per second, close to
    their 5,700. That one-second spike ran about 25 times higher than
    Twitter's normal pace. A 25x spike goes far past the usual 2 to 10x
    daily peak. When a live event brings millions of users to the same
    second, ordinary evening multipliers fall short.

    Yet users saw no disruption during that 2013 spike. Three years earlier,
    waves of Tweets from the 2010 World Cup kept taking Twitter offline for
    brief stretches.

    What changed between 2010 and 2013? Twitter broke its single Ruby
    monolith into separate services and left Rails for the JVM. The post
    reports that each Rails host served only 200 to 300 requests per second.
    On the JVM, a single host handled about 10,000 to 20,000 requests per
    second.

    Run our own rough arithmetic one more time to see what that gain means.
    At 250 requests per second on each host, 143,199 requests in one second
    take about 570 hosts just for that second. At 15,000 per host, you fit
    the same traffic onto about 10 hosts. A peak only fits when each host
    handles enough work.

    ${twitterSpike}

    ## When traffic passes the plan

    What breaks when real traffic climbs past the peak you planned for?
    Suppose a viral photo pushes your app past 12,000 reads per second.
    Requests arrive faster than the server finishes them, so the server
    queues the extra work. Every queued request waits longer, and latency
    climbs. Soon requests time out, users tap refresh, and retries pile onto
    the queue.
    ${cue("overload", "The overloaded server fails and users see a slow feed followed by errors")}.

    A solid design handles surges in three ways.

    1. **Size for the peak.** Provision capacity for the busiest hour plus spare room. Lesson 2.4 covers sizing machines with headroom.
    2. **Let the cache absorb reads.** Keep hot feeds in memory so a read spike does not crush the database.
    3. **Shed excess load.** When traffic passes capacity, reject the extra requests right away with an error instead of letting every request slow down. Think of a venue door that stops admitting people at capacity so everyone inside stays safe.

    ${loadShedding}

    > tradeoff: Load shedding rejects some users right away with an error. Accepting every request lets queues grow until all users wait and time out. Serving most users fast beats failing every user slowly.

    ## In a design review

    Which traffic questions should you ask before drawing boxes on a
    whiteboard? Start with these five.

    1. How many daily users does the app have, and how many actions does each take per day?
    2. What is the peak multiplier, and what hours or events cause it?
    3. What is the read to write ratio?
    4. Does the hot data fit a cache, and do reads outnumber writes enough for caching to pay off?
    5. What happens when traffic passes the planned peak?

    For the photo app, the numbers settle the plan. 10 million daily users
    viewing the feed 20 times a day average about 2,300 reads per second,
    and hit about 12,000 reads per second at a 5x peak. Two million uploads
    a day average about 23 writes per second, a 100 to 1 ratio. Put a cache
    in front of the database to absorb peak reads, size servers for 12,000
    reads per second with headroom, and shed load past the limit.

    ${reviewPlan}
  `,
  quiz: [
    {
      kind: "choice",
      prompt: "An app has 1 million daily users, and each user makes about 50 requests a day. About how many requests per second does it average?",
      options: [
        { text: "About 600 requests per second", correct: true },
        { text: "About 60 requests per second", why: "1 million times 50 is 50 million requests a day. Dividing by 100,000 gives 500, and dividing by 86,400 gives about 580, or roughly 600." },
        { text: "About 6,000 requests per second", why: "50 million divided by 86,400 is about 580, not 6,000. You dropped one zero too few." },
      ],
      explain: "1 million times 50 is 50 million a day. Dividing by 100,000 gives 500, and nudging up for 86,400 lands near 600 per second.",
    },
    {
      kind: "choice",
      prompt: "A news app averages 1,500 reads per second across the day and sees a 6x peak during the morning commute. What read rate should you design for?",
      options: [
        { text: "About 9,000 reads per second", correct: true },
        { text: "About 1,500 reads per second", why: "Designing for the daily average leaves the system six times too small every morning." },
        { text: "About 250 reads per second", why: "You divided by 6 instead of multiplying. Peak traffic is higher than the average, not lower." },
      ],
      explain: "Multiply the 1,500 reads per second average by the 6x peak factor to get 9,000 reads per second.",
      replay: "peak",
    },
    {
      kind: "choice",
      prompt: "What does a 100 to 1 read to write ratio suggest for a web app?",
      options: [
        { text: "Add a cache in front of the database", correct: true },
        { text: "Skip caching because writes will clear it too often", why: "At 100 reads per write, users read each cached item many times before it changes, which suits a cache." },
        { text: "Remove the database and keep everything in memory", why: "You still need a database to store writes safely across restarts and crashes." },
      ],
      explain: "When reads outnumber writes 100 to 1, a cache serves most traffic from memory while the database handles the small stream of writes.",
      replay: "ratio",
    },
    {
      kind: "choice",
      prompt: "Your metrics show 2,000 requests per second averaged over 24 hours, and 10,000 per second during the evening rush. How should you size your servers?",
      options: [
        { text: "Size for at least 10,000 requests per second plus headroom", correct: true },
        { text: "Size for 2,000 requests per second to save money during quiet hours", why: "The app will queue requests and time out every evening when traffic hits 10,000 per second." },
        { text: "Size for 6,000 requests per second, halfway between average and peak", why: "Halfway still leaves you 4,000 requests per second short during the evening rush." },
      ],
      explain: "Always size capacity for the peak rather than the daily average, because users judge the app when it is busiest.",
    },
    {
      kind: "choice",
      prompt: "In 2013, Twitter averaged about 5,700 Tweets per second yet hit 143,199 in one second during a TV broadcast in Japan. What should you plan for if your app reacts to live events?",
      options: [
        { text: "Spikes far larger than a normal 2 to 10x daily peak, since live events can reach 25x or more", correct: true },
        { text: "A flat 2x peak factor, since global traffic always cancels out spikes", why: "A single broadcast in one country drove a 25x global spike in one second." },
        { text: "Only the daily average, because a one-second spike ends too fast to matter", why: "A 25x spike can fill queues and knock servers offline if the system cannot absorb or shed it." },
      ],
      explain: "Synchronized live events can push traffic well beyond a typical 2 to 10x daily peak, as Twitter's 25x spike showed.",
    },
    {
      kind: "choice",
      prompt: "A service ingests 4,000 sensor writes per second and serves 4,000 one-time reads per second, a 1 to 1 ratio. Should you add a read cache in front of the database?",
      options: [
        { text: "No, because items change before anyone rereads them, so a cache adds work without saving database load", correct: true },
        { text: "Yes, because every system with more than 1,000 requests per second needs a cache", why: "Traffic volume alone does not make a cache useful. Users need to read items many times before they change." },
        { text: "Yes, because a cache cuts the number of database writes in half", why: "A read cache serves reads from memory. Durable writes still have to reach the database." },
      ],
      explain: "A read cache pays off when reads heavily outnumber writes. Near a 1 to 1 ratio with few repeated reads, it adds complexity for little gain.",
    },
    {
      kind: "choice",
      prompt: "A sudden viral link pushes traffic far past your servers' capacity. Queues are growing and every user is timing out. What protects the most users?",
      options: [
        { text: "Shed excess load by rejecting extra requests fast with an error so the remaining requests finish on time", correct: true },
        { text: "Make the request queue much longer so the server rejects no requests", why: "Longer queues raise latency for everyone until requests time out anyway and users hit refresh." },
        { text: "Raise timeouts to 60 seconds so queued requests have time to finish", why: "Long timeouts trap server connections and keep users staring at a frozen screen." },
      ],
      explain: "Load shedding rejects traffic beyond capacity fast so the servers stay healthy and finish the requests they accept.",
      replay: "overload",
    },
    {
      kind: "order",
      prompt: "Put these steps in order when estimating traffic for a new app.",
      items: [
        "Multiply daily users by actions per user",
        "Divide by 86,400 seconds to find the average rate",
        "Multiply by the peak factor for the busiest hour",
        "Split reads from writes to decide if a cache helps",
      ],
      explain: "Start with daily volume, convert to requests per second, scale up to the peak, and check the read to write ratio.",
    },
  ],
})
