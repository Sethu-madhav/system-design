import { defineLesson, defineScene, figure, md } from "@/content/author"

const fourReads = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 1] },
  server: { kind: "server", label: "App server", at: [2, 1] },
  cache: { kind: "cache", label: "Cache", at: [4, 0] },
  db: { kind: "db", label: "Database", at: [4, 2] },
  far: { kind: "storage", label: "Far storage", at: [6, 1] },
}, "The page needs 4 reads. Memory, the cache and the database take about 1 ms between them. The file on another continent takes about 150 ms.", (s) => [
  s.send("phone", "server", "GET /page"),
  s.send("server", "cache", "get"),
  s.send("server", "db", "query"),
  s.send("server", "far", "get"),
  s.note("phone", "page in 151 ms"),
  s.note("far", "150 ms trip"),
])

const profiles = figure({
  users: { kind: "mobile", label: "10 million users", at: [0, 0] },
  db: { kind: "db", label: "Profiles", at: [2, 0] },
  memory: { kind: "cache", label: "One server's memory", at: [4, 0] },
}, "10 million profiles of about 1 KB each make about 10 GB, which fits in one server's memory.", (s) => [
  s.send("users", "db"),
  s.send("db", "memory", "copy", "data"),
  s.note("db", "about 10 GB"),
  s.note("memory", "fits"),
])

const fiveTimes = figure({
  app: { kind: "server", label: "App server", at: [0, 2] },
  memory: { kind: "cache", label: "Memory", at: [3, 0] },
  ssd: { kind: "db", label: "SSD", at: [3, 2] },
  near: { kind: "server", label: "Machine nearby", at: [3, 4] },
  disk: { kind: "storage", label: "Spinning disk", at: [6, 0] },
  far: { kind: "internet", label: "Other continent", at: [6, 4] },
}, "The 5 times to remember, from 100 ns to 150 ms.", (s) => [
  s.send("app", "memory"),
  s.send("app", "ssd"),
  s.send("app", "near"),
  s.send("app", "disk"),
  s.send("app", "far"),
  s.note("memory", "100 ns"),
  s.note("ssd", "100 µs"),
  s.note("near", "0.5 ms"),
  s.note("disk", "10 ms"),
  s.note("far", "150 ms"),
])

const oceanTrip = figure({
  west: { kind: "client", label: "California", at: [0, 0] },
  fiber: { kind: "internet", label: "Ocean fiber", at: [3, 0] },
  east: { kind: "server", label: "Netherlands", at: [6, 0] },
}, "California to the Netherlands and back is about 18,000 km. Light in fiber needs at least 90 ms for that. Real routes take about 150 ms.", (s) => [
  s.send("west", "fiber"),
  s.send("fiber", "east"),
  s.send("east", "fiber", "reply", "response"),
  s.note("fiber", "at least 90 ms"),
])

const loopOrBatch = figure({
  loop: { kind: "server", label: "Loop of 30 gets", at: [0, 0] },
  slow: { kind: "cache", label: "Cache", at: [3, 0] },
  batch: { kind: "server", label: "One batched get", at: [0, 2] },
  fast: { kind: "cache", label: "Cache", at: [3, 2] },
}, "Asking for 30 values one at a time costs 30 trips. Asking for all 30 in one request costs one.", (s) => [
  s.send("loop", "slow", "get 1"),
  s.send("slow", "loop", "value", "data"),
  s.send("batch", "fast", "get 30"),
  s.send("fast", "batch", "30 values", "data"),
  s.note("slow", "30 trips, 15 ms"),
  s.note("fast", "1 trip, 0.5 ms"),
])

const timeout = figure({
  server: { kind: "server", label: "App server", at: [0, 1] },
  cache: { kind: "cache", label: "Cache", at: [3, 0] },
  db: { kind: "db", label: "Database", at: [3, 2] },
}, "The cache usually answers in about 1 ms. After 10 ms with no answer, the app reads from the database instead.", (s) => [
  s.send("server", "cache", "get"),
  s.note("cache", "no answer after 10 ms"),
  s.send("server", "db", "query"),
  s.send("db", "server", "rows", "data"),
])

