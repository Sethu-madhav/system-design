import { defineLesson, defineScene, figure, md } from "@/content/author"

const splitView = figure({
  laptop: { kind: "client", label: "Your laptop", at: [0, 0] },
  fresh: { kind: "server", label: "New server", at: [3, 0] },
  aunt: { kind: "mobile", label: "Aunt's phone", at: [0, 2] },
  stale: { kind: "server", label: "Old server", at: [3, 2] },
}, "Forty minutes after you update photos.example, your laptop talks to the new server at 203.0.113.20 while your aunt's phone still reaches 203.0.113.10.", (s) => [
  s.send("laptop", "fresh"),
  s.send("aunt", "stale"),
  s.note("fresh", "203.0.113.20"),
  s.note("stale", "203.0.113.10"),
])

const lookupChain = figure({
  root: { kind: "dns", label: "Root server", at: [0, 0] },
  tld: { kind: "dns", label: ".example server", at: [3, 0] },
  auth: { kind: "dns", label: "Your name server", at: [6, 0] },
}, "DNS splits domain names into three layers, so each server stores only pointers to the layer below until your name server supplies the IP address.", (s) => [
  s.send("root", "tld", "points to", "data"),
  s.send("tld", "auth", "points to", "data"),
  s.note("root", "knows endings"),
  s.note("tld", "knows domains"),
  s.note("auth", "knows addresses"),
])

const sharedCache = figure({
  aunt: { kind: "mobile", label: "Aunt's phone", at: [0, 0] },
  neighbor: { kind: "mobile", label: "Her neighbor", at: [0, 2] },
  resolver: { kind: "dns", label: "Resolver", at: [2, 1] },
  auth: { kind: "dns", label: "Your name server", at: [5, 1] },
}, "One recursive resolver answers both your aunt and her neighbor from memory for an hour, asking your name server only once.", (s) => [
  s.send("aunt", "resolver"),
  s.send("neighbor", "resolver"),
  s.send("resolver", "auth", "once an hour"),
  s.note("resolver", "remembers"),
])

const ttlTradeoff = figure({
  slow: { kind: "dns", label: "Resolver", at: [0, 0] },
  long: { kind: "dns", label: "1 hour TTL", at: [3, 0] },
  quick: { kind: "dns", label: "Resolver", at: [0, 2] },
  short: { kind: "dns", label: "1 minute TTL", at: [3, 2] },
}, "Cutting a record's TTL from 1 hour to 1 minute makes changes arrive 60 times faster, while letting a busy resolver ask up to 60 times more often.", (s) => [
  s.send("slow", "long", "24 a day"),
  s.send("quick", "short", "1,440 a day"),
  s.note("long", "changes in 1 hour"),
  s.note("short", "changes in 1 minute"),
])

const recordTypes = figure({
  name: { kind: "dns", label: "Your domain", at: [0, 2] },
  web: { kind: "server", label: "Web server", at: [3, 0] },
  alias: { kind: "cdn", label: "CDN name", at: [3, 2] },
  mail: { kind: "service", label: "Mail server", at: [3, 4] },
}, "One domain holds separate records for web servers, aliases, and email, so moving the site's A record leaves mail delivery untouched.", (s) => [
  s.send("name", "web", "A, AAAA"),
  s.send("name", "alias", "CNAME for www"),
  s.send("name", "mail", "MX"),
  s.note("web", "203.0.113.20"),
])

const geoRouting = figure({
  dns: { kind: "dns", label: "Your name server", at: [0, 1] },
  paris: { kind: "mobile", label: "Paris", at: [3, 0] },
  ohio: { kind: "mobile", label: "Ohio", at: [3, 2] },
  eu: { kind: "server", label: "Europe region", at: [6, 0] },
  us: { kind: "server", label: "US region", at: [6, 2] },
}, "Your name server hands visitors in Paris and Ohio different IP addresses, then steps aside while each phone connects straight to its nearby region.", (s) => [
  s.send("dns", "paris", "Europe address", "response"),
  s.send("dns", "ohio", "US address", "response"),
  s.send("paris", "eu"),
  s.send("ohio", "us"),
  s.note("eu", "short trip"),
  s.note("us", "short trip"),
])

