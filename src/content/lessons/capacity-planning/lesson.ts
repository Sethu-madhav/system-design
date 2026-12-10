import { defineLesson, defineScene, figure, md } from "@/content/author"

const eveningCascade = figure({
  users: { kind: "mobile", label: "Evening users", at: [0, 1] },
  lb: { kind: "lb", label: "Load balancer", at: [2, 1] },
  dead: { kind: "server", label: "Server 1", at: [5, 0] },
  busy: { kind: "server", label: "Other servers", at: [5, 2] },
}, "When a fleet with no spare room loses one server at peak, extra traffic pushes the survivors past their limit.", (s) => [
  s.down("dead"),
  s.send("users", "lb", "12,000/s"),
  s.send("lb", "busy", "extra load", "error"),
  s.note("dead", "crashed"),
  s.note("busy", "past 100% limit"),
])

const bareMinimum = figure({
  peak: { kind: "mobile", label: "12,000 req/s", at: [0, 0] },
  one: { kind: "server", label: "1,000 req/s each", at: [3, 0] },
  fleet: { kind: "service", label: "12 servers", at: [6, 0] },
}, "Dividing a 12,000 requests per second peak by 1,000 per server gives 12 servers running at 100% busy.", (s) => [
  s.send("peak", "one", "divide"),
  s.send("one", "fleet", "12,000 / 1,000"),
  s.note("one", "load test limit"),
  s.note("fleet", "no spare room"),
])

const headroomMath = figure({
  bare: { kind: "server", label: "100% target", at: [0, 0] },
  twelve: { kind: "service", label: "12 servers", at: [3, 0] },
  safe: { kind: "server", label: "60% target", at: [0, 2] },
  twenty: { kind: "service", label: "20 servers", at: [3, 2] },
}, "Targeting 60% utilization raises the photo app from 12 bare-minimum servers to 20 servers with room for spikes.", (s) => [
  s.send("bare", "twelve", "1,000 req/s each"),
  s.send("safe", "twenty", "600 req/s each"),
  s.note("twelve", "zero margin"),
  s.note("twenty", "40% headroom"),
])

const fleetSizeImpact = figure({
  "small-lb": { kind: "lb", label: "4-server pool", at: [0, 0] },
  "small-left": { kind: "server", label: "3 survivors", at: [3, 0] },
  "large-lb": { kind: "lb", label: "20-server pool", at: [0, 2] },
  "large-left": { kind: "server", label: "19 survivors", at: [3, 2] },
}, "Losing one machine removes 25% of a 4-server pool and only 5% of a 20-server pool.", (s) => [
  s.send("small-lb", "small-left", "lose 1, down 25%", "error"),
  s.send("large-lb", "large-left", "lose 1, down 5%", "data"),
  s.note("small-left", "60% to 80% busy"),
  s.note("large-left", "60% to 63% busy"),
])

const cacheSizing = figure({
  servers: { kind: "server", label: "App servers", at: [0, 1] },
  cache: { kind: "cache", label: "150 GB cache", at: [3, 0] },
  db: { kind: "db", label: "730 GB database", at: [3, 2] },
}, "Caching the hot 20% of metadata, roughly 150 GB, catches about 9,600 peak reads per second and leaves roughly 2,400 for the database.", (s) => [
  s.send("servers", "cache", "80% hits", "data"),
  s.send("servers", "db", "20% misses"),
  s.note("cache", "9,600 reads/s"),
  s.note("db", "2,400 reads/s"),
])

const sreRegions = figure({
  glb: { kind: "lb", label: "Global balancer", at: [0, 2] },
  usa: { kind: "service", label: "USA, 17 tasks", at: [3, 0] },
  eu: { kind: "service", label: "Europe, 16 tasks", at: [3, 4] },
  asia: { kind: "service", label: "Asia, 6 tasks", at: [6, 1] },
  sa: { kind: "service", label: "South America, 4", at: [6, 3] },
}, "Google's worked Shakespeare service places N+2 task pools in the USA, Europe, and Asia, while South America uses N+1 to save 20% of its hardware.", (s) => [
  s.send("glb", "usa", "1,430/s"),
  s.send("glb", "eu", "1,400/s"),
  s.send("glb", "asia", "350/s"),
  s.send("glb", "sa", "290/s"),
  s.note("usa", "N+2, 2 to 3 clusters"),
  s.note("eu", "N+2, 2 to 3 clusters"),
  s.note("asia", "N+2"),
  s.note("sa", "N+1, saves 20%"),
])

