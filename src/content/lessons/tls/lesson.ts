import { defineLesson, defineScene, figure, md } from "@/content/author"

const plainWifi = figure({
  laptop: { kind: "client", label: "Laptop", at: [0, 0] },
  wifi: { kind: "internet", label: "Free wifi", at: [3, 0] },
  server: { kind: "server", label: "Studio server", at: [3, 2] },
}, "Over plain HTTP, every packet from your cousin's laptop crosses the stranger's wifi box in readable text.", (s) => [
  s.send("laptop", "wifi", "password", "error"),
  s.send("wifi", "server", "password", "error"),
  s.note("wifi", "reads it all"),
])

const threePromises = figure({
  laptop: { kind: "client", label: "Laptop", at: [0, 0] },
  server: { kind: "server", label: "Studio", at: [3, 0] },
}, "HTTPS sends HTTP inside TLS so traffic stays private and intact while the laptop confirms who is on the other end.", (s) => [
  s.send("laptop", "server", "HTTPS", "data"),
  s.note("laptop", "private, intact"),
  s.note("server", "the real one"),
])

const certificateTrust = figure({
  ca: { kind: "service", label: "Trusted signer", at: [0, 0] },
  server: { kind: "server", label: "Studio server", at: [3, 0] },
  laptop: { kind: "client", label: "Laptop", at: [3, 2] },
}, "After checking that you control the domain, a trusted certificate authority signs your certificate so browsers can verify your server.", (s) => [
  s.send("ca", "server", "signs cert", "data"),
  s.send("server", "laptop", "shows cert"),
  s.note("ca", "checks the domain"),
])

const tlsHandshake = figure({
  laptop: { kind: "client", label: "Laptop", at: [0, 1] },
  tcp: { kind: "server", label: "TCP", at: [3, 0] },
  tls: { kind: "server", label: "TLS 1.3", at: [3, 2] },
}, "After TCP connects on trip 1, TLS 1.3 trades key shares and server proof in one extra round trip.", (s) => [
  s.send("laptop", "tcp", "trip 1"),
  s.send("laptop", "tls", "trip 2", "data"),
  s.note("tcp", "connected"),
  s.note("tls", "keys and proof"),
])

const tamperCheck = figure({
  good: { kind: "server", label: "Real server", at: [0, 0] },
  a: { kind: "client", label: "Laptop", at: [3, 0] },
  bad: { kind: "internet", label: "Changed on the way", at: [0, 2] },
  b: { kind: "client", label: "Laptop", at: [3, 2] },
}, "Each encrypted chunk carries a check value made with the shared key, so any change in transit makes the laptop drop the connection.", (s) => [
  s.send("good", "a", "check passes", "data"),
  s.send("bad", "b", "check fails", "error"),
  s.note("a", "shows the page"),
  s.note("b", "drops it"),
])

const whereTlsEnds = figure({
  lb: { kind: "lb", label: "Load balancer", at: [0, 1] },
  plain: { kind: "server", label: "Plain HTTP", at: [3, 0] },
  enc: { kind: "server", label: "TLS again", at: [3, 2] },
}, "Ending TLS at the load balancer keeps routing simple, but plain HTTP behind it leaves sensitive requests readable inside your network.", (s) => [
  s.send("lb", "plain", "readable", "error"),
  s.send("lb", "enc", "scrambled", "data"),
  s.note("lb", "TLS ends here"),
])

const bazelExpiry = figure({
  old: { kind: "dns", label: "Old name removed", at: [0, 0] },
  renew: { kind: "worker", label: "Renewal", at: [3, 0] },
  site: { kind: "server", label: "Download site", at: [0, 2] },
  builds: { kind: "client", label: "Builds", at: [3, 2] },
}, "Deleting one unused DNS name broke automatic renewal without an alert, and the download site ran with an expired certificate for 13 hours.", (s) => [
  s.send("old", "renew", "fails", "error"),
  s.send("site", "builds", "expired", "error"),
  s.note("renew", "no alert sent"),
  s.note("builds", "down 13 hours"),
])

