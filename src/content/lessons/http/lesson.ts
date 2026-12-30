import { defineLesson, defineScene, figure, md } from "@/content/author"

const twoFrozenScreens = figure({
  a: { kind: "mobile", label: "Never arrived", at: [0, 0] },
  s1: { kind: "server", label: "Ticket server", at: [3, 0] },
  b: { kind: "mobile", label: "Reply lost", at: [0, 2] },
  s2: { kind: "server", label: "Ticket server", at: [3, 2] },
}, "A lost request and a lost reply show the exact same frozen screen on Grandpa's phone, but the server knows two very different truths.", (s) => [
  s.send("a", "s1", "lost", "error"),
  s.send("b", "s2", "order 7"),
  s.note("a", "frozen screen"),
  s.note("b", "frozen screen"),
  s.note("s1", "no order"),
  s.note("s2", "order saved"),
])

const requestResponse = figure({
  phone: { kind: "mobile", label: "Request", at: [0, 0] },
  server: { kind: "server", label: "Response", at: [3, 0] },
}, "The phone says what it wants and where to find it. The server answers with a status code first, then the file.", (s) => [
  s.send("phone", "server", "GET /poster.jpg"),
  s.note("phone", "method and path"),
  s.note("server", "200, the file"),
])

const http3Streams = figure({
  poster: { kind: "storage", label: "Poster", at: [3, 0] },
  plan: { kind: "storage", label: "Seating map", at: [3, 2] },
  phone: { kind: "mobile", label: "Phone", at: [0, 1] },
}, "Over HTTP/3, each file travels on its own QUIC stream, so a lost poster packet never stalls the seating map.", (s) => [
  s.send("poster", "phone", "1 packet lost", "error"),
  s.send("plan", "phone", "arrives", "data"),
  s.note("poster", "waits for repair"),
  s.note("plan", "no wait"),
])

const posterCache = figure({
  phone: { kind: "mobile", label: "Phone", at: [0, 1] },
  cache: { kind: "cache", label: "Its own copy", at: [3, 0] },
  server: { kind: "server", label: "Ticket server", at: [3, 2] },
}, "For the first day, the browser skips the network. After a day, an ETag check confirms the poster still matches without resending 500 KB.", (s) => [
  s.send("phone", "cache", "within a day", "data"),
  s.send("phone", "server", "after a day"),
  s.note("cache", "0 trips"),
  s.note("server", "304, no body"),
])

const statusFamilies = figure({
  two: { kind: "server", label: "2xx", at: [0, 0] },
  three: { kind: "server", label: "3xx", at: [3, 0] },
  four: { kind: "mobile", label: "4xx", at: [0, 2] },
  five: { kind: "server", label: "5xx", at: [3, 2] },
}, "The first digit of a status code tells you whether the request worked, where to look next, or which side should act.", (s) => [
  s.note("two", "it worked"),
  s.note("three", "look elsewhere"),
  s.note("four", "fix the request"),
  s.note("five", "try later"),
])

const idempotencyKey = figure({
  phone: { kind: "mobile", label: "Two taps", at: [0, 1] },
  plain: { kind: "server", label: "No order id", at: [3, 0] },
  keyed: { kind: "server", label: "Same order id", at: [3, 2] },
}, "Without an order id, two identical POST requests book four tickets. With an idempotency key, the server recognizes the repeat and keeps it at two.", (s) => [
  s.send("phone", "plain", "POST, POST", "error"),
  s.send("phone", "keyed", "POST, POST", "data"),
  s.note("plain", "4 tickets"),
  s.note("keyed", "2 tickets"),
])

const facebookQuic = figure({
  app: { kind: "mobile", label: "Facebook app", at: [0, 1] },
  text: { kind: "service", label: "Feed text", at: [3, 0] },
  media: { kind: "storage", label: "Photos and video", at: [3, 2] },
}, "Faster News Feed text over HTTP/3 tripped TCP-tuned limits inside the Facebook app, pushing too many image and video requests onto TCP at once.", (s) => [
  s.send("app", "text", "HTTP/3, faster", "data"),
  s.send("app", "media", "too many", "error"),
  s.note("text", "20% lower tail"),
  s.note("media", "more errors"),
])