const cascadeFailure = figure({
  users: { kind: "mobile", label: "Users", at: [0, 2] },
  lb: { kind: "lb", label: "Load balancer", at: [2, 2] },
  s1: { kind: "server", label: "Server 1", at: [5, 0] },
  s2: { kind: "server", label: "Server 2", at: [5, 2] },
  s3: { kind: "server", label: "Server 3", at: [5, 4] },
}, "Once the first server fails with no headroom, redirected traffic knocks over the remaining servers one by one.", (s) => [
  s.down("s1"),
  s.down("s2"),
  s.send("users", "lb", "peak load"),
  s.send("lb", "s3", "all traffic", "error"),
  s.note("s1", "failed first"),
  s.note("s2", "overloaded next"),
  s.note("s3", "tipping over"),
])

const reviewPlan = figure({
  users: { kind: "mobile", label: "12,000 req/s", at: [0, 2] },
  lb: { kind: "lb", label: "Load balancer", at: [2, 2] },
  pool: { kind: "service", label: "20 servers, 60% busy", at: [4, 2] },
  cache: { kind: "cache", label: "150 GB cache", at: [6, 0] },
  db: { kind: "db", label: "Database", at: [6, 4] },
}, "The photo app runs 20 app servers at 60% busy behind a load balancer, and a 150 GB cache keeps most reads off the database.", (s) => [
  s.send("users", "lb", "peak traffic"),
  s.send("lb", "pool", "600/s each"),
  s.send("pool", "cache", "80% hits", "data"),
  s.send("pool", "db", "20% misses"),
  s.note("cache", "9,600 reads/s"),
  s.note("db", "2,400 reads/s"),
])

const scene = defineScene({
  users: { kind: "client", label: "Users", at: [0, 2] },
  lb: { kind: "lb", label: "Load balancer", at: [2, 2] },
  "server-a": { kind: "server", label: "Server A", at: [5, 0] },
  "server-b": { kind: "server", label: "Server B", at: [5, 2] },
  "server-c": { kind: "server", label: "Server C", at: [5, 4] },
  "server-d": { kind: "server", label: "Server D", at: [7, 1] },
  "server-e": { kind: "server", label: "Server E", at: [7, 3], hidden: true },
}).steps((s) => ({
  traffic: s.step(
    "Evening feed requests arrive from users at the load balancer.",
    s.send("users", "lb", "GET /feed", "request"),
  ),
  spread: s.step(
    "The load balancer spreads the incoming traffic evenly across four active servers.",
    s.parallel(
      s.send("lb", "server-a", "25%"),
      s.send("lb", "server-b", "25%"),
      s.send("lb", "server-c", "25%"),
      s.send("lb", "server-d", "25%"),
    ),
  ),
  busy: s.step(
    "With headroom built into the plan, each of the four servers runs around 60% busy at peak.",
    s.note("server-a", "60% busy"),
    s.note("server-b", "60% busy"),
    s.note("server-c", "60% busy"),
    s.note("server-d", "60% busy"),
  ),
  fail: s.step(
    "Server B crashes during the evening rush, and the balancer takes it out of the pool.",
    s.down("server-b"),
    s.note("lb", "B offline"),
  ),
  shift: s.step(
    "The balancer routes all incoming traffic to the three healthy servers still in the pool.",
    s.parallel(
      s.send("lb", "server-a", "33%"),
      s.send("lb", "server-c", "33%"),
      s.send("lb", "server-d", "33%"),
    ),
  ),
  strain: s.step(
    "Absorbing Server B's share pushes the three remaining servers from 60% up to 80% busy.",
    s.note("server-a", "80% busy"),
    s.note("server-c", "80% busy"),
    s.note("server-d", "80% busy"),
  ),
  add: s.step(
    "Server E boots, passes its health checks, and joins the pool as a replacement.",
    s.show("server-e"),
    s.focus("server-e"),
    s.note("server-e", "ready"),
  ),
  steady: s.step(
    "The balancer spreads requests across four healthy servers again, and each drops back to 60% busy.",
    s.parallel(
      s.send("lb", "server-a", "25%"),
      s.send("lb", "server-c", "25%"),
      s.send("lb", "server-d", "25%"),
      s.send("lb", "server-e", "25%"),
    ),
    s.note("server-a", "60% busy"),
    s.note("server-c", "60% busy"),
    s.note("server-d", "60% busy"),
    s.note("server-e", "60% busy"),
  ),
}))