const facebook = figure({
  web: { kind: "server", label: "Web servers", at: [0, 1] },
  memcache: { kind: "cache", label: "Memcache servers", at: [3, 0] },
  replica: { kind: "db", label: "Database copy", at: [3, 2] },
  main: { kind: "db", label: "Main databases", at: [6, 1] },
}, "One Facebook region in 2013. Web servers fetch from memcache in batches of about 24 keys and read misses from the region's database copy. Writes go to the main databases in another region.", (s) => [
  s.send("web", "memcache", "24 keys"),
  s.send("memcache", "web", "values", "data"),
  s.send("web", "replica", "miss"),
  s.send("web", "main", "write"),
  s.send("main", "replica", "copy", "data"),
  s.note("memcache", "333 µs median"),
  s.note("main", "other region"),
])

const reviewPlan = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 1] },
  server: { kind: "server", label: "App server", at: [2, 1] },
  cache: { kind: "cache", label: "Cache", at: [4, 0] },
  db: { kind: "db", label: "Database", at: [4, 2] },
  far: { kind: "storage", label: "Far storage", at: [6, 1] },
}, "The plan for the small app. The cache keeps a copy of the far file, and the page reads everything from it in one batch. The page takes about 2 ms.", (s) => [
  s.send("far", "cache", "copy", "data"),
  s.send("phone", "server", "GET /page"),
  s.send("server", "cache", "one batch"),
  s.send("server", "db", "query"),
  s.note("phone", "page in about 2 ms"),
])

const scene = defineScene({
  phone: { kind: "mobile", label: "Phone", at: [0, 1] },
  server: { kind: "server", label: "App server", at: [2, 1] },
  cache: { kind: "cache", label: "Cache", at: [4, 0] },
  db: { kind: "db", label: "Database", at: [4, 2] },
  far: { kind: "storage", label: "Far storage", at: [6, 1] },
}).steps((s) => ({
  request: s.step(
    "A phone asks the app server for a page. The server needs data from 4 places before it can answer.",
    s.send("phone", "server", "GET /page"),
    s.note("server", "needs 4 reads"),
  ),
  local: s.step(
    "First the server reads from its own memory. That takes about 100 ns.",
    s.focus("server"),
    s.note("server", "100 ns"),
  ),
  cache: s.step(
    "Next it asks the cache server. The cache reads its memory in 100 ns, but the trip across the data center takes about 0.5 ms.",
    s.send("server", "cache", "get", "request"),
    s.send("cache", "server", "value", "data"),
    s.note("cache", "0.5 ms trip"),
  ),
  ssd: s.step(
    "Then it queries the database. The SSD read adds about 0.1 ms to the same 0.5 ms trip.",
    s.send("server", "db", "query", "request"),
    s.send("db", "server", "rows", "data"),
    s.note("db", "0.6 ms"),
  ),
  far: s.step(
    "Last it fetches a file kept on another continent. The round trip alone takes about 150 ms.",
    s.send("server", "far", "get", "request"),
    s.send("far", "server", "file", "data"),
    s.note("far", "150 ms trip"),
  ),
  reply: s.step(
    "The page goes back after about 151 ms. The far read is almost all of it.",
    s.send("server", "phone", "200", "response"),
    s.note("server", "about 151 ms"),
  ),
  serial: s.step(
    "Now the page needs 30 values from the cache, and the code asks for them one at a time. 30 trips of 0.5 ms add up to 15 ms.",
    s.send("server", "cache", "get 1", "request"),
    s.send("cache", "server", "value", "data"),
    s.send("server", "cache", "get 2", "request"),
    s.send("cache", "server", "value", "data"),
    s.note("cache", "30 trips, 15 ms"),
  ),
  batch: s.step(
    "Asking for all 30 values in one request needs one trip, about 0.5 ms.",
    s.send("server", "cache", "get 30", "request"),
    s.send("cache", "server", "30 values", "data"),
    s.note("cache", "1 trip, 0.5 ms"),
  ),
  near: s.step(
    "A copy of the far file goes into the cache. The next read takes a 0.5 ms trip instead of 150 ms.",
    s.send("far", "cache", "copy", "data"),
    s.send("server", "cache", "get file", "request"),
    s.send("cache", "server", "file", "data"),
    s.note("cache", "0.5 ms, not 150 ms"),
  ),
}))