const versionedPoster = figure({
  old: { kind: "mobile", label: "Old page", at: [0, 0] },
  v1: { kind: "storage", label: "poster-v1.jpg", at: [3, 0] },
  fresh: { kind: "mobile", label: "New page", at: [0, 2] },
  v2: { kind: "storage", label: "poster-v2.jpg", at: [3, 2] },
}, "Giving each poster release a new file name lets browsers keep images for a full day while still fetching updates as soon as the page links to the new address.", (s) => [
  s.send("old", "v1"),
  s.send("fresh", "v2"),
  s.note("v1", "kept for a day"),
  s.note("v2", "new name"),
])

const ticketSitePlan = figure({
  phone: { kind: "mobile", label: "Grandpa's phone", at: [0, 1] },
  edge: { kind: "lb", label: "Load balancer", at: [3, 1] },
  app: { kind: "server", label: "Ticket server", at: [6, 1] },
}, "The load balancer speaks HTTP/3 and HTTP/2 to Grandpa's phone on the bus, while the ticket server checks order ids so a second tap never double-books his seats.", (s) => [
  s.send("phone", "edge", "HTTP/3 or 2", "data"),
  s.send("edge", "app", "HTTP/1.1"),
  s.note("phone", "2 tickets"),
  s.note("app", "checks order id"),
])

const scene = defineScene({
  phone: { kind: "mobile", label: "Grandpa's phone", at: [0, 2] },
  server: { kind: "server", label: "Ticket server", at: [5, 2] },
}).steps((s) => ({
  page: s.step(
    "Grandpa's phone requests the main page, and the ticket server replies with 200 and the HTML.",
    s.send("phone", "server", "GET /", "request"),
    s.send("server", "phone", "200, the page", "response"),
    s.note("phone", "needs 3 more files"),
  ),
  css: s.step(
    "Over HTTP/1.1, Grandpa's phone fetches the style sheet first, spending 100 ms for the first of three files.",
    s.send("phone", "server", "GET style", "request"),
    s.send("server", "phone", "200", "response"),
    s.note("phone", "100 ms, 1 of 3"),
  ),
  poster: s.step(
    "Still on HTTP/1.1, Grandpa's phone requests the poster next, bringing the wait to 200 ms.",
    s.send("phone", "server", "GET poster", "request"),
    s.send("server", "phone", "200", "response"),
    s.note("phone", "200 ms, 2 of 3"),
  ),
  map: s.step(
    "Finally over HTTP/1.1, Grandpa's phone asks for the seating map, finishing all three files in 300 ms.",
    s.send("phone", "server", "GET map", "request"),
    s.send("server", "phone", "200", "response"),
    s.note("phone", "300 ms, 3 of 3"),
  ),
  together: s.step(
    "Over HTTP/2, Grandpa's phone sends all three requests together on one connection and receives all three files in 100 ms.",
    s.send("phone", "server", "all 3 GETs", "request"),
    s.send("server", "phone", "all 3 files", "response"),
    s.note("phone", "100 ms, 3 of 3"),
  ),
  saved: s.step(
    "Within the one-day cache window, Grandpa's phone reuses its saved poster with zero round trips.",
    s.focus("phone"),
    s.note("phone", "poster kept, 0 trips"),
  ),
  check: s.step(
    "After a day, Grandpa's phone checks the poster's ETag, and the server answers 304 with no body.",
    s.send("phone", "server", "still abc?", "request"),
    s.send("server", "phone", "304, no body", "response"),
    s.note("phone", "keeps its copy"),
  ),
  buy: s.step(
    "Grandpa taps Buy and the server saves order 7, yet the reply vanishes on the bus wifi.",
    s.send("phone", "server", "POST /orders", "request"),
    s.send("server", "phone", "reply lost", "error"),
    s.note("phone", "did it work?"),
    s.note("server", "order 7 saved"),
  ),
  retry: s.step(
    "Grandpa's phone retries POST with the same order id, so the server creates nothing new and returns order 7.",
    s.send("phone", "server", "POST, same id", "request"),
    s.send("server", "phone", "200, order 7", "response"),
    s.note("server", "still one order"),
  ),
}))