const slackOutage = figure({
  user: { kind: "client", label: "Slack user", at: [0, 1] },
  resolver: { kind: "dns", label: "Resolver", at: [3, 1] },
  com: { kind: "dns", label: ".com server", at: [6, 0] },
  slack: { kind: "dns", label: "Slack name server", at: [6, 2] },
  app: { kind: "server", label: "Slack's servers", at: [0, 3] },
}, "Resolvers still held .com's 24-hour rule requiring signatures after Slack stopped signing answers, so they rejected every lookup and those users never reached Slack's servers.", (s) => [
  s.send("com", "resolver", "must be signed", "data"),
  s.send("slack", "resolver", "unsigned", "error"),
  s.send("resolver", "user", "rejected", "error"),
  s.note("resolver", "held 24 hours"),
  s.note("com", "already removed"),
  s.note("app", "cannot be found"),
])

const staleFailover = figure({
  early: { kind: "mobile", label: "Fresh answer", at: [0, 0] },
  b: { kind: "server", label: "Region B", at: [3, 0] },
  late: { kind: "mobile", label: "Stored answer", at: [0, 2] },
  a: { kind: "server", label: "Region A", at: [3, 2] },
}, "After health checks switch DNS to Region B, visitors with fresh answers load the site normally while visitors on stored answers still time out against Region A.", (s) => [
  s.down("a"),
  s.send("early", "b", "new address"),
  s.send("late", "a", "old address", "error"),
  s.note("b", "works"),
  s.note("a", "times out"),
])

const fixedBalancer = figure({
  phone: { kind: "mobile", label: "Aunt's phone", at: [0, 1] },
  lb: { kind: "lb", label: "Load balancer", at: [3, 1] },
  one: { kind: "server", label: "Old server", at: [6, 0] },
  two: { kind: "server", label: "New server", at: [6, 2] },
}, "Keeping DNS pointed at a load balancer on one fixed IP address lets you swap web servers behind it in seconds without waiting for any DNS cache to expire.", (s) => [
  s.down("one"),
  s.send("phone", "lb", "same address"),
  s.send("lb", "two"),
  s.note("lb", "never moves"),
])

const scene = defineScene({
  phone: { kind: "mobile", label: "Aunt's phone", at: [0, 2] },
  resolver: { kind: "dns", label: "Resolver", at: [3, 2] },
  root: { kind: "dns", label: "Root server", at: [6, 0] },
  tld: { kind: "dns", label: ".example server", at: [6, 2] },
  auth: { kind: "dns", label: "Your name server", at: [6, 4] },
}).steps((s) => ({
  ask: s.step(
    "At 8:50, your aunt's phone asks the recursive resolver for photos.example.",
    s.send("phone", "resolver", "photos.example?", "request"),
    s.note("phone", "8:50"),
  ),
  root: s.step(
    "The resolver asks a root server for photos.example, and the root server tells it to try .example.",
    s.send("resolver", "root", "photos.example?", "request"),
    s.send("root", "resolver", "try .example", "response"),
  ),
  tld: s.step(
    "The resolver asks the .example server, which points it to your name server.",
    s.send("resolver", "tld", "photos.example?", "request"),
    s.send("tld", "resolver", "try its server", "response"),
  ),
  auth: s.step(
    "The resolver asks your authoritative name server and receives the old address 203.0.113.10.",
    s.send("resolver", "auth", "photos.example?", "request"),
    s.send("auth", "resolver", "203.0.113.10", "response"),
  ),
  answer: s.step(
    "The resolver returns 203.0.113.10 to your aunt's phone and stores the answer for 1 hour.",
    s.send("resolver", "phone", "203.0.113.10", "response"),
    s.note("resolver", "keeps it for 1 hour"),
  ),
  change: s.step(
    "At 9:00, you update your name server to 203.0.113.20 while the resolver still has 50 minutes left.",
    s.focus("auth"),
    s.note("auth", "9:00, new address"),
    s.note("resolver", "50 minutes left"),
  ),
  again: s.step(
    "At 9:40, your aunt opens the site again and the resolver hands back 203.0.113.10 with 10 minutes left.",
    s.send("phone", "resolver", "photos.example?", "request"),
    s.send("resolver", "phone", "203.0.113.10", "response"),
    s.note("phone", "9:40, old site"),
    s.note("resolver", "10 minutes left"),
  ),
  expire: s.step(
    "At 9:50, the 1-hour timer reaches zero and the resolver drops the stored answer.",
    s.focus("resolver"),
    s.note("resolver", "9:50, 0 left"),
  ),
  refresh: s.step(
    "At 9:55, your aunt visits again and the resolver fetches 203.0.113.20 straight from your name server.",
    s.send("phone", "resolver", "photos.example?", "request"),
    s.send("resolver", "auth", "photos.example?", "request"),
    s.send("auth", "resolver", "203.0.113.20", "response"),
    s.send("resolver", "phone", "203.0.113.20", "response"),
    s.note("phone", "9:55, new site"),
  ),
}))