export default defineLesson({
  title: "Numbers worth knowing",
  summary: "The sizes and latencies a designer uses every day, the 3 rules that follow from them, and how Facebook cut the round trips on one page.",
  track: "estimation",
  order: 1,
  tags: [
    "latency numbers",
    "powers of two",
    "storage units",
    "memory",
    "SSD",
    "disk seek",
    "round trip",
    "speed of light",
    "batching",
    "memcache",
  ],
  sources: [
    {
      use: "link",
      repo: "donnemartin/system-design-primer",
      title: "The System Design Primer: latency numbers every programmer should know",
      url: "https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know",
    },
    {
      use: "link",
      title: "Jeff Dean: Designs, lessons and advice from building large distributed systems",
      url: "https://www.cs.cornell.edu/projects/ladis2009/talks/dean-keynote-ladis2009.pdf",
    },
    {
      use: "link",
      title: "Jonas Bonér: Latency numbers every programmer should know",
      url: "https://gist.github.com/jboner/2841832",
    },
    {
      use: "link",
      title: "Colin Scott: Latency numbers by year",
      url: "https://colin-scott.github.io/personal_website/research/interactive_latency.html",
    },
    {
      use: "link",
      title: "Rajesh Nishtala and others: Scaling memcache at Facebook",
      url: "https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## A page that takes 151 ms

    Start with a small app. ${cue("request", "A phone asks its app server for a page")},
    and the server needs data from 4 places before it can answer. One is
    the server's own memory. One is a cache server, one is a database on an
    SSD, and one is a file stored on another continent. The page takes about
    151 ms. Which of the 4 reads should you speed up?

    You can answer that before you run anything, if you know roughly how
    long each kind of read takes. This chapter turns a product description
    into numbers that pick a design, and this lesson gives the numbers it
    uses. It ends with Facebook's cache, where one
    page made hundreds of reads.

    ${fourReads}

    ## Sizes

    Before you ask how fast a read is, ask how big the data is. Size decides
    where data can live. Data that fits in a server's memory is fast to
    read. Data that does not fit sits on a drive, at least 1,000 times
    slower.

    The units go up in steps of about 1,000. Computers count in powers of 2,
    so a kilobyte is really 1,024 bytes, but an estimate does not care about
    the extra 24. Treat each step as 1,000 and you will never be far off.

    - 1 KB, a kilobyte, is about a thousand bytes. A short post, or one user's row in a database, fits in 1 KB.
    - 1 MB, a megabyte, is about a million bytes. A minute of compressed music is about 1 MB, and a photo from a phone camera is a few MB.
    - 1 GB, a gigabyte, is about a billion bytes. A server's memory holds tens or hundreds of GB.
    - 1 TB, a terabyte, is about a trillion bytes. One SSD holds a few TB.
    - 1 PB, a petabyte, is about a thousand TB. You only meet petabytes in large fleets of machines.

    The easy way to multiply these is to count zeros. A kilobyte has 3, a
    megabyte 6, a gigabyte 9 and a terabyte 12. Try one before you read on.
    An app has 10 million users, and each has about 1 KB of profile data.
    Does it all fit in one server's memory?

    10 million has 7 zeros, and 1 KB adds 3 more, so the total has 10
    zeros. That is 10 GB. A server holds tens of GB in memory, so every
    profile fits on one machine. It sounds like a job for a cluster, but
    the number says one server is enough.

    ${profiles}

    > note: A character of English text takes 1 byte. A number usually takes 4 or 8 bytes. A user id that fits in 8 bytes can count far past every person alive.

    ## How long things take

    Times need 3 small units. A millisecond, ms, is a thousandth of a
    second. A microsecond, µs, is a thousandth of a millisecond, and a
    nanosecond, ns, is a thousandth of a microsecond. These 5 times cover most designs.

    - Reading memory takes about 100 ns.
    - A random read from an SSD takes about 100 µs.
    - A round trip between two machines in one data center takes about 0.5 ms.
    - A seek on a spinning disk takes about 10 ms.
    - A round trip between continents takes about 150 ms.

    Numbers this small are hard to feel, so stretch them. Slow everything
    down until a memory read takes 1 second. An SSD read then takes about
    17 minutes, and a trip to a machine in the same data center takes
    nearly an hour and a half. A disk seek takes more than a day. A round
    trip to another continent takes about 17 days.

    Your hardware will differ from these, and that is fine. An estimate
    needs the right power of 10, not the right digit.

    Now walk the small app's page through them.
    ${cue("local", "The server reads its own memory in about 100 ns")}.
    ${cue("cache", "The cache also reads memory, but the trip to it takes about 0.5 ms")}.
    ${cue("ssd", "The database adds an SSD read of about 0.1 ms to the same trip")}.
    ${cue("far", "The file on another continent takes about 150 ms")}, and
    ${cue("reply", "the page goes back after about 151 ms")}. The far read is
    almost all of it. A faster SSD would save a tenth of a millisecond out
    of 151, which no user would notice. Moving the far file closer would
    save almost the whole wait.

    ${fiveTimes}

    > note: These numbers follow a table that Jeff Dean at Google showed in a 2009 talk, which built on an older list by Peter Norvig. New hardware has made memory and SSDs faster since then. Round trips between continents have barely changed. The further reading has a page that shows how each number moved over the years.

    ## Three rules

    The 5 times run from 100 ns to 150 ms, a gap of more than a million to
    one. 3 rules follow from them.

    1. Memory is about 1,000 times faster than an SSD. 100 ns against 100 µs is a factor of 1,000. Data that a server reads on every request belongs in memory.
    2. Network round trips usually decide a request's latency. A trip inside a data center costs 0.5 ms, about 5,000 memory reads. Count the trips first.
    3. Distance costs time that no hardware can remove. Light in fiber covers about 200,000 km a second. California to the Netherlands and back is about 18,000 km, so the trip takes at least about 90 ms. Real routes are longer and pass through many routers, so it takes about 150 ms.

    ${oceanTrip}

    ## Counting round trips

    Lesson 1.2 showed that slow calls add up when a page makes many of them.
    Rule 2 makes the number of trips matter more than the speed of each one.
    Say a page needs 30 values from the cache, and the code asks for them in
    a loop. ${cue("serial", "30 trips of 0.5 ms add up to 15 ms")}, before any
    other work. ${cue("batch", "Asking for all 30 in one request needs one trip")}.

    There are 3 fixes, and they work with each other.

    - **Batch.** Fetch many values in one request. Most caches and databases take a list of keys.
    - **Run in parallel.** Send requests that do not depend on each other at the same time. The page then waits for the slowest one, not the sum.
    - **Move the data closer.** ${cue("near", "Keep a copy of far data in a nearby cache")}, so the next read takes a 0.5 ms trip instead of 150 ms. Rule 3 says no hardware can shorten the far trip, so the only fix is not to make it.

    At Google, Jeff Dean worked an example like this in his 2009 talk. A
    results page shows 30 thumbnails read from spinning disks. Reading them
    one after another costs 30 seeks of 10 ms, plus reading the data, which
    comes to about 560 ms. Reading all 30 at once costs one seek plus one
    read, about 18 ms. He noted that this ignores how much disks vary, so
    the real time is more like 30 to 60 ms. That is still 10 to 20 times
    faster.

    ${loopOrBatch}

    > pitfall: The common version of this bug is a query inside a loop. The code loads a list of 50 posts, then runs one more query for each post's author. That is 51 trips where 2 would do. It looks fine with 3 test posts and slows down with real data.

    ## When a fast read turns slow

    The numbers above are typical times. A read can also take much longer.
    A cache can miss, and the read then goes to the database. A database can
    miss its own memory and read from disk. A packet can be lost, and the
    network sends it again after a delay. The user sees a page that is
    usually fast and sometimes slow.

    The same numbers tell you what to do about it. A cache inside the data
    center should answer in about 1 ms. If it has not answered in 10 ms,
    something is wrong, so the app can stop waiting and read from the
    database instead. Set each timeout from the expected time, not from a
    default such as 30 seconds. A page that waits 30 seconds for a cache has
    failed, even if the answer arrives.

    ${timeout}

    > tradeoff: A short timeout gives up on some reads that would have answered. A long one makes users wait for reads that will never answer. Pick a timeout a few times longer than the read's normal slow case, and measure how often it fires.

    ## Facebook's cache

    In 2013, Rajesh Nishtala and 12 other Facebook engineers published
    "Scaling memcache at Facebook". Memcached keeps data in memory and
    answers lookups by key. Facebook ran hundreds of memcached servers in
    each of its clusters. Together they answered more than a billion
    requests a second and held trillions of items.

    Facebook used a cache because of what its users did. The paper says
    users read an order of magnitude more content than they create, about
    10 times as much. So most requests are reads, and memory serves a
    repeated read far faster than a database.

    The paper then shows what one page costs. Loading one popular page
    fetched 521 different items from the cache on average. At the 95th
    percentile it fetched 1,740. Over 7 days, a single cache request took
    333 µs at the p50 and about 1.1 ms at the p95. That matches the 0.5 ms
    trip from the list above.

    Here is our own arithmetic, not the paper's. 521 requests one after
    another, at 333 µs each, would take about 170 ms of waiting on the
    network alone. So Facebook worked on the number of trips. Its web
    servers map which items depend on which, and fetch every item that is
    ready at the same time. Requests went out in batches of 24 keys on
    average. In 24-key batches, 521 items need about 22 trips. Run one after
    another, those take about 7 ms.

    Facebook made each trip cheaper too. For reads it switched to UDP, a
    network protocol with less setup than TCP. The paper says this could cut
    the latency of serving requests by about 20%. For rule 3, it ran data
    centers in several regions so that web servers sit closer to users.
    Each region has its own caches and a copy of the database, so web
    servers read from caches and copies in their own region. Writes still go
    to one region that holds the main databases.

    ${facebook}

    ## In a design review

    Ask these questions about any design.

    1. How many round trips does one request make, and which of them run one after another?
    2. Does any request cross a continent? Can that data live closer to the user?
    3. What does the busiest request read from disk, and could it come from memory?
    4. How big is each kind of data, and does the part read most fit in memory?
    5. What is each call's timeout, and how does it compare with the call's normal time?

    For the small app at the top, the answer could be this. The page spends
    150 ms of its 151 ms on one read from another continent. Caching that
    file near the servers cuts the page to about 2 ms. Batching the cache
    reads keeps it there as the page grows.

    ${reviewPlan}
  `,
  quiz: [
    {
      kind: "choice",
      prompt: "A page runs 40 database queries one after another, and each takes about 1 ms. The database is barely busy. What helps most?",
      options: [
        { text: "Fetch the same data in 1 or 2 batched queries", correct: true },
        { text: "Move the database to a faster SSD", why: "Most of each query's 1 ms is the round trip, not the SSD read. A faster SSD saves a little on each of 40 trips." },
        { text: "Add more app servers", why: "Each page still makes 40 trips one after another, so each page is as slow as before." },
      ],
      explain: "When a page makes many trips one after another, cut the number of trips. Batching does that.",
      replay: "batch",
    },
    {
      kind: "choice",
      prompt: "About how much faster is a memory read than a random SSD read?",
      options: [
        { text: "About 1,000 times", correct: true },
        { text: "About 10 times", why: "A memory read takes about 100 ns and an SSD read about 100 µs. A µs is 1,000 ns, so the gap is about 1,000." },
        { text: "About a million times", why: "That is closer to the gap between a memory read and a 150 ms trip between continents." },
      ],
      explain: "100 ns against 100 µs is a factor of 1,000. That gap is why hot data belongs in memory.",
    },
    {
      kind: "choice",
      prompt: "Users in Europe load a page from servers in California. The page makes 3 calls to those servers, one after another. What is the least time they wait?",
      options: [
        { text: "About 450 ms, 3 round trips of about 150 ms", correct: true },
        { text: "About 150 ms, because the 3 calls go to the same servers", why: "Each call waits for the one before it, so each one pays its own round trip." },
        { text: "About 1.5 ms, 3 trips of 0.5 ms", why: "0.5 ms is a trip inside one data center. Between continents a trip takes about 150 ms." },
      ],
      explain: "Calls that run one after another each pay the full round trip. Across continents that is about 150 ms each.",
    },
    {
      kind: "choice",
      prompt: "Users in Europe wait about 150 ms for every round trip to servers in California. Which change removes most of that wait?",
      options: [
        { text: "Serve them from servers and data in Europe", correct: true },
        { text: "Buy faster servers in California", why: "The wait is the distance, not the server. A faster server still waits for light to cross the ocean and back." },
        { text: "Upgrade the servers' network cards", why: "A faster card sends the bytes sooner, but the trip still covers the same distance." },
      ],
      explain: "No hardware shortens the distance. The fix is to make the trip shorter by putting the servers and data near the users.",
      replay: "near",
    },
    {
      kind: "choice",
      prompt: "An app has 10 million users with about 1 KB of profile data each. Profiles are read on every request. Where should they live?",
      options: [
        { text: "In the memory of one cache server, since they come to about 10 GB", correct: true },
        { text: "Spread across many cache servers, since they are too big for one", why: "10 million times 1 KB is about 10 GB. A server's memory holds tens or hundreds of GB, so one server is enough." },
        { text: "Only on the database's SSD, since memory holds only a few MB", why: "A server's memory holds tens or hundreds of GB. Reading from memory is also about 1,000 times faster than an SSD." },
      ],
      explain: "10 million times 1,000 bytes is 10 to the power 10 bytes, which is 10 GB. It fits in one server's memory.",
    },
    {
      kind: "choice",
      prompt: "One popular Facebook page fetched 521 items from the cache on average. Why did Facebook fetch them in batches?",
      options: [
        { text: "Each trip to the cache costs far more than the read in memory, so fewer trips make a faster page", correct: true },
        { text: "Each cache server could hold only 24 keys", why: "The cache held trillions of items. 24 was the average number of keys in one request." },
        { text: "Batching made each memory read faster", why: "A memory read takes about 100 ns either way. Batching saves round trips, which cost hundreds of µs each." },
      ],
      explain: "A cache request took 333 µs at the median, more than 3,000 times a 100 ns memory read. Fewer trips cut the page time.",
    },
    {
      kind: "choice",
      prompt: "A cache in the same data center normally answers in under 1 ms. What timeout should the app set on cache calls?",
      options: [
        { text: "A few to 10 ms, then read from the database instead", correct: true },
        { text: "30 seconds, so slow answers still count", why: "A user who waits 30 seconds for one cache read has already given up. The page has failed either way." },
        { text: "No timeout, because the cache is fast", why: "A lost packet or a stuck server would then hang the request forever." },
      ],
      explain: "Set a timeout from the call's normal time. A cache that has not answered in 10 ms is not going to answer in time.",
    },
    {
      kind: "order",
      prompt: "Put these in order from fastest to slowest.",
      items: [
        "Read from memory",
        "Random read from an SSD",
        "Round trip inside one data center",
        "Seek on a spinning disk",
        "Round trip between continents",
      ],
      explain: "Roughly 100 ns, 100 µs, 0.5 ms, 10 ms and 150 ms. Each step is about 5 to 1,000 times the last.",
    },
  ],
})
