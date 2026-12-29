import { defineLesson, defineScene, figure, md } from "@/content/author"

const trainDelay = figure({
  phone: { kind: "mobile", label: "Phone on a train", at: [0, 1] },
  link: { kind: "internet", label: "Slow train wifi", at: [3, 1] },
  web: { kind: "server", label: "Photo server", at: [6, 1] },
}, "The photo server finishes its work in 50 ms, yet the rider sees a blank screen for 450 ms because four 100 ms trips cross the slow train wifi as well.", (s) => [
  s.send("phone", "link"),
  s.send("link", "web"),
  s.note("phone", "450 ms of blank"),
  s.note("link", "100 ms a trip"),
  s.note("web", "50 ms of work"),
])

const dnsLookup = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 0] },
  dns: { kind: "dns", label: "DNS server", at: [3, 0] },
}, "One round trip to the DNS server turns the domain name photos.example into the IP address 203.0.113.10.", (s) => [
  s.send("phone", "dns", "photos.example?"),
  s.note("phone", "100 ms so far"),
  s.note("dns", "203.0.113.10"),
])

const tcpHandshake = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 0] },
  web: { kind: "server", label: "Web server", at: [3, 0] },
}, "Sending SYN and waiting for SYN-ACK costs one round trip because the phone sends its final ACK together with the next message.", (s) => [
  s.send("phone", "web", "SYN"),
  s.note("phone", "200 ms so far"),
  s.note("web", "SYN-ACK back"),
])

const tlsPrivacy = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 0] },
  snoop: { kind: "internet", label: "Train wifi", at: [3, 0] },
  web: { kind: "server", label: "Web server", at: [6, 0] },
}, "After one TLS 1.3 round trip, the server has proved who it is with a certificate and every byte crosses the train wifi scrambled.", (s) => [
  s.send("phone", "snoop", "scrambled", "data"),
  s.send("snoop", "web", "scrambled", "data"),
  s.note("phone", "300 ms so far"),
  s.note("snoop", "cannot read it"),
  s.note("web", "shows certificate"),
])

const firstByteBudget = figure({
  dns: { kind: "dns", label: "DNS", at: [0, 0] },
  tcp: { kind: "server", label: "TCP", at: [2, 0] },
  tls: { kind: "server", label: "TLS", at: [4, 0] },
  page: { kind: "server", label: "HTTP", at: [6, 0] },
}, "Three 100 ms setup trips finish before HTTP even starts, so the final trip plus 50 ms of server work brings time to first byte to 450 ms.", (s) => [
  s.send("dns", "tcp", "100 ms"),
  s.send("tcp", "tls", "200 ms"),
  s.send("tls", "page", "300 ms"),
  s.note("page", "450 ms, first byte"),
])

const secondTap = figure({
  first: { kind: "mobile", label: "First request", at: [0, 0] },
  web1: { kind: "server", label: "Web server", at: [3, 0] },
  second: { kind: "mobile", label: "Second request", at: [0, 2] },
  web2: { kind: "server", label: "Web server", at: [3, 2] },
}, "Reusing the open connection skips DNS, TCP, and TLS on the second tap, cutting the wait from 450 ms down to 150 ms.", (s) => [
  s.send("first", "web1", "4 trips, 450 ms"),
  s.send("second", "web2", "1 trip, 150 ms"),
  s.note("web1", "all 4 steps"),
  s.note("web2", "HTTP only"),
])

const pingoraPool = figure({
  users: { kind: "client", label: "Users", at: [0, 2] },
  t1: { kind: "worker", label: "Thread 1", at: [2, 1] },
  t2: { kind: "worker", label: "Thread 2", at: [2, 3] },
  pool: { kind: "service", label: "Shared connections", at: [4, 2] },
  origin: { kind: "server", label: "Customer's server", at: [6, 2] },
}, "In Pingora, worker threads share one set of open connections to the customer's server instead of keeping a private set in each process. For one major customer, that raised reuse to 99.92%.", (s) => [
  s.send("users", "t1"),
  s.send("users", "t2"),
  s.send("t1", "pool"),
  s.send("t2", "pool"),
  s.send("pool", "origin", "reused", "data"),
  s.note("origin", "99.92% reused"),
])