export default defineLesson({
  title: "HTTP",
  summary: "See which requests are safe to repeat, what status codes and caching headers say, what HTTP/2 and HTTP/3 fix, and what surprised Facebook.",
  track: "network",
  order: 4,
  tags: [
    "HTTP",
    "methods",
    "status codes",
    "Cache-Control",
    "ETag",
    "HTTP/2",
    "HTTP/3",
  ],
  sources: [
    {
      use: "link",
      title: "Facebook engineering: How Facebook is bringing QUIC to billions",
      url: "https://engineering.fb.com/2020/10/21/networking-traffic/how-facebook-is-bringing-quic-to-billions/",
    },
    {
      use: "link",
      title: "RFC 9110: HTTP semantics",
      url: "https://www.rfc-editor.org/rfc/rfc9110.html",
    },
    {
      use: "link",
      title: "MDN: HTTP response status codes",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status",
    },
    {
      use: "link",
      title: "MDN: HTTP caching",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching",
    },
    {
      use: "link",
      title: "High Performance Browser Networking: HTTP/2",
      url: "https://hpbn.co/http2/",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## Should he tap Buy again?

    Your grandfather is riding the crosstown bus, buying two tickets for
    Friday's jazz night on \`tickets.example\`. He picks two aisle seats,
    taps Buy, and watches the screen freeze as the bus rumbles under an
    overpass.

    Two opposite truths fit that frozen screen. Maybe his request vanished
    before reaching your server, so he owns nothing. Or maybe your server
    saved his order, and the reply got lost on the way back to the bus.

    From his seat, both look identical. Tap again and he might own 4
    tickets, turning date night into an unplanned quartet. Walk away and he
    might own none. HTTP has an answer, and this lesson builds up to it.

    ${twoFrozenScreens}

    ## What a request says

    Rewind a minute to when Grandpa opened \`tickets.example\` on the bus
    wifi. Each round trip takes 100 ms, as in lesson 3.1. We ignore the
    server's own work time throughout this lesson so the timing stays
    clear.

    Every HTTP request has a method naming what to do, a path naming what
    to act on, headers with extra details, and sometimes a body such as an
    order form. Your server replies with a status code, headers, and a
    body.

    Four header groups matter in almost every system design.

    - **Host.** Names which site the browser wants, since one server can hold many.
    - **Content-Type.** Says what kind of data fills the body, such as HTML, JSON, or a JPEG.
    - **Authorization or Cookie.** Tells the server who is asking.
    - **Cache-Control and ETag.** Say whether the browser may keep a copy, and how to check that copy later.

    HTTP is stateless, so your server forgets Grandpa the instant it
    answers. It is like a movie theater usher who cannot remember faces, so
    you show your ticket stub after every snack run. The cookie is that
    stub. His browser sends it with every request to remind your server who
    he is.

    ${requestResponse}

    ## Three files, three ways to wait

    The page arrives, and his browser sees that it needs 3 more files. They
    are a style sheet, a poster, and a seating map, and each takes 1 round
    trip on an open connection.

    HTTP/1.1 runs one request at a time on each connection. First his phone
    ${cue("css", "fetches the style sheet")}, next it
    ${cue("poster", "requests the poster")}, and last it
    ${cue("map", "gets the seating map")}, spending 300 ms across 3 trips
    in a row. Browsers cope by opening about 6 connections per site, but
    each one pays for its own handshakes, as lesson 3.1 showed.

    HTTP/2 runs many requests at once over one TCP connection, so all three
    can leave together. Do the math before you read on. How long does
    Grandpa wait now?

    Just 100 ms, since his phone
    ${cue("together", "sends all three requests at once over HTTP/2")}.

    Lesson 3.3 showed the catch. TCP delivers bytes strictly in order, so
    one lost packet makes all 3 files wait, even the two that lost nothing.

    Picture a bowling alley. With HTTP/1.1, you wait for each ball to come
    back before you roll the next. With HTTP/2, you roll three down one
    lane, but if the first gets stuck, the others stop behind it. HTTP/3
    gives each ball its own lane.

    HTTP/3 runs over QUIC on UDP. Each file gets its own stream, so a lost
    poster packet delays only the poster while the seating map arrives.
    QUIC also joins the connection and encryption handshakes into 1 round
    trip, where TCP and TLS 1.3 take 2.

    - **HTTP/1.1.** Fine for a simple API between your own servers that sends one request at a time, and as the fallback everything understands.
    - **HTTP/2.** The default for a website or app with many small requests.
    - **HTTP/3.** Turn it on for people on phones and shaky networks, usually with a switch in your CDN or load balancer. Keep HTTP/2 on for networks that block UDP.

    A browser usually learns that your site speaks HTTP/3 from a header
    called \`Alt-Svc\` on an earlier reply. That is why a first visit often
    starts on HTTP/2.

    ${http3Streams}

    ## Do not send the poster twice

    Tomorrow, Grandpa opens \`tickets.example\` again. The poster is 500
    KB. Why make the bus wifi carry the same 500 KB twice?

    It does not have to. Send \`Cache-Control: max-age=86400\` with the
    poster, and his browser may reuse its copy for 86,400 seconds, which is
    one day. So if he comes back twelve hours later, how many round trips
    do you think the poster costs?

    Zero. While that day holds,
    ${cue("saved", "his phone reuses its saved poster with no network trip")}.

    After a day, the ETag takes over. An ETag is a short tag your server
    gives each version of a file, much like the edition number on a travel
    guide. You ask the bookshop whether the third edition is still the
    latest. If they say yes, you keep the one on your shelf and carry
    nothing home.

    His browser
    ${cue("check", "asks whether the poster is still version abc")}, and
    your server replies \`304 Not Modified\` with no body. That takes 1
    round trip and almost no data, in place of 500 KB.

    His order page is different, because it is private and it changes. Send
    \`Cache-Control: no-store\` with it, so nobody keeps a copy. Chapter 7
    goes deeper into caching.

    > pitfall: \`no-cache\` does not mean "do not keep it". It means "ask me before you reuse your copy". \`no-store\` is the header that forbids keeping a copy.

    ${posterCache}

    ## What the number means

    Every response starts with a 3-digit status code, and the first digit
    acts like a referee's hand signal across the field, telling you who
    should act next.

    - **2xx.** It worked. You get \`200 OK\` for reads and \`201 Created\` for a new order.
    - **3xx.** Look elsewhere or use your copy. Send \`301\` for a permanent move and \`304\` for Grandpa's poster.
    - **4xx.** The request is wrong, so repeating it will not help. Send \`400\` for a bad request, \`401\` to log in first, \`403\` when the server refuses access, and \`404\` when nothing matches. Code \`429\` is the exception, meaning too many requests, so slow down and try later.
    - **5xx.** The server side failed, so trying later may work. Watch for \`500\` on a bug or crash, \`502\` and \`504\` when a load balancer gets a bad reply or no reply from a server behind it, and \`503\` when a server is overloaded or down.

    > note: Code 401 is named Unauthorized, but it is really about logging in. Send 401 when you do not know who is asking, and 403 when you know and still say no.

    Your turn to pick a code. While Grandpa was typing his card number,
    someone else bought the last two seats. His request is well formed, but
    the seats are gone. Which code fits?

    Return \`409 Conflict\`. His request made sense, but it clashes with
    how things stand now.

    ${statusFamilies}

    ## Which requests are safe to repeat?

    Back to Grandpa's frozen screen. HTTP has two words that help him. A
    method is safe if it only reads. It is idempotent if doing it twice
    leaves the server the same as doing it once.

    Think of pressing an elevator button that is already lit. You can jab
    it five times while watching the floor numbers creep down, and you
    still summon one elevator.

    Test your instinct. Grandpa deletes a parking pass, the bus hits a dead
    zone, and his phone sends \`DELETE\` again. Does that second request
    change the server's state?

    No, the pass stays gone even when the second reply is \`404\`.

    - **GET.** Reads data. Repeat freely.
    - **PUT.** Replaces a thing with your version, such as setting his seat to 12. Twice ends the same as once.
    - **DELETE.** Removes a thing. Twice leaves it gone, even if the second reply is \`404\`.
    - **POST.** Creates or triggers something new. Twice may mean two orders, so browsers will not quietly repeat it.

    Now we can answer Grandpa. On his first tap, his phone
    ${cue("buy", "sent POST /orders and lost the reply")}, while your
    server saved order 7. Because \`POST\` is not idempotent, a plain retry
    books two extra seats.

    So you design around it. The page gives his order an id before he taps
    and sends that same id with every try. When he taps again, his phone
    ${cue("retry", "sends POST with the same order id")}. Your server spots
    the id, creates nothing new, and returns order 7. That id is an
    idempotency key, which lesson 5.6 builds. So yes, he can tap again,
    because you designed it that way.

    ${idempotencyKey}

    ## When faster requests made News Feed slower

    You met Facebook in lessons 2.1 and 2.3. Its move to HTTP/3 shows how
    speeding up one part of an app can trip another. Two of its engineers,
    Matt Joras and Yang Chi, told the story on the company's engineering
    blog on 21 October 2020.

    By then, more than 75% of Facebook's internet traffic used QUIC and
    HTTP/3, running on QUIC code the company wrote itself. The engineers
    had tried it on internal traffic first, then as an experiment in the
    Facebook app.

    In the app, they started with small requests whose answers keep
    changing, such as the text of News Feed. Images and video stayed on
    TCP. Compared with HTTP/2, the moved requests had 6% fewer errors and
    5% smaller response headers. Tail latency, the wait for the slowest
    requests from lesson 1.2, dropped 20%.

    Then came the surprise. Errors rose for the images and videos still on
    TCP, and News Feed took longer to load. Can you see how faster text
    could do that?

    The app timed the text to judge how many images and videos to ask for
    next. Engineers had tuned those limits for TCP. When the text came back
    faster, the app got overconfident and asked for too much at once.

    Later, they moved images and video to QUIC too. The rate of video
    stalls fell 20%, and errors on video requests fell 8%. The time between
    buffering pauses improved by up to 22%, depending on the platform. The
    gains were largest on poorer networks. Some settings tuned for TCP had
    to change again, because the app sometimes overestimated the bandwidth
    and picked a video quality that was too high.

    A faster protocol changes how the rest of your app behaves. Roll it out
    to a small share of users, and watch numbers you did not mean to
    change.

    ${facebookQuic}

    ## When it goes wrong

    Here is what breaks on real networks, what users see, and how you
    design for it.

    - **The server overloads and answers 503.** Every phone retries at once and buries it, so users see errors long after the first problem has passed. Send \`Retry-After\`, make clients wait longer after each try, and stop after a few.
    - **A new poster hides behind the cache.** People see yesterday's poster for a day because \`max-age\` said so. Give each version its own file name, such as \`poster-v2.jpg\`, and give the page a short life or \`no-cache\`.
    - **A network blocks UDP.** HTTP/3 cannot connect, but users should notice nothing. Keep HTTP/2 on so browsers fall back to it.

    > tradeoff: Retries hide small failures from your users, but they add work to a server that is already struggling. Allow a few, spread them out, then show an honest error.

    ${versionedPoster}

    ## In a design review

    Bring four questions to your review.

    1. Which endpoints change state, and do they require an idempotency key?
    2. Which files get a long \`max-age\` with versioned names, and which need \`no-store\`?
    3. Do our status codes tell callers whether to fix the request or retry later?
    4. Are HTTP/2 and HTTP/3 both on at the load balancer, and what nearby metrics will we watch during rollout?

    Say the trade-off out loud. A long cache life is fast and cheap, but
    slow to change, as with the DNS TTL in lesson 3.2.

    For \`tickets.example\`, put HTTP/3 and HTTP/2 on the load balancer,
    and plain HTTP/1.1 behind it to your ticket server. Cache versioned
    files like \`poster-v2.jpg\` for a day with \`ETag\` checks after, mark
    order pages \`no-store\`, send \`Retry-After\` under load, and require
    an idempotency key on \`POST /orders\`. Back on the bus, Grandpa taps
    Buy again, gets order 7 right back, and enjoys Friday's jazz night with
    exactly two tickets.

    ${ticketSitePlan}
  `,
  quiz: [
    {
      kind: "order",
      prompt: "Put these five steps in order for what happens when a browser reopens a page whose image has passed its max-age and has an ETag.",
      items: [
        "The saved copy passes its max-age",
        "The browser sends a request with the saved ETag",
        "The server compares the ETag with the current image",
        "The server replies 304 Not Modified with no body",
        "The browser shows its saved copy",
      ],
      explain: "Once max-age expires, the browser asks the server to verify the ETag. When the file still matches, a 304 reply skips sending the body and lets the browser reuse its saved copy.",
    },
    {
      kind: "choice",
      prompt: "A shipping app loses the reply to a PUT request that sets a customer's street address to a new value. What should the app do next?",
      options: [
        { text: "Send the exact same PUT request again", correct: true },
        { text: "Ask support to undo the address first", why: "PUT replaces the address with the value you send, so repeating it never creates a duplicate record that needs manual cleanup." },
        { text: "Resend the new address using a POST", why: "Switching to POST makes retries less safe, because POST creates new entries rather than replacing an existing field." },
      ],
      explain: "PUT is idempotent. Sending the same replacement address twice leaves the customer's record in the same state as sending it once.",
    },
    {
      kind: "choice",
      prompt: "A mobile app automatically retries every request that times out. Which request could cause harm if the app sends it twice?",
      options: [
        { text: "A POST request that adds a new comment", correct: true },
        { text: "A GET request that loads the comments", why: "GET only reads data and changes nothing on the server, so repeating it after a timeout is always safe." },
        { text: "A DELETE request for a single comment", why: "DELETE is idempotent. Once the comment is gone, a second DELETE leaves it gone even if the server replies 404." },
      ],
      explain: "POST is not idempotent on its own, so retrying it automatically can publish duplicate comments unless the endpoint uses an idempotency key.",
      replay: "retry",
    },
    {
      kind: "choice",
      prompt: "An analytics API gets a request for a payroll report from a logged-in employee who has no permission to view it. Which status code should the server return?",
      options: [
        { text: "403 Forbidden", correct: true },
        { text: "401 Unauthorized", why: "Use 401 when the caller has not logged in yet. Here the server already knows which employee is asking." },
        { text: "500 Server Error", why: "Nothing crashed on the server. A 5xx code tells the client to retry later, while this request will keep failing without permission." },
      ],
      explain: "The server knows who is asking and refuses access, which is what 403 means. Repeating the same request will not fix it.",
    },
    {
      kind: "choice",
      prompt: "A dashboard loads 40 small status icons from one server over HTTP/1.1. Which change cuts the wait the most?",
      options: [
        { text: "Turn on HTTP/2 on the server", correct: true },
        { text: "Move the server to a faster CPU", why: "The delay comes from requests waiting in line on the network, not from the server running out of CPU." },
        { text: "Give the icons much shorter names", why: "Shorter file names save only a few bytes per header and still leave 40 requests queuing over HTTP/1.1." },
      ],
      explain: "HTTP/2 sends all 40 requests at once over one connection. Over HTTP/1.1 they wait in line for about 6 connections.",
    },
    {
      kind: "choice",
      prompt: "A news site runs on HTTP/2, and riders on trains report that every part of the page freezes together during brief signal drops. Which change helps most, and why?",
      options: [
        { text: "Enable HTTP/3 so a lost packet stalls only its own file", correct: true },
        { text: "Drop to HTTP/1.1 so every request skips packet numbering", why: "HTTP/1.1 still runs on TCP, which numbers packets and stalls on loss, and it can no longer run many requests at once on one connection." },
        { text: "Raise max-age so active TCP packets never drop on trains", why: "Caching helps repeat visits, but it cannot prevent packet loss or head-of-line blocking on a fresh page load." },
      ],
      explain: "HTTP/2 puts every file on one TCP connection, so one dropped packet blocks every file on the page. HTTP/3 puts each file on its own QUIC stream.",
    },
    {
      kind: "choice",
      prompt: "You plan to replace a company logo that browsers may cache for a year. How do you make sure visitors see the new logo right away?",
      options: [
        { text: "Publish the new logo under a new file name", correct: true },
        { text: "Overwrite the file under the same file name", why: "Browsers holding a year-long max-age will not ask the server about that file name until the year runs out." },
        { text: "Turn on HTTP/3 at the load balancer first", why: "HTTP/3 speeds up network transfers, but browsers still obey Cache-Control and reuse the old cached logo." },
      ],
      explain: "Giving the new logo a fresh versioned file name makes the page request a new address, bypassing the old cached copy right away.",
    },
    {
      kind: "choice",
      prompt: "Why did Facebook's image and video errors rise when only News Feed text moved to HTTP/3?",
      options: [
        { text: "Faster text led TCP-tuned limits to fetch too much media at once", correct: true },
        { text: "QUIC headers dropped image addresses during mobile network switches", why: "Images and video still ran over TCP at that step, and the errors came from the app asking for too much at once." },
        { text: "Browsers blocked TCP image connections while HTTP/3 sent the text", why: "The Facebook app used both protocols together, and errors rose because faster text made the app ask for too much at once." },
      ],
      explain: "The app timed News Feed text to decide how many images and videos to fetch next. Engineers had tuned those limits for TCP, so faster text made the app ask for too much at once.",
    },
  ],
})