const hstsUpgrade = figure({
  first: { kind: "client", label: "Types http://", at: [0, 0] },
  plain: { kind: "internet", label: "Wifi", at: [3, 0] },
  later: { kind: "client", label: "After HSTS", at: [0, 2] },
  safe: { kind: "server", label: "Studio server", at: [3, 2] },
}, "A plain http:// request lets the wifi owner catch the redirect, while HSTS makes the browser switch to HTTPS on its own.", (s) => [
  s.send("first", "plain", "plain", "error"),
  s.send("later", "safe", "HTTPS", "data"),
  s.note("plain", "can catch it"),
  s.note("later", "HTTPS by itself"),
])

const studioTlsPlan = figure({
  laptop: { kind: "client", label: "Cousin's laptop", at: [0, 1] },
  edge: { kind: "lb", label: "Load balancer", at: [3, 1] },
  app: { kind: "server", label: "Studio server", at: [6, 1] },
}, "The load balancer runs TLS 1.3 with automatic renewal at the edge, then encrypts traffic again on the hop to the studio server.", (s) => [
  s.send("laptop", "edge", "TLS 1.3", "data"),
  s.send("edge", "app", "TLS again", "data"),
  s.note("edge", "renews itself"),
  s.note("app", "seat for Thursday"),
])

const scene = defineScene({
  laptop: { kind: "client", label: "Cousin's laptop", at: [0, 2] },
  wifi: { kind: "internet", label: "Coffee-shop wifi", at: [3, 2] },
  server: { kind: "server", label: "Studio server", at: [6, 2] },
}).steps((s) => ({
  connect: s.step(
    "Your cousin's laptop opens a TCP connection to the studio server through the stranger's coffee-shop wifi.",
    s.send("laptop", "wifi", "TCP hello", "request"),
    s.send("wifi", "server", "TCP hello", "request"),
    s.note("wifi", "run by a stranger"),
  ),
  hello: s.step(
    "The laptop starts TLS 1.3 and sends a hello with its key share across the wifi.",
    s.send("laptop", "wifi", "key share", "request"),
    s.send("wifi", "server", "key share", "request"),
    s.note("laptop", "hello, TLS 1.3"),
  ),
  proof: s.step(
    "The studio server answers with its own key share, its certificate, and a signature from its private key.",
    s.send("server", "wifi", "key + cert", "response"),
    s.send("wifi", "laptop", "key + cert", "response"),
    s.note("server", "signs with its key"),
  ),
  verify: s.step(
    "Your cousin's laptop checks the certificate's signer, domain name, and expiry date before trusting the server.",
    s.focus("laptop"),
    s.note("laptop", "name, date, signer"),
  ),
  ask: s.step(
    "Your cousin sends the login and Thursday booking as scrambled bytes that only the studio server can read.",
    s.send("laptop", "wifi", "x9#f2!", "data"),
    s.send("wifi", "server", "x9#f2!", "data"),
    s.note("wifi", "scrambled bytes"),
    s.note("server", "reads the booking"),
  ),
  answer: s.step(
    "The studio server sends back an encrypted confirmation, and the stranger sees only scrambled bytes.",
    s.send("server", "wifi", "q7&k0*", "data"),
    s.send("wifi", "laptop", "q7&k0*", "data"),
    s.note("wifi", "scrambled bytes"),
    s.note("laptop", "seat booked"),
  ),
  tamper: s.step(
    "When the stranger alters one byte in flight, the check value fails and the laptop drops the connection.",
    s.send("server", "wifi", "q7&k0*", "data"),
    s.send("wifi", "laptop", "q7&k9*", "error"),
    s.note("wifi", "changes 1 byte"),
    s.note("laptop", "check fails"),
  ),
  fake: s.step(
    "When the stranger tries to impersonate the studio, the laptop rejects the untrusted reply and blocks the page.",
    s.send("wifi", "laptop", "fake site", "error"),
    s.note("laptop", "not trusted"),
  ),
}))