const stepFailures = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 2] },
  dns: { kind: "dns", label: "DNS server", at: [3, 0] },
  link: { kind: "internet", label: "Lossy link", at: [3, 2] },
  cert: { kind: "server", label: "Old certificate", at: [3, 4] },
}, "Each setup step breaks in its own way, turning a healthy server into a missing site, a one-second stall, or a full-page security warning.", (s) => [
  s.down("dns"),
  s.send("phone", "dns", "no answer", "error"),
  s.send("phone", "link", "SYN lost", "error"),
  s.send("phone", "cert", "warning page", "error"),
  s.note("dns", "site not found"),
  s.note("link", "retry after 1 s"),
])

const reviewDomains = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 1] },
  web: { kind: "server", label: "photos.example", at: [3, 0] },
  fonts: { kind: "server", label: "fonts.example", at: [3, 2] },
}, "Fetching photos from photos.example reuses the open connection in one trip, while adding a second domain pays DNS, TCP, and TLS all over again.", (s) => [
  s.send("phone", "web", "reused", "data"),
  s.send("phone", "fonts", "DNS, TCP, TLS"),
  s.note("web", "1 trip"),
  s.note("fonts", "4 trips"),
])

const scene = defineScene({
  phone: { kind: "mobile", label: "Phone", at: [0, 2] },
  internet: { kind: "internet", label: "Internet", at: [3, 2] },
  dns: { kind: "dns", label: "DNS server", at: [6, 1] },
  web: { kind: "server", label: "Web server", at: [6, 3] },
}).steps((s) => ({
  tap: s.step(
    "The rider on the train taps a link to photos.example.",
    s.note("phone", "0 round trips"),
  ),
  lookup: s.step(
    "The phone asks the DNS server for photos.example and gets back 203.0.113.10.",
    s.send("phone", "internet", "photos.example?", "request"),
    s.send("internet", "dns", "photos.example?", "request"),
    s.send("dns", "internet", "203.0.113.10", "response"),
    s.send("internet", "phone", "203.0.113.10", "response"),
    s.note("phone", "1 trip, 100 ms"),
  ),
  connect: s.step(
    "The phone sends SYN to the web server and receives SYN-ACK to open a TCP connection.",
    s.send("phone", "internet", "SYN", "request"),
    s.send("internet", "web", "SYN", "request"),
    s.send("web", "internet", "SYN-ACK", "response"),
    s.send("internet", "phone", "SYN-ACK", "response"),
    s.note("phone", "2 trips, 200 ms"),
  ),
  secure: s.step(
    "The phone and web server finish a TLS 1.3 handshake to agree on keys and check the certificate.",
    s.send("phone", "internet", "hello", "request"),
    s.send("internet", "web", "hello", "request"),
    s.send("web", "internet", "certificate", "response"),
    s.send("internet", "phone", "certificate", "response"),
    s.note("phone", "3 trips, 300 ms"),
  ),
  ask: s.step(
    "The phone sends the HTTP request for the home page over the encrypted connection.",
    s.send("phone", "internet", "GET /", "request"),
    s.send("internet", "web", "GET /", "request"),
    s.note("web", "request arrives"),
  ),
  work: s.step(
    "The web server spends 50 ms building the home page.",
    s.focus("web"),
    s.note("web", "50 ms of work"),
  ),
  reply: s.step(
    "The first byte of the page reaches the phone after 4 round trips and 450 ms.",
    s.send("web", "internet", "the page", "response"),
    s.send("internet", "phone", "the page", "response"),
    s.note("phone", "4 trips, 450 ms"),
  ),
  reuse: s.step(
    "On the next tap, the phone reuses the open connection and gets the photo in 150 ms.",
    s.send("phone", "internet", "GET /photo", "request"),
    s.send("internet", "web", "GET /photo", "request"),
    s.send("web", "internet", "the photo", "response"),
    s.send("internet", "phone", "the photo", "response"),
    s.note("phone", "1 trip, 150 ms"),
  ),
}))