export default defineLesson({
  title: "How many machines",
  summary: "Turn peak traffic into a server count with headroom, compare N+1 and N+2 fleets, size a cache with the 80/20 rule, and inspect Google's SRE plan.",
  track: "estimation",
  order: 4,
  tags: [
    "capacity planning",
    "headroom",
    "utilization",
    "N+1",
    "N+2",
    "cascading failure",
    "80/20 rule",
    "cache sizing",
  ],
  sources: [
    {
      use: "link",
      title: "Google SRE book: The production environment at Google, from the viewpoint of an SRE",
      url: "https://sre.google/sre-book/production-environment/",
    },
    {
      use: "link",
      title: "Google SRE book: Addressing cascading failures",
      url: "https://sre.google/sre-book/addressing-cascading-failures/",
    },
    {
      use: "link",
      title: "Google SRE book: Load balancing in the datacenter",
      url: "https://sre.google/sre-book/load-balancing-datacenter/",
    },
    {
      use: "link",
      repo: "donnemartin/system-design-primer",
      title: "The System Design Primer: back-of-the-envelope calculations",
      url: "https://github.com/donnemartin/system-design-primer#back-of-the-envelope-calculations",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## One lost server takes the whole feed down

    Your photo app now runs on a pool of app servers behind a load balancer,
    with just enough machines for the evening rush. At 8 pm every server
    answers fast near its limit. Then one server crashes. You expect the
    rest to carry on, yet within seconds every remaining server tips over
    and the whole feed goes down.

    Why did losing one machine knock out the entire app? Knowing your peak
    rate from lesson 2.2 is only half the math. Until you leave spare room
    on every server and plan for machines leaving the pool, one routine
    crash can push the survivors past their limit.

    This lesson turns the photo app's peak traffic into a server count with
    headroom, compares N+1 and N+2 pools, sizes a cache with the 80/20 rule,
    and checks a worked plan from Google's SRE book.

    ${eveningCascade}

    ## From peak traffic to a first server count

    Before buying hardware, measure what one real machine handles with a
    load test. You send rising traffic to one server until response times
    climb past your goal. Suppose a load test on our photo app shows one
    server handles roughly 1,000 requests per second before it slows down.
    Keep that number rough, because real traffic mixes light and heavy
    requests.

    As lesson 2.2 showed, the photo app hits an evening peak of roughly
    12,000 feed requests per second. Guess before reading on. At roughly
    1,000 requests per second per machine, what is the smallest number of
    servers that can carry the peak?

    Divide 12,000 by 1,000 and you get 12 servers.

    - Minimum servers equal peak requests per second divided by one server's limit.

    As the load balancer lesson showed, a load balancer
    ${cue("spread", "spreads incoming requests evenly across the pool")}. On
    paper, 12 servers match the 12,000 peak. In practice, every server runs
    at 100% during the evening rush, with zero margin for a traffic bump, a
    deploy, or one crashed machine.

    ${bareMinimum}

    ## Leaving headroom on every machine

    Think of driving a car on a highway. You cruise well below the car's top
    speed so you can pass a truck or climb a hill without redlining the
    engine. Servers need that same spare room, called headroom.

    A common habit is to size a fleet so machines run at 50% to 70% of
    their tested limit during peak.
    ${cue("busy", "Each server stays around 60% busy at peak")}, which
    leaves 40% free for sudden spikes or a lost neighbor.

    Guess the server count for our photo app before reading on. Each server
    handles roughly 1,000 requests per second at its limit, and you aim for
    60% utilization. How many requests per second does each server take, and
    how many servers cover 12,000 peak requests per second?

    Sixty percent of 1,000 is roughly 600 requests per second per server.
    Divide 12,000 by 600 and you get roughly 20 servers. Those 8 extra
    machines above 12 keep latency flat when evening traffic runs hotter
    than usual or one server drops out.

    ${headroomMath}

    > note: Keep 1,000 per server and 20 servers rough. Heavier queries or extra work per request lower what one server handles, so rerun your load test after big changes.

    ## Planning for N+1, N+2, and fleet size

    Lesson 1.4 covered redundancy and why single points of failure break an
    app. Capacity planning turns that idea into a clear rule for missing
    machines. If N servers carry your peak safely, teams usually pick N+1 or
    N+2.

    - **N+1.** One extra server lets the fleet carry the full peak with one machine gone.
    - **N+2.** Two extra servers let the fleet survive one planned outage, like a deploy or update, plus one unplanned failure at the same time.

    Fleet size changes how much capacity each lost machine removes. Guess
    before reading on. Two services both run at 60% busy at peak, one on 4
    servers and one on 20 servers. Each loses a single machine. How busy do
    the survivors get in each pool?

    Look at the 4-server pool in the diagram above.
    ${cue("fail", "One server crashes during the evening rush")}.
    ${cue("shift", "The load balancer shifts its traffic to the remaining three")}.
    Losing 1 of 4 removes 25% of capacity, so
    ${cue("strain", "the three survivors jump from 60% up to 80% busy")}.

    Now check our 20-server photo app. Losing 1 of 20 removes only 5% of
    capacity and raises the other 19 servers from 60% to roughly 63% busy.
    Losing one cashier at a four-lane corner store backs up every lane,
    while losing one cashier at a twenty-lane supermarket barely slows the
    line. In a small pool, every single machine carries a large share of
    your capacity.

    ${fleetSizeImpact}

    ## Sizing a cache with the 80/20 rule

    As lesson 2.2 showed, our photo app puts a cache in front of the
    database so feed reads come from memory. RAM costs much more per
    gigabyte than disk, so you rarely cache every row you store.

    A common starting point is the 80/20 rule. In many consumer apps,
    roughly 20% of the items attract roughly 80% of the reads. A bookstore
    works the same way, where one front table of bestsellers serves most
    shoppers while older titles wait on back shelves.

    Try our photo app before reading on. As lesson 2.3 showed, a year of
    photo metadata rows totals roughly 730 GB before copies. Under the 80/20
    rule, roughly how much cache memory holds the hot 20%, and how many of
    our 12,000 peak reads per second still reach the database?

    Twenty percent of 730 GB is roughly 150 GB, which fits in the memory of
    a few cache servers alongside headroom and replicas. On the read side,
    roughly 80% of 12,000 peak reads hit the cache, about 9,600 per second,
    so roughly 2,400 reads per second reach the database. Keep both numbers
    rough, because real read patterns shift as habits change.

    ${cacheSizing}

    ## Google's N+2 Shakespeare example

    Chapter 2 of Google's 2016 book "Site Reliability Engineering", titled
    "The production environment at Google, from the viewpoint of an SRE",
    walks through a capacity plan for a service that looks up words in
    Shakespeare's works. This is a worked example from the book, not a
    report of a real outage.

    A load test showed one backend task handled about 100 queries per
    second. Trials with a small group of users pointed to a peak of about
    3,470 queries per second, which takes at least 35 tasks.

    The book asks for at least 37 tasks, following N+2. During an update,
    one task at a time goes down, leaving 36. If a machine fails during that
    update, 35 tasks stay up, just enough for the peak. The book treats two
    simultaneous crashes as rare enough to ignore, yet warns that shared
    parts such as a top-of-rack switch or a power supply can break that
    assumption and drop many tasks together.

    Peak traffic split across four regions. North America sent 1,430 queries
    per second, Europe and Africa sent 1,400, Asia and Australia sent 350,
    and South America sent 290. With two spares in each region, the USA got
    17 tasks, Europe got 16, and Asia got 6. The two big regions also split
    their tasks across a few separate clusters, so losing one cluster still
    leaves the region serving.

    South America got 4 tasks instead of 5, which is N+1 instead of N+2. The
    book accepted a small risk of slower answers because global load
    balancing can send overflow to another continent, and dropping that
    fifth task saved 20% of the region's hardware.

    Here is our own rough arithmetic on those numbers, not figures from the
    book. Thirty-five tasks at 100 queries per second carry 3,500, so at the
    3,470 peak they run near 99% busy. The 2 spare tasks supply the headroom
    in this plan rather than a low utilization target, and 37 tasks cost
    only about 6% extra hardware.

    ${sreRegions}

    ## When one lost server triggers a cascade

    Look back at what breaks when a fleet with no headroom loses one
    machine. At 8 pm, all 12 servers sit at 100%. Server 1 crashes, and the
    balancer shifts its load onto the other 11. Now past 100%, those
    survivors slow down, pile up queues, and fail their own health checks.
    Overload spreads across the remaining machines in a cascade until the
    whole pool collapses. Users see slow pages first, then errors across the
    feed.

    Adding new machines during the overload is often too slow. Fresh servers
    take minutes to boot, load code, and pass health checks, while a cascade
    finishes in seconds. Minutes later,
    ${cue("add", "a replacement server boots and joins the pool")} and
    ${cue("steady", "brings the survivors back down to 60% busy")}, yet
    users already sat through an outage while waiting for it.

    A sound design answers a cascade before it begins in three ways.

    1. **Keep headroom on every server.** Running at 50% to 70% at peak gives survivors room to absorb a failed partner right away.
    2. **Plan for N+1 or N+2.** Keep enough spare machines so a crash during a deploy still leaves full peak capacity.
    3. **Add capacity before the peak.** Scale out ahead of the evening rush or a big launch instead of reacting after queues build.

    ${cascadeFailure}

    > tradeoff: Running at 60% busy with N+2 spares ahead of peak raises your monthly server bill. Running near 100% looks cheaper until one ordinary crash cascades into full downtime.

    ## In a design review

    Bring five questions whenever a review proposes a server or cache count.

    1. What is the peak request rate?
    2. What can one server handle, from a real load test?
    3. What target utilization gives safe headroom at peak?
    4. How many machines can we lose at once during a deploy and a crash?
    5. How big is the hot working set for the cache?

    Say the cost trade-off out loud. Running servers at 60% busy with N+2
    spares costs more every month than packing them near 100%, yet that
    margin prevents cascading outages and buys calm deploys.

    For our photo app, the rough numbers settle the plan. At a 12,000 reads
    per second peak and roughly 1,000 per server from a load test, targeting
    60% gives roughly 20 app servers behind a load balancer. Roughly 150 GB
    of replicated cache memory holds the hot 20% of the year's 730 GB of
    metadata. That cache answers about 9,600 peak reads per second and
    leaves roughly 2,400 for the database.

    ${reviewPlan}
  `,
  quiz: [
    {
      kind: "choice",
      prompt: "A video app expects a peak of 18,000 requests per second, and a load test shows one server handles roughly 1,500 requests per second. You want servers near 60% busy at peak. Which server count would you pick?",
      options: [
        { text: "20 servers", correct: true },
        { text: "12 servers", why: "Dividing 18,000 by 1,500 gives 12 servers running at 100% busy, which leaves no headroom for spikes or failures." },
        { text: "8 servers", why: "Even at 100% busy, 8 servers handle at most 12,000 requests per second, far below an 18,000 peak." },
      ],
      explain: "At 60% of 1,500, each server takes about 900 requests per second. Dividing 18,000 by 900 gives 20 servers.",
      replay: "busy",
    },
    {
      kind: "choice",
      prompt: "A service runs 10 servers at 100% of their tested limit during the evening rush, and one server crashes. What happens next?",
      options: [
        { text: "Its traffic shifts to the other 9 servers, pushing them past their limit until failures cascade across the pool", correct: true },
        { text: "Autoscaling boots a replacement fast enough that users notice no slowdown", why: "New servers take minutes to start and pass health checks, while an overloaded fleet can collapse in seconds." },
        { text: "Only 10% of users see errors while the other 9 servers stay healthy", why: "The load balancer moves the dead server's traffic onto the survivors, which are already full, so all 9 tip over." },
      ],
      explain: "Without headroom, losing one machine overloads the remaining machines and triggers a cascading failure.",
      replay: "fail",
    },
    {
      kind: "choice",
      prompt: "Your team deploys updates during busy hours and wants the fleet to carry the full peak even if a server crashes mid-deploy. Which rule would you pick?",
      options: [
        { text: "N+2, so one server can leave for a deploy while another crashes", correct: true },
        { text: "N+1, so one spare server covers both events at once", why: "N+1 survives only one missing server at a time. A crash during a deploy removes two servers and leaves the pool short." },
        { text: "N servers, since rolling deploys finish fast", why: "With zero spare machines, taking even one server down for a deploy leaves the pool below peak capacity." },
      ],
      explain: "N+2 gives you one spare for a planned deploy and a second spare for an unplanned crash at the same time.",
      replay: "steady",
    },
    {
      kind: "choice",
      prompt: "Service A runs 4 servers at 60% busy, and Service B runs 20 servers at 60% busy. Both lose one server at peak. Which service faces the sharper load jump?",
      options: [
        { text: "Service A, because losing 1 of 4 removes 25% of capacity and pushes the remaining 3 to 80% busy", correct: true },
        { text: "Service B, because a 20-server pool carries more total requests per second", why: "Losing 1 of 20 removes only 5% of capacity, raising the other 19 servers from 60% to about 63% busy." },
        { text: "Both jump by the same amount because each lost exactly one machine", why: "The jump depends on the share of the pool lost, which is 25% on 4 servers versus 5% on 20 servers." },
      ],
      explain: "Every single server is a bigger share of a small pool, so losing one machine hits a 4-server pool five times harder than a 20-server pool.",
      replay: "strain",
    },
    {
      kind: "choice",
      prompt: "A product catalog holds roughly 500 GB of active item rows and follows an 80/20 read pattern. Which cache memory size would you pick to catch most reads?",
      options: [
        { text: "About 100 GB of usable cache memory, plus headroom and replicas", correct: true },
        { text: "About 500 GB of cache memory so every single row sits in RAM", why: "Caching the rarely read 80% multiplies memory cost while adding only a small share of extra hits." },
        { text: "About 10 GB of cache memory, since 2% of rows carry most reads", why: "Under an 80/20 pattern, 20% of 500 GB is roughly 100 GB. A 10 GB cache would evict popular rows and miss often." },
      ],
      explain: "Twenty percent of 500 GB is roughly 100 GB, which catches about 80% of reads while keeping memory costs down.",
    },
    {
      kind: "choice",
      prompt: "In Google's worked Shakespeare example, 35 tasks can carry the 3,470 queries per second peak. Why does the plan ask for at least 37 tasks?",
      options: [
        { text: "To leave 35 tasks running if a machine fails while another task is down for an update", correct: true },
        { text: "To keep every backend task below 50% busy at the peak", why: "Adding 2 tasks to 35 adds only about 6% extra hardware. Those 2 spare tasks are N+2 spares, not a 50% target." },
        { text: "Because user trials always undercount demand by 2 tasks", why: "The extra 2 tasks come from N+2 planning for one update plus one failure, not from trial error." },
      ],
      explain: "Thirty-seven tasks give N+2 safety, so one planned update and one unexpected crash still leave 35 tasks for the peak.",
    },
    {
      kind: "choice",
      prompt: "In Google's worked Shakespeare plan, South America got 4 tasks for N+1 instead of 5 for N+2. When sizing a small region with global overflow routing, which choice matches that trade-off?",
      options: [
        { text: "Pick 4 tasks for N+1 to save 20% of regional hardware and let global load balancing cover a rare double outage", correct: true },
        { text: "Pick 5 tasks for N+2 because global load balancing cannot route requests to another continent", why: "Global load balancing could send overflow to another continent, which is why the book accepted a small risk of slower answers to save 20% of hardware." },
        { text: "Pick 3 tasks with no spares because losing one server barely affects a small pool", why: "Losing 1 of 3 removes a third of local capacity, so South America still kept N+1 to handle normal single failures locally." },
      ],
      explain: "South America traded a small risk of slower cross-continent overflow during a double outage to save one fifth of its local hardware.",
    },
    {
      kind: "order",
      prompt: "Put these steps in order when turning a peak request rate into a server plan.",
      items: [
        "Run a load test to find how many requests per second one server handles",
        "Multiply one server's limit by your target utilization, such as 60%",
        "Divide peak requests per second by that safe per-server rate",
        "Check N+1 or N+2 spares so deploys and crashes leave enough capacity",
      ],
      explain: "Measure one server first, apply your headroom target, divide the peak by that rate, and confirm the pool survives planned and unplanned losses.",
    },
  ],
})