export default defineLesson({
  title: "TLS and HTTPS",
  summary: "See what TLS protects, what a certificate proves, where TLS should end, and how an expired certificate broke builds for 13 hours.",
  track: "network",
  order: 5,
  tags: [
    "TLS",
    "HTTPS",
    "certificates",
    "certificate authority",
    "handshake",
    "mTLS",
    "HSTS",
  ],
  sources: [
    {
      use: "link",
      title: "Bazel blog: Postmortem for bazel.build SSL certificate expiry",
      url: "https://blog.bazel.build/2026/01/16/ssl-cert-expiry.html",
    },
    {
      use: "link",
      title: "RFC 9846: TLS 1.3",
      url: "https://www.rfc-editor.org/rfc/rfc9846.html",
    },
    {
      use: "link",
      title: "Let's Encrypt: How it works",
      url: "https://letsencrypt.org/how-it-works/",
    },
    {
      use: "link",
      title: "Google Cloud: Encryption in transit",
      url: "https://cloud.google.com/docs/security/encryption-in-transit",
    },
    {
      use: "link",
      title: "MDN: Transport Layer Security",
      url: "https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## Who else is on this wifi?

    Your cousin sits in a coffee shop, joins \`Free_Coffee_Wifi\`, and
    opens \`clay.example\`, the pottery studio site you built. They want
    to log in and book a seat at the wheel for Thursday.

    A stranger at the corner table runs that wifi box, so every packet
    crosses it both ways. Over the plain HTTP from lesson 3.4, those
    packets are plain text.

    That gives the stranger three easy moves. They can read your cousin's
    password as it passes by. They can change the booking on its way,
    turning Thursday into Sunday so your cousin shows up on Thursday with
    an apron and no wheel. Or they can answer first and pretend to be
    \`clay.example\`. Keep those three worries in mind, because this
    lesson answers them one by one.

    ${plainWifi}

    ## Three promises

    How do you use HTTP safely over a network you do not trust? You send
    the same HTTP inside TLS, short for Transport Layer Security. Together
    they make HTTPS.

    TLS makes three promises, one for each worry.

    - **Privacy.** Nobody on the path can read the password, the booking, or the reply.
    - **Integrity.** Nobody can change the data in transit without the laptop noticing.
    - **Identity.** Your cousin's laptop confirms it is talking to the real \`clay.example\`.

    TLS has limits, and it helps to know them. The stranger still sees
    which server the laptop contacts, usually the site's name, and how much
    data moves and when. TLS also says nothing about whether a site is
    honest, or whether anyone looks after its server.

    ${threePromises}

    ## How do you know it is really the studio?

    Anyone on that wifi can claim to be \`clay.example\`, so why should
    your cousin's laptop believe your server?

    Picture a referral note signed by a mutual friend whose handwriting
    you know by heart. You have never met the potter, but you recognize
    your friend's signature.

    A certificate works the same way. It is a small file that says a
    public key belongs to \`clay.example\`, with an expiry date, signed
    by a certificate authority, or CA. Your cousin's laptop shipped with
    a list of CAs it trusts, so it can check that signature by itself.

    Before signing, the CA asks you to prove you control the domain, by
    adding a DNS record or placing a file on the site. A CA usually signs
    through an intermediate certificate in between, so your server sends
    a short chain together.

    Pause and try to break this. A certificate is public, so what stops
    the stranger from copying yours and showing it to your cousin?

    Copying the file does not work. Your server must also sign the
    handshake with the matching private key. That key never leaves your
    server, so the stranger cannot forge the signature.

    > pitfall: A browser padlock does not mean the site is honest. A certificate proves who controls the name, and a scammer can get a valid one for \`clay-examp1e.example\`.

    ${certificateTrust}

    ## One round trip to a shared secret

    How do two computers agree on a secret key while the stranger listens
    to every packet?

    Think of stirring milk into coffee. Mixing takes a second, and nobody
    looking at the cup can unmix them.

    Each side makes a secret, mixes it with a value both know, and sends
    only the mixture. Each then combines its secret with the other's
    mixture, and both reach the same key. The stranger sees both
    mixtures, but cannot work back to either secret.

    After TCP connects, TLS 1.3 does all of this in 1 round trip. First,
    the laptop ${cue("hello", "sends a hello with its key share")}. Your
    server
    ${cue("proof", "answers with its own key share, its certificate, and a private-key signature")}.
    Everything after the opening part of that reply travels encrypted,
    even the certificate. The laptop then
    ${cue("verify", "checks the signer, the name, and the date")}, and
    sends its first encrypted request.

    Add up a first visit before reading on. One round trip takes 100 ms,
    as in lessons 3.1 and 3.4, if we ignore server work time. After DNS,
    how long does your cousin wait for the first page?

    300 ms. Trip 1 opens TCP, trip 2 runs TLS 1.3, and trip 3 carries the
    request and reply. Older TLS 1.2 needed 2 trips for its handshake, so
    a first visit took 400 ms. HTTP/3 goes the other way. It folds trips 1
    and 2 into one, as lesson 3.4 showed, and the wait drops to 200 ms.

    A returning visitor can skip even more. TLS 1.3 lets the laptop send a
    request along with its opening hello, before the server has answered.
    This is called 0-RTT, for zero round trips.

    > note: Someone who records a 0-RTT packet can send it again later. Allow 0-RTT only for requests that are safe to repeat, as in lesson 3.4, never for bookings or payments.

    ${tlsHandshake}

    ## What the stranger sees now

    Your cousin types their password and books Thursday's wheel seat. The
    laptop ${cue("ask", "sends the booking as scrambled bytes")}. Your
    server saves the seat and
    ${cue("answer", "sends back an encrypted reply")}. The stranger gets
    nothing readable.

    What if the stranger flips a byte on the way back, just to cause
    trouble? Think of the metal lid on a new jam jar. If someone opened
    the jar before it reached your kitchen, the button in the center pops
    up, and you know not to trust what is inside.

    TLS adds a check value made with the shared key to every chunk. When
    the stranger ${cue("tamper", "flips even one byte in flight")}, the
    check fails. The laptop drops the connection and shows none of it.

    What if the stranger ${cue("fake", "pretends to be clay.example")}?
    They hold no trusted certificate for that name and no private key, so
    the browser stops with a full-page warning. That answers all three
    worries from the coffee shop.

    The stranger still has one move left. They can unplug the wifi box.
    TLS protects your data, but it cannot argue with a power cord.

    ${tamperCheck}

    ## Where should TLS end?

    "Ending" TLS means choosing the machine that decrypts the traffic.
    Many teams end TLS at the load balancer, because it keeps certificates
    in one place and lets the load balancer read the request path to pick
    a server.

    Look past the load balancer for a moment. Once TLS ends there, what
    crosses your network to the studio server?

    If the next hop uses plain HTTP, anyone inside your network can read
    passwords, just as the stranger could in the coffee shop.

    - **End at the load balancer, plain HTTP behind it.** Simple and cheap. Use this only on a small private network carrying nothing sensitive.
    - **End at the load balancer, then encrypt again to the servers.** The usual choice for logins, payments, and personal data. The load balancer can still read the path, though you manage certificates inside too.
    - **Pass TLS straight through to the app server.** Use this when even the load balancer must not read the data. You lose path routing and shared edge certificates.

    Between internal services, mutual TLS, or mTLS, checks both ends. Both
    sides show a certificate, so a server knows which service is calling.

    Google's front end ends the TLS connection from users. From there to
    its services, and between services, Google protects traffic with a
    system of its own called ALTS, where both sides prove who they are.

    ${whereTlsEnds}

    ## The certificate that expired the day after Christmas

    On 16 January 2026, Xudong Yang wrote a postmortem on the Bazel blog
    about an expired certificate. Bazel builds software, and its team at
    Google shared the story openly so others could learn from it.

    One certificate covered several names under \`bazel.build\`, including
    the site that hosts Bazel's own downloads. It lasted 90 days, and an
    automatic process renewed it about a month before expiry. That worked
    for more than 2 years.

    The catch was that every name on the certificate had to stay
    reachable, or renewal failed. On 30 October 2025, the team removed the
    DNS record of an old name they no longer used, while that name stayed
    on the certificate.

    Guess what happened around 26 November 2025, when renewal started.

    Renewal failed again and again, and no alert told anyone. On 26
    December 2025 at 07:35 UTC, the certificate expired. Builds that
    needed those sites began to fail, mostly automated builds. Users
    noticed first and reported it around 09:00 UTC, on a holiday when many
    of the team were away.

    A new certificate went live at 20:31 UTC the same day, after about 13
    hours down. No server had crashed. Only the certificate's date had
    passed.

    An earlier, similar outage had left a to-do item to add alerts, and
    nobody had done it. Afterwards, the team added an automatic check that
    files an issue when a certificate nears expiry, plus a rule that a DNS
    name change also gets a matching new certificate.

    Automatic renewal is not enough. Watch the date on the certificate
    your users actually see, from outside, because that check works no
    matter why renewal failed.

    ${bazelExpiry}

    ## When it goes wrong

    Even with TLS on, three problems show up in production.

    - **Someone types \`http://clay.example\`.** That first request goes out plain, so the stranger can catch it before your redirect to HTTPS and hold your cousin on a plain copy. Send the \`Strict-Transport-Security\` header, called HSTS, which tells the browser to use HTTPS by itself on later visits. The very first visit stays exposed unless the site is on browsers' built-in preload list.
    - **The private key leaks.** Say it lands in a public code repository. Whoever grabs it can pretend to be your site until you replace the certificate and browsers stop trusting the old one. Revoke it, issue a new key and certificate, and keep certificates short-lived so a stolen one stays useful for less time.
    - **You add \`shop.clay.example\` without updating the certificate.** Users see a warning on a healthy site because the certificate misses that name. Create the DNS name and the certificate in the same automated change.

    > tradeoff: Short-lived certificates limit the damage of a stolen key, but they only work when renewal is automatic and somebody hears about it when it fails. Let's Encrypt, a free CA, issues certificates for 90 days and will cut that to 45 days by 2028.

    ${hstsUpgrade}

    ## In a design review

    Bring four questions to your review.

    1. Does every public endpoint redirect to HTTPS and send HSTS, including new subdomains?
    2. Where does TLS end, and should we encrypt traffic again behind the load balancer?
    3. Which internal services need mTLS so servers know which service is calling?
    4. Do our certificates renew by themselves, and does an external alert check their expiry date?

    Say the trade-off out loud. Ending TLS at the load balancer gives you
    one place to manage certificates and route by path, against one place
    where everything is readable.

    For \`clay.example\`, end TLS 1.3 at the load balancer with automatic
    renewal and an external expiry alert, send HSTS, encrypt traffic again
    to your studio server, and keep 0-RTT off for bookings. On Thursday,
    your cousin sits at the pottery wheel, while the stranger goes home
    with a very full log of nonsense.

    ${studioTlsPlan}
  `,
  quiz: [
    {
      kind: "order",
      prompt: "Put these five steps of a TLS 1.3 connection in order, from TCP connecting to the first encrypted request.",
      items: [
        "TCP connects the two sides",
        "The browser sends a hello with its key share",
        "The server replies with its key share, certificate, and signature",
        "The browser checks the signer, domain name, and expiry date",
        "The browser sends its first encrypted request",
      ],
      explain: "TLS 1.3 starts after TCP connects. One round trip trades key shares and server proof, the browser checks the certificate, and then the first encrypted HTTP request leaves.",
    },
    {
      kind: "choice",
      prompt: "An airport wifi owner watches a traveller use a banking site over HTTPS. What can the owner still learn?",
      options: [
        { text: "Roughly how much data moved and when each burst happened", correct: true },
        { text: "The checking account balance shown on the dashboard page", why: "TLS encrypts the HTTP response body, so anyone on the wifi sees only scrambled bytes instead of account details." },
        { text: "The password the traveller typed into the sign-in screen", why: "TLS encrypts the login request before it leaves the device, hiding credentials from the wifi owner." },
      ],
      explain: "TLS hides the contents of requests and replies, but a network owner can still see traffic size, timing, and usually which site the browser contacted.",
      replay: "ask",
    },
    {
      kind: "choice",
      prompt: "A shop looks like a well-known brand, shows a padlock, and uses a slightly misspelled web address. What does its certificate prove?",
      options: [
        { text: "Its owner proved control of that misspelled web address", correct: true },
        { text: "The well-known brand owns and operates that online shop", why: "A certificate checks control of the domain name in the address bar, not whether a famous brand runs the store." },
        { text: "An independent auditor verified that the shop is honest", why: "Certificate authorities verify domain control rather than judging whether a store treats customers fairly." },
      ],
      explain: "A certificate binds a public key to a domain name. Anyone who registers a lookalike name can obtain a valid certificate for it.",
    },
    {
      kind: "choice",
      prompt: "A hospital app ends TLS at the load balancer and sends plain HTTP to its servers across a network shared with other teams. What do you ask for first?",
      options: [
        { text: "Encrypt traffic again from the load balancer to the servers", correct: true },
        { text: "Install a longer-lived certificate on the edge load balancer", why: "Changing the edge certificate lifetime does nothing to protect plain HTTP packets crossing the shared internal network." },
        { text: "Place a second load balancer in front of the existing servers", why: "Another load balancer adds capacity, but sensitive traffic stays readable inside until you encrypt the backend hop." },
      ],
      explain: "Patient data and logins are sensitive, so you should encrypt traffic again behind the load balancer instead of sending plain HTTP across a shared internal network.",
    },
    {
      kind: "choice",
      prompt: "Billing should accept calls only from the orders service, and an attacker may already be inside the network. What fits best?",
      options: [
        { text: "Mutual TLS between the orders and billing services", correct: true },
        { text: "An HSTS header on replies from the billing service", why: "HSTS tells browsers to use HTTPS on future visits and does not verify which internal service is making a call." },
        { text: "Standard TLS that ends at the public gateway", why: "Edge TLS protects external users, but it stops at the gateway and cannot authenticate callers inside the network." },
      ],
      explain: "With mutual TLS, both services show trusted certificates during the handshake, so billing accepts calls only from orders.",
    },
    {
      kind: "choice",
      prompt: "Your certificates renew by themselves on a schedule. Which alert would have caught the Bazel problem weeks early?",
      options: [
        { text: "An external check on how many days the live certificate has left", correct: true },
        { text: "A warning when CPU climbs high on the download web servers", why: "An expired certificate does not overload the servers. Bazel's servers stayed healthy while builds broke." },
        { text: "An alert triggered by a sudden rise in 404 page responses", why: "An expired certificate stops the TLS handshake before any HTTP request or 404 status code happens." },
      ],
      explain: "Monitoring the live certificate's expiry date from outside catches silent renewal failures early, no matter why renewal broke.",
    },
    {
      kind: "choice",
      prompt: "A store turns on 0-RTT to save a round trip for returning visitors. Which request should it keep out of 0-RTT?",
      options: [
        { text: "The POST request that places and charges a customer order", correct: true },
        { text: "The GET request that fetches a product photo for the page", why: "Loading a photo only reads data, so a replayed copy causes no harm and changes nothing on the server." },
        { text: "The GET request that loads the store's opening hours list", why: "Reading opening hours is safe to repeat, so replaying that opening packet leaves the store unchanged." },
      ],
      explain: "Someone on the path can record a 0-RTT packet and send it again. Keep 0-RTT limited to requests that are safe to repeat, never order placement.",
    },
    {
      kind: "choice",
      prompt: "An engineer finds your site's private key in a public repository. What do you do first?",
      options: [
        { text: "Issue a new key and certificate, and revoke the leaked one", correct: true },
        { text: "Delete the key file from the repository and move along", why: "Someone may already have copied the key while it was public, and repository history or mirrors can still hold it." },
        { text: "Turn on HSTS across the site and keep the old certificate", why: "HSTS makes browsers use HTTPS, but anyone holding the leaked private key can still impersonate your site over HTTPS." },
      ],
      explain: "Treat any exposed private key as compromised. Replace it with a new key and certificate and revoke the old certificate right away.",
    },
  ],
})