export default defineLesson({
  title: "DNS",
  summary: "Follow the lookup chain from root to name server, see how TTL controls changes, steer traffic with DNS answers, and examine Slack's 2021 outage.",
  track: "network",
  order: 2,
  tags: [
    "DNS",
    "recursive resolver",
    "TTL",
    "CNAME",
    "name server",
    "failover",
    "traffic routing",
  ],
  sources: [
    {
      use: "link",
      title: "Slack Engineering: The case of the recursive resolvers",
      url: "https://slack.engineering/what-happened-during-slacks-dnssec-rollout/",
    },
    {
      use: "link",
      title: "RFC 8767: Serving stale data to improve DNS resiliency",
      url: "https://www.rfc-editor.org/rfc/rfc8767.html",
    },
    {
      use: "link",
      title: "Amazon Route 53: Choosing a routing policy",
      url: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html",
    },
    {
      use: "link",
      title: "Google Public DNS: Introduction",
      url: "https://developers.google.com/speed/public-dns/docs/intro",
    },
    {
      use: "link",
      title: "root-servers.org: The root server system",
      url: "https://root-servers.org/",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## Your aunt still sees the old site

    At 9:00 this morning, you moved \`photos.example\` from \`203.0.113.10\`
    to \`203.0.113.20\` and updated one DNS record. Your laptop loads the
    new site right away, so you pour coffee and feel pleased with yourself.

    At 9:40, your aunt texts a screenshot showing the old site and asks
    where the new holiday album went. Your DNS dashboard reads
    \`203.0.113.20\`, and nothing is broken. Who is handing her the old
    address? Lesson 3.1 promised to show what happens when a DNS server
    does not know the answer, and tracing your aunt's visit at 8:50 keeps
    that promise.

    ${splitView}

    ## Nobody knows every address

    Rewind to 8:50, when your aunt first opened the site. Her phone did not
    know the address either, so it asked a DNS server called a recursive
    resolver, usually run by her internet provider or a company such as
    Google. A resolver knows almost nothing itself, but it always knows whom
    to ask.

    Why split the work? One machine holding every name would have to take
    every change and every question in the world. Instead, DNS works like a
    reference librarian tracking down a pottery studio. The librarian
    checks a national arts list for the city directory, checks that
    directory for the owner, and calls the owner for the street address.

    Your aunt's resolver walks three steps, each answering with a pointer
    or the address.

    - **A root server.** The resolver ${cue("root", "asks a root server for photos.example")}. It knows who runs each ending, such as \`.com\` or \`.app\`. Our made-up site ends in \`.example\`.
    - **A top-level domain, or TLD, server.** Next, it ${cue("tld", "asks the .example server")}, the server for that ending, which knows which name servers belong to \`photos.example\`.
    - **Your authoritative name server.** Finally, it ${cue("auth", "asks your own name server")}. You control these, and they hold \`203.0.113.10\`.

    > note: Twelve organizations operate 13 named root servers, with about 2,000 machines around the world answering for them, according to root-servers.org in December 2026.

    ${lookupChain}

    ## The answer gets remembered

    Walking that chain on every tap would be slow and would bury the root
    servers. So the resolver acts like that librarian jotting the studio's
    address on a sticky note with a throw-away time in the corner.

    Every DNS record carries a TTL, time to live, setting how long a
    resolver keeps the answer. Your TTL is 1 hour, or 3,600 seconds. At
    8:50, the resolver
    ${cue("answer", "returns 203.0.113.10 to your aunt's phone")} and saves
    a copy. The countdown starts when the resolver stores the answer, not
    when you change it.

    At 9:00, you ${cue("change", "update your name server to 203.0.113.20")}.
    At 9:40, your aunt visits again, and the resolver still has 10 minutes
    left, so it ${cue("again", "hands her 203.0.113.10 from memory")}.

    Pause and work out the clock before reading ahead. Her resolver stored
    the old address at 8:50 for 1 hour, and you changed the record at 9:00.
    When can your aunt finally see the new site?

    From 9:50 onward, when the stored copy
    ${cue("expire", "reaches zero and expires")}. When she opens the site
    at 9:55, the resolver
    ${cue("refresh", "asks your name server straight away and returns 203.0.113.20")}.
    It skips the root and \`.example\` servers because it remembers their
    pointers too, often for longer. Phones and browsers also keep their own
    copies. For anyone whose resolver obeys the TTL, the worst case is
    10:00, because a resolver could have stored the old answer just before
    9:00.

    > tradeoff: Remembering answers cuts lookup delay and protects your name server, yet every change waits until stored copies expire.

    ${sharedCache}

    ## How long should an answer live?

    The domain owner picks the TTL. A long TTL, such as a day, gives fast
    answers and few questions, yet changes take longer to reach everyone. A
    short TTL, such as 60 seconds, lets changes take effect fast at the
    cost of more lookups.

    Try the math first. If one busy resolver refreshes \`photos.example\`
    each time the TTL expires, how many questions a day does it send at 1
    hour versus 60 seconds?

    By our own rough arithmetic, it sends at most 24 a day at 1 hour and up
    to 1,440 at 60 seconds, 60 times as many. Pick a long TTL for things
    that rarely move, and a short TTL for anything you may move in a hurry.

    Next time, spare your aunt the wait. At least one full old TTL ahead,
    before 8:00 for you, lower the TTL to 60 seconds. Wait out the old
    hour, change the address at 9:00, keep \`203.0.113.10\` running until
    its traffic stops, then raise the TTL again.

    > pitfall: Lowering the TTL at the same moment you change the address does nothing for answers already stored. Resolvers keep the old address until their old timer runs out.

    ${ttlTradeoff}

    ## What a name can point to

    What else lives under \`photos.example\` besides an IPv4 address? A
    domain holds several record types, like an office building with
    separate signs for its front door, loading dock, and mail forwarding.

    - **A.** This record maps a name to an IPv4 address, such as \`203.0.113.20\`. Use it for an IPv4 server.
    - **AAAA.** This record maps a name to an IPv6 address, 4 times as long as IPv4, giving it 4 As. Use it for IPv6 visitors.
    - **CNAME.** This alias says "look up this other name instead". Point \`www.photos.example\` at \`photos.example\`, or at a name a CDN gives you, so that company can change addresses without telling you. A name with a CNAME cannot hold any other records, so the bare domain \`photos.example\`, which needs NS records, cannot use one.
    - **MX.** This record names the servers that take email for the domain. Moving the website never moves the mail.
    - **NS.** This record lists the authoritative name servers in charge of the domain, the pointer the TLD server hands out.

    ${recordTypes}

    ## Steering traffic with answers

    Does your name server have to hand every visitor the same IP address?
    If \`photos.example\` grows to serve relatives in Paris and Ohio, your
    name server can give different people different answers, like a highway
    sign at a fork pointing drivers toward the nearest open lane while no
    car ever drives through the sign itself. Three routing options cover
    most systems.

    - **Nearest region.** A visitor in Paris gets the Europe address, and a visitor in Ohio gets the US one, shortening round trips. Pick this when you run in more than one region.
    - **Weighted.** 5% of answers give the new version's address and 95% give the old one. Pick this to try a new version or move slowly between providers.
    - **Failover.** Health checks watch the main region and switch the answer to a standby region when it fails. Pick this when you have a second region ready.

    Before moving on, guess why a 5% weighted split rarely matches 5% of
    your users.

    One recursive resolver may serve one person or a whole city, so the
    split stays rough. Keep one rule in mind. DNS only hands out addresses,
    and user traffic never passes through it.

    ${geoRouting}

    ## Slack's undo button made it worse

    Your aunt's resolver held on to an old answer for an hour. What happens
    when resolvers hold one for 24 hours, and you cannot change its TTL?
    On 29 November 2021, Rafael Elvira wrote on the Slack engineering blog
    about an outage on 30 September 2021 that hit under 1% of online users
    and lasted 24 hours.

    Slack wanted to turn on DNSSEC for \`slack.com\`. Like a tamper-evident
    seal on a letter, DNSSEC adds signatures to DNS answers so a resolver
    can tell if anyone altered an answer on the way. It has two parts.
    Slack's name servers sign their answers, and a DS record at \`.com\`
    tells resolvers that \`slack.com\` answers must carry signatures.

    Both parts went live, and tests passed. Then some users saw that
    \`slack.com\` could not be found. A separate bug in how the DNS
    provider's signed answers described missing records caused those first
    errors. Slack removed the DS record from \`.com\`, yet almost an hour
    later, errors had not moved.

    To return to the last healthy setup, Slack turned off signing too. Stop
    and picture what happens next. Many resolvers still hold \`.com\`'s
    rule requiring signatures, and Slack now sends unsigned answers. What
    do those resolvers do?

    Things got much worse straight away, on resolvers around the world.
    Slack believed resolvers never cached DS records, yet \`.com\` asks
    them to keep DS records for 24 hours, and a domain owner cannot change
    that. Resolvers expecting signatures rejected every \`slack.com\`
    lookup. Google's public resolver kept DS records for 6 hours at most.

    Slack asked big internet providers and public resolvers to clear their
    stored \`slack.com\` records, and some public resolvers offer a page
    where anyone can do this. Most users recovered within hours, while
    people on small resolvers waited up to the full 24 hours. You can
    change your own record in seconds, yet you cannot reach into other
    people's caches. Before you undo a DNS change, ask what is still stored
    and for how long.

    ${slackOutage}

    ## When DNS fails

    DNS trouble is confusing to debug, because your own servers can look
    perfectly fine while nobody reaches them. Three common problems look
    different to your aunt, and each needs its own safeguard.

    - **Failover is slow for some users.** Region A dies and health checks update DNS in under a minute, yet some users keep getting the dead address until their resolver's copy expires. A few resolvers and apps hold answers past the TTL, leaving those users with timeouts while their neighbors are fine. Keep a short TTL on failover records, and put a load balancer on a fixed address so losing one server never needs a DNS change. The load balancer lesson showed it swaps servers in seconds. Use DNS for moves between regions.
    - **All your name servers go unreachable.** Once stored answers expire, browsers cannot find \`photos.example\`, though every web server is healthy. Run name servers on separate networks, or use two DNS providers. RFC 8767 lets a resolver keep serving an expired answer when it cannot reach your name servers, and suggests stopping after 1 to 3 days.
    - **Your aunt's resolver goes down.** Every site looks broken on her phone. Her network gives her phone a second resolver to try.

    ${staleFailover}

    ## In a design review

    Before you ship a site or plan a move, bring five DNS questions to the
    design review.

    1. What TTL sits on our main records, and can we lower it ahead of a move?
    2. Does losing one server require a DNS change, or does a load balancer on a fixed address absorb it?
    3. Do our authoritative name servers run on separate networks or two providers?
    4. Which third-party services use a CNAME, and do we keep the bare domain free of one?
    5. Before undoing a DNS change, what do resolvers still hold and for how long?

    Say the trade-off out loud. A long TTL is cheap and calm, while a short
    TTL is quick to change.

    Back at \`photos.example\`, your aunt refreshes her phone at 9:55 and
    finally sees the new holiday album. Next time, you place a load
    balancer on a fixed address in front of your servers, run redundant
    name servers, and lower the TTL a full hour ahead before moving
    regions. Your aunt will never spot a switch again.

    ${fixedBalancer}
  `,
  quiz: [
    {
      kind: "order",
      prompt: "Put these six steps of a fresh DNS lookup in order, from the phone asking for a name to storing and returning the IP address.",
      items: [
        "The phone asks its recursive resolver for the domain's IP address",
        "The resolver asks a root server and receives the TLD server's location",
        "The resolver asks the TLD server and receives the authoritative name server",
        "The resolver asks the authoritative name server for the record",
        "The authoritative name server returns the IP address and its TTL",
        "The resolver stores the answer for the TTL and returns it to the phone",
      ],
      explain: "A cold lookup starts at the recursive resolver, walks from a root server to the TLD server to the authoritative name server, and ends when the resolver caches and returns the IP address.",
    },
    {
      kind: "choice",
      prompt: "A resolver stored a record at 2:10 with a TTL of 30 minutes, and you change the record at 2:20. Which time do you mark on your cutover schedule as when that resolver gives out the new address?",
      options: [
        { text: "2:40", correct: true },
        { text: "2:20", why: "Your name server does not push updates to resolvers, so the resolver keeps using its stored copy until the TTL expires." },
        { text: "2:50", why: "The TTL countdown starts at 2:10 when the resolver stored the answer, not at 2:20 when you changed the record." },
      ],
      explain: "The 30-minute TTL started when the resolver stored the answer at 2:10, so the stored entry expires at 2:40.",
      replay: "expire",
    },
    {
      kind: "choice",
      prompt: "You plan to move an online shop to a new server on Saturday, and its A record has a TTL of 1 day. Which migration plan do you choose?",
      options: [
        { text: "Lower the TTL by Thursday or earlier, wait a day, then swap the IP Saturday", correct: true },
        { text: "Lower the TTL and change the IP address at the same time on Saturday morning", why: "Lowering the TTL at the same moment as the IP change does not shorten the 1-day timer on answers resolvers already hold." },
        { text: "Change the IP address on Friday night and turn the old server off right away", why: "Resolvers that stored the old address before Friday night keep sending shoppers to the shut-down server for up to a day." },
      ],
      explain: "Lowering the TTL at least one full old TTL ahead lets existing 1-day copies expire before Saturday, so the IP switch takes effect fast.",
    },
    {
      kind: "choice",
      prompt: "Region A fails and DNS failover updates your record in 30 seconds, yet some users still see timeouts for an hour. What is the likely cause?",
      options: [
        { text: "Their recursive resolvers still hold the old address for its TTL", correct: true },
        { text: "The root servers have not copied your updated IP address yet", why: "Root servers store pointers to TLD servers rather than your site's IP address, so they do not hold or copy your A record." },
        { text: "Health checks updated only IPv6 and left IPv4 visitors behind", why: "Failover updates the configured record right away. Users seeing an hour of timeouts match a cached 1-hour TTL at their resolvers." },
      ],
      explain: "Even when health checks change your authoritative record in 30 seconds, resolvers with cached copies keep returning Region A until those copies expire.",
    },
    {
      kind: "choice",
      prompt: "A CDN gives you the hostname shop.cdn.example and may change the IP addresses behind it without warning. Which record do you create for www?",
      options: [
        { text: "A CNAME record pointing www to shop.cdn.example", correct: true },
        { text: "An A record pointing www to the CDN's current IP", why: "An A record freezes one IP address, so your site breaks whenever the CDN changes addresses behind shop.cdn.example." },
        { text: "An MX record pointing www to shop.cdn.example", why: "MX records tell other servers where to deliver email for a domain, not where web browsers should fetch a site." },
      ],
      explain: "A CNAME aliases www to shop.cdn.example so resolvers follow the CDN's own records whenever its IP addresses change.",
    },
    {
      kind: "choice",
      prompt: "You want roughly 5% of visitors to test a new release in another data center before switching everyone over. Which DNS routing policy do you pick?",
      options: [
        { text: "Weighted routing, returning the new address on 5% of answers", correct: true },
        { text: "Nearest region routing, sending close users to the new center", why: "Nearest region routing splits traffic by where users sit geographically rather than keeping a small test share across all regions." },
        { text: "Failover routing, moving traffic when health checks see drops", why: "Failover keeps 100% of traffic on the primary region while it is healthy, so nobody visits the new release during a normal rollout." },
      ],
      explain: "Weighted routing hands out the new data center's address on 5% of answers and the old one on 95%, giving a rough canary split.",
    },
    {
      kind: "choice",
      prompt: "During Slack's 2021 outage, why did turning off DNSSEC signing make the problem much worse?",
      options: [
        { text: "Resolvers still held .com's DS record and rejected Slack's unsigned answers", correct: true },
        { text: "Removing signing deleted Slack's A records and left its name servers empty", why: "Slack's name servers still answered. Resolvers threw those answers away because a stored DS record said they had to be signed." },
        { text: "Turning off signing restarted the .com servers and dropped every new lookup", why: "Slack's setting only affected its own name servers, while .com stayed up and resolvers kept honoring the cached 24-hour DS rule." },
      ],
      explain: "Many resolvers still held the 24-hour DS record from .com saying slack.com must be signed, so sending unsigned answers caused them to reject every lookup.",
    },
    {
      kind: "choice",
      prompt: "Individual web servers behind your site fail about once a week. How do you keep visitors from noticing?",
      options: [
        { text: "Put a load balancer on a fixed IP address in front of your servers", correct: true },
        { text: "Use DNS failover with a 1-hour TTL to swap out each broken server", why: "With a 1-hour TTL, resolvers keep sending visitors to the failed server for up to an hour after DNS updates." },
        { text: "Raise the domain's TTL to 1 day so resolvers cache answers longer", why: "A longer TTL keeps a broken server's IP address in resolver caches for up to a full day instead of hiding server failures." },
      ],
      explain: "A load balancer on a fixed IP address removes a failed web server in seconds without any DNS change or cache wait.",
    },
  ],
})