export default defineLesson({
  title: "From URL to response",
  summary: "Count every round trip before the first byte arrives, see how connection reuse skips that wait, and check how Cloudflare's Pingora cut handshakes.",
  track: "network",
  order: 1,
  tags: [
    "DNS",
    "TCP",
    "TLS",
    "HTTP",
    "round trip",
    "connection reuse",
    "time to first byte",
  ],
  sources: [
    {
      use: "link",
      title: "Cloudflare: How we built Pingora, the proxy that connects Cloudflare to the Internet",
      url: "https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/",
    },
    {
      use: "link",
      title: "MDN: Populating the page, how browsers work",
      url: "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work",
    },
    {
      use: "link",
      title: "web.dev: Time to first byte",
      url: "https://web.dev/articles/ttfb",
    },
    {
      use: "link",
      title: "High Performance Browser Networking: Transport Layer Security",
      url: "https://hpbn.co/transport-layer-security-tls/",
    },
    {
      use: "link",
      title: "RFC 8446: TLS version 1.3",
      url: "https://www.rfc-editor.org/rfc/rfc8446.html",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## A white screen on the train

    Someone on a train taps a link to \`photos.example\`, a small photo site
    on one web server. The screen sits blank for nearly half a second,
    450 ms, before anything appears. Yet the server's log insists it built
    the page in 50 ms. Both clocks tell the truth. Where did the other
    400 ms go?

    Lesson 2.1 taught us to count round trips, and they account for every
    missing millisecond. A round trip is like tossing a ball across a yard
    and catching the throw back. It is the time for a message to reach a
    server and bring a reply home. The train's wifi is slow, and nearly all
    the delay sits there, so a round trip to anything on the internet, the
    DNS server included, takes about 100 ms. Start the clock at zero and
    follow the rider's tap.

    > note: Later lessons in this chapter cover DNS, TCP, HTTP, and TLS in depth. Here we stay at overview level to watch the clock.

    ${trainDelay}

    ## Finding the address

    The rider tapped \`photos.example\`, a name meant for people, so how
    does the phone know where to send packets? The network delivers to
    numeric IP addresses, not names.

    Imagine visiting a friend named Maya in a large apartment tower. Before
    taking the elevator, you ask the lobby desk for Maya's apartment
    number. DNS does that job for the internet. On the train, the phone
    ${cue("lookup", "asks a DNS server for photos.example")} and gets back
    \`203.0.113.10\`.

    When the DNS server already has the answer, that lookup takes 1 round
    trip, putting our clock at 100 ms before the phone even greets the
    photo server. Phones and browsers remember answers for a while, so many
    visits skip this step. Lesson 3.2 shows what happens when the DNS
    server does not know.

    ${dnsLookup}

    ## Opening a connection

    Now the phone has \`203.0.113.10\`, so why not ask for the page right
    away? Packets can drop or arrive out of order on shaky train wifi,
    so both sides open a TCP connection first.

    Think of phoning a friend to read a recipe. You confirm they picked up
    and number each step so they notice if a train tunnel cuts out step
    three. TCP does that for bytes. Both sides learn that the other is
    there and agree on where to start numbering bytes, so either can spot
    lost data.

    The phone sends \`SYN\`, the server replies \`SYN-ACK\`, and the phone
    sends \`ACK\`. Count on your fingers before reading on. Three messages
    cross the link, so how many round trips do you think TCP costs?

    Only 1 round trip. Once the phone
    ${cue("connect", "exchanges SYN and SYN-ACK with the web server")}, it
    sends its next message right along with \`ACK\`. Our rider's clock hits
    200 ms.

    ${tcpHandshake}

    ## Making it private

    The connection is open, yet every byte would cross the train's wifi in
    plain text. Anyone along the way, such as whoever runs that wifi, could
    read the photos or change the page. How do two strangers make a public
    link private?

    Picture handing a letter to a courier in a crowded train car. You check
    their stamped badge to confirm who sent them, then agree on a secret
    code so nearby passengers cannot read a word. The TLS handshake does
    both in one exchange. The phone
    ${cue("secure", "runs a TLS 1.3 handshake with the web server")} so
    both sides agree on secret keys, and the server shows a certificate
    proving it really is \`photos.example\`.

    TLS 1.3 needs 1 round trip, moving our clock to 300 ms. TLS 1.2
    normally needs 2 round trips for a full handshake, which would push
    this first visit to 550 ms.

    ${tlsPrivacy}

    ## Asking for the page

    After 300 ms of polite introductions, the photo server still does not
    know which page the rider wants. Now that the address, connection, and
    encryption are ready, HTTP finally speaks.

    It works like ordering at a bakery counter and timing until the first
    warm roll hits your plate, counting the walk, the order, and the
    baker's prep. The phone
    ${cue("ask", "sends GET / to the server")}. The server
    ${cue("work", "spends 50 ms building the home page")}, then
    ${cue("reply", "returns the first byte of the page to the phone")}.

    Add up the clock before checking the next line. We spent three setup
    trips, one trip on HTTP, and 50 ms of server work. What total do you
    get?

    Four round trips at 100 ms each make 400 ms on the wire, plus 50 ms on
    the server, for 450 ms total. Engineers name this wait time to first
    byte. Only 50 ms of the 450 ms belongs to the server, about a ninth.
    Making the server twice as fast would save just 25 ms.

    > pitfall: Tuning server code before checking network trips is an easy trap. Making a 50 ms server twice as fast saves 25 ms, while skipping three setup trips saves 300 ms.

    ${firstByteBudget}

    ## The second request gets a head start

    The page appears, and seconds later the rider taps a photo. Before
    looking at the clock, predict which of the four steps the phone still
    needs to repeat.

    Only HTTP. The phone remembers \`203.0.113.10\`, and the encrypted TCP
    connection to \`photos.example\` stays open. The phone
    ${cue("reuse", "reuses the open connection to send GET /photo")}, waits
    1 round trip plus 50 ms of server work, and starts showing the photo in
    150 ms instead of 450 ms. Skipping DNS, TCP, and TLS saves 300 ms,
    twelve times what a server twice as fast would save.

    That leaves four clear options for cutting setup waits.

    - **Keep connections open and reuse them.** Pick this as your default for any client that will ask again soon.
    - **Open the connection early.** A page can give the browser a hint, called preconnect, to do the lookup and handshakes ahead of time. Pick this when you know which site the user will need next.
    - **Use fewer domains.** Pick this when a page loads assets from extra hostnames, because each new domain needs its own lookup and handshakes, adding 3 more round trips.
    - **Turn on TLS 1.3.** Pick this when a server still speaks only TLS 1.2, saving 1 round trip on each new connection.

    If the delay comes from distance rather than a slow link like the
    train's, a server closer to the user shortens every trip, which chapter
    4 covers.

    > tradeoff: Each open connection uses some server memory for buffers and state. Keeping connections open speeds up repeat requests, so servers close idle ones after a while.

    ${secondTap}

    ## How Cloudflare saved 434 years a day

    Saving 300 ms for one rider on a train is tidy. What happens when that
    same trick runs across more than 1 trillion requests a day? On 14
    September 2022, Yuchen Wu and Andrew Hauck wrote on the Cloudflare
    engineering blog about replacing the proxy in front of their customers'
    sites.

    Think of a proxy like a hotel front desk that greets guests in the
    lobby and walks to the back office only when needed. Cloudflare's proxy
    sits between users and a customer's own server, the origin, passing
    requests on.

    Their old proxy ran on NGINX as separate worker processes, each with
    its own private set of open connections. More workers spread
    connections over more sets, so a request on one worker often missed an
    open connection in another, lowering reuse.

    Cloudflare built a new proxy, Pingora, in Rust. Its threads share one
    set of open connections. Time to first byte fell 5 ms at the median and
    80 ms at the 95th percentile. The old proxy already handled requests in
    under 1 ms, so faster code did not cause the drop. Fewer TCP and TLS
    handshakes did. Across all customers, new connections per second fell
    to one third of the old number.

    One major customer went from reusing a connection on 87.1% of requests
    to 99.92%. That looks like a small step, from very good to slightly
    better, until you count what is left over. Picture 10,000 requests.
    Roughly how many new connections does each rate open?

    By our own rough arithmetic, the old rate opens 1,290 and the new one
    opens 8. That fits the post, which says new connections to this
    customer's origin dropped by a factor of 160. Add up the handshakes that
    nobody waits for anymore, across all customers and users, and the post
    puts the saving at 434 years a day. Spread over a trillion requests,
    that is only about 14 ms each, again by our own rough arithmetic. Our
    rider would never notice 14 ms, yet a trillion of them add up to
    centuries.

    ${pingoraPool}

    ## When a step fails

    Trains go through tunnels, and teams forget renewal dates. Each step
    you just met can break in its own way, so what does the rider see when
    one does?

    - **DNS gives no answer.** The browser says it cannot find the site, although \`photos.example\` is healthy. Run more than one DNS server.
    - **A handshake packet gets lost.** When a choppy link drops \`SYN\`, the phone waits about 1 second before sending \`SYN\` again, so the page feels stuck and then loads. Reusing connections leaves fewer handshakes to lose.
    - **The certificate has expired.** The browser shows a full-page security warning, making a healthy server look dangerous. Renew certificates automatically and alert well before they expire.
    - **The server closes an idle connection just as the phone sends a request.** The client opens a new connection and tries again. Retrying a page read is safe, yet a payment might run twice, so chapter 5 returns to safe retries.

    ${stepFailures}

    ## In a design review

    Before a team signs off on a web app, bring five questions about the
    path from URL to first byte.

    1. How many round trips happen before the first byte on a cold visit?
    2. Which extra domains does the page talk to, and can we merge them?
    3. Where do clients, proxies, and origins share open connections?
    4. Does the server speak TLS 1.3, and what renews certificates before expiry?
    5. Which takes more of the wait, the network trips or the server work?

    Say the trade-off out loud. Keeping connections open saves hundreds of
    milliseconds and cuts handshake load, yet every open connection uses
    server memory, so pair reuse with idle timeouts and safe retry rules.

    For \`photos.example\`, the plan is clear. Serve pages, photos, and
    fonts from \`photos.example\` instead of adding \`fonts.example\`, turn
    on TLS 1.3 with automatic renewal, run redundant DNS servers, and keep
    connections open with an idle timeout. Our rider on the train still
    waits 450 ms on the first tap over that 100 ms link, then opens photo
    after photo in 150 ms each while the train rolls on.

    ${reviewDomains}
  `,
  quiz: [
    {
      kind: "order",
      prompt: "Put these six steps in order, from looking up the address to receiving the first byte of the response.",
      items: [
        "Look up the domain's IP address with DNS",
        "Complete the TCP handshake to open a connection",
        "Run the TLS handshake to check the certificate and set keys",
        "Send the HTTP request over the encrypted connection",
        "Wait while the server builds the response",
        "Receive the first byte of the response on the client",
      ],
      explain: "The client resolves the IP address with DNS, opens TCP, secures the link with TLS, sends the HTTP request, waits for server work, and receives the first byte.",
    },
    {
      kind: "choice",
      prompt: "A user already loaded a product page and taps a second link on the same site over an open connection. Which steps does that second request skip?",
      options: [
        { text: "DNS lookup, the TCP handshake, and the TLS handshake", correct: true },
        { text: "DNS lookup and the TCP handshake, while repeating TLS", why: "TLS keys stay active on the open connection, so the client skips DNS, TCP, and TLS together." },
        { text: "The TCP and TLS handshakes, while repeating DNS lookup", why: "The client already has the open connection and remembers the IP address, so it does not ask DNS again." },
      ],
      explain: "Reusing an open connection lets the browser send the HTTP request right away, skipping DNS, TCP, and TLS.",
      replay: "reuse",
    },
    {
      kind: "choice",
      prompt: "You are estimating time to first byte for a fresh visit to a store running TLS 1.3. Each round trip takes 80 ms and the server needs 40 ms of work. Which estimate belongs in your design doc?",
      options: [
        { text: "360 ms", correct: true },
        { text: "120 ms", why: "120 ms counts only 1 round trip plus 40 ms of server work, which matches a reused connection rather than a fresh visit." },
        { text: "280 ms", why: "280 ms counts only 3 round trips plus 40 ms, leaving out one of the four round trips for DNS, TCP, TLS 1.3, and HTTP." },
      ],
      explain: "A fresh visit with TLS 1.3 takes 4 round trips at 80 ms each, 320 ms, plus 40 ms of server work for 360 ms total.",
    },
    {
      kind: "choice",
      prompt: "A team wants the first page load faster for visitors on 100 ms links, while the server takes 30 ms to render. Which change would you ship first to save the most time?",
      options: [
        { text: "Move the server from TLS 1.2 to TLS 1.3, saving one full round trip", correct: true },
        { text: "Cut the server render time in half, saving 15 ms on every response", why: "Halving 30 ms of server work saves only 15 ms, whereas moving from TLS 1.2 to TLS 1.3 saves a full 100 ms round trip." },
        { text: "Move the app onto a faster disk, speeding up template reads locally", why: "All server work combined is only 30 ms, so faster local disk reads cannot save anywhere near a 100 ms round trip." },
      ],
      explain: "Moving from TLS 1.2 to TLS 1.3 removes a full 100 ms handshake trip, beating a 15 ms server speedup by more than six times.",
    },
    {
      kind: "choice",
      prompt: "A documentation page loads its icon font from a second domain on every first visit. Which change removes the most waiting?",
      options: [
        { text: "Serve the icon font from the page's own domain so it reuses the open connection", correct: true },
        { text: "Shrink the icon font file size so the transfer finishes faster after handshakes", why: "A smaller file still waits behind three full setup round trips for DNS, TCP, and TLS to the second domain." },
        { text: "Put the font domain behind faster servers so each file read takes less CPU time", why: "Faster origin servers shave milliseconds of server work, not the three setup round trips a second domain requires." },
      ],
      explain: "Serving the font from the same domain avoids a separate DNS lookup, TCP handshake, and TLS handshake, cutting three round trips.",
    },
    {
      kind: "choice",
      prompt: "Your billing service calls a payment company's API many times a second and opens a new connection for every call. What would you change first?",
      options: [
        { text: "Reuse a shared set of open connections so requests skip repeated handshakes", correct: true },
        { text: "Give each worker process its own private pool so threads never share memory", why: "Splitting connections into private per-process sets lowers reuse and forces more fresh TCP and TLS handshakes." },
        { text: "Add faster CPUs to the caller so each fresh connection finishes setup faster", why: "Extra CPU does not remove the network round trips required by TCP and TLS handshakes on every new connection." },
      ],
      explain: "Sharing a pool of open connections removes repeated TCP and TLS handshakes on every call to the payment API.",
    },
    {
      kind: "choice",
      prompt: "Why did sharing connections between threads cut handshakes at Cloudflare?",
      options: [
        { text: "Any thread could reuse an open connection to an origin instead of opening its own", correct: true },
        { text: "Rust threads ran the TCP and TLS handshake math faster than separate worker processes", why: "Cloudflare's old proxy already handled requests in under 1 ms, so faster proxy code did not cut wait time." },
        { text: "Shared pools removed the need for TLS certificates on connections to customer origins", why: "A new TLS connection still needs a certificate. Sharing one pool did not change the handshake, it made new connections rarer." },
      ],
      explain: "NGINX isolated connections per worker process, whereas Pingora let all threads share one pool, raising reuse and cutting new handshakes.",
    },
    {
      kind: "choice",
      prompt: "Users report a full-page security warning on your site while health checks and server CPU look normal. What do you check first?",
      options: [
        { text: "The TLS certificate's expiry date, since an expired cert triggers browser warnings", correct: true },
        { text: "The DNS server's response time, since slow lookups cause browsers to block pages", why: "A DNS failure makes the browser say it cannot find the site rather than showing a security warning." },
        { text: "The web server's idle timeout, since closed connections show full-page warnings", why: "When an idle connection closes, the browser opens a fresh connection and retries instead of showing a security warning." },
      ],
      explain: "An expired TLS certificate makes a healthy server trigger a full-page browser security warning.",
    },
  ],
})
