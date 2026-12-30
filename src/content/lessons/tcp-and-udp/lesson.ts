import { defineLesson, defineScene, figure, md } from "@/content/author"

const twoEndings = figure({
  photo: { kind: "mobile", label: "Cake photo", at: [0, 0] },
  album: { kind: "client", label: "Sister's laptop", at: [3, 0] },
  call: { kind: "mobile", label: "Your voice", at: [0, 2] },
  ear: { kind: "client", label: "Sister's laptop", at: [3, 2] },
}, "Both streams lose packet 2 on the kitchen wifi. TCP waits to repair the photo, while UDP skips the gap so your voice stays live.", (s) => [
  s.send("photo", "album", "TCP"),
  s.send("call", "ear", "UDP", "data"),
  s.note("album", "whole, a bit late"),
  s.note("ear", "on time, tiny gap"),
])

const tcpCount = figure({
  phone: { kind: "mobile", label: "Your phone", at: [0, 0] },
  server: { kind: "server", label: "Server", at: [3, 0] },
}, "TCP numbers every piece going out, and the server replies with how far it has received everything without a gap.", (s) => [
  s.send("phone", "server", "1, 2, 3"),
  s.note("phone", "numbers each one"),
  s.note("server", "says how far"),
])

const packetTwoRepair = figure({
  phone: { kind: "mobile", label: "Your phone", at: [0, 0] },
  wifi: { kind: "internet", label: "Kitchen wifi", at: [3, 0] },
  server: { kind: "server", label: "Server", at: [6, 0] },
}, "After the kitchen wifi drops packet 2, the server holds packet 3 and asks again. Resending packet 2 adds at least one 100 ms round trip.", (s) => [
  s.send("phone", "wifi", "2 again"),
  s.send("wifi", "server", "2 again"),
  s.note("wifi", "lost 2 once"),
  s.note("server", "3 was waiting"),
])

const congestionRamp = figure({
  t1: { kind: "queue", label: "Trip 1", at: [0, 0] },
  t2: { kind: "queue", label: "Trip 2", at: [2, 0] },
  t3: { kind: "queue", label: "Trip 3", at: [4, 0] },
  t4: { kind: "queue", label: "Trip 4", at: [6, 0] },
}, "Starting at 10 packets and doubling each clean round trip sends 10, 20, 40, and 80 packets, finishing a 150-packet photo in 4 trips.", (s) => [
  s.send("t1", "t2"),
  s.send("t2", "t3"),
  s.send("t3", "t4"),
  s.note("t1", "10 packets"),
  s.note("t2", "20 packets"),
  s.note("t3", "40 packets"),
  s.note("t4", "80 packets"),
])

const headOfLine = figure({
  wifi: { kind: "internet", label: "Kitchen wifi", at: [0, 0] },
  line: { kind: "queue", label: "TCP waiting line", at: [3, 0] },
  app: { kind: "client", label: "Call app", at: [6, 0] },
}, "During a 100 ms repair, five newer sound packets arrive, one every 20 ms, and sit stuck in TCP's buffer while the call app has nothing to play.", (s) => [
  s.send("wifi", "line", "3 to 7 arrive", "data"),
  s.send("line", "app", "waiting for 2", "error"),
  s.note("line", "5 packets stuck"),
  s.note("app", "silence"),
])

const dnsUdpVsTcp = figure({
  a: { kind: "mobile", label: "DNS on UDP", at: [0, 0] },
  r1: { kind: "dns", label: "Resolver", at: [3, 0] },
  b: { kind: "mobile", label: "DNS on TCP", at: [0, 2] },
  r2: { kind: "dns", label: "Resolver", at: [3, 2] },
}, "For a short question that fits in one packet, UDP sends the lookup right away in 1 round trip, whereas TCP spends a trip on the handshake first.", (s) => [
  s.send("a", "r1", "1 trip", "data"),
  s.send("b", "r2", "2 trips"),
  s.note("r1", "just asks"),
  s.note("r2", "handshake first"),
])

const discordSplit = figure({
  app: { kind: "client", label: "Discord app", at: [0, 2] },
  gateway: { kind: "service", label: "Gateway", at: [3, 0] },
  control: { kind: "service", label: "Voice control", at: [3, 2] },
  relay: { kind: "server", label: "Voice relay", at: [3, 4] },
  friends: { kind: "client", label: "Friends", at: [6, 4] },
}, "Discord keeps chat, status, and voice setup on TCP WebSockets, while live audio flows over UDP to the voice relay and out to friends.", (s) => [
  s.send("app", "gateway", "TCP"),
  s.send("app", "control", "TCP"),
  s.send("app", "relay", "UDP", "data"),
  s.send("relay", "friends", "UDP", "data"),
  s.note("gateway", "messages, status"),
  s.note("control", "setup, who speaks"),
])

const officeFirewall = figure({
  phone: { kind: "mobile", label: "Phone at work", at: [0, 0] },
  wall: { kind: "proxy", label: "Office firewall", at: [3, 0] },
  media: { kind: "server", label: "Call server", at: [6, 0] },
}, "When a corporate firewall blocks UDP traffic, falling back to TCP on port 443 trades away some smoothness so the call can still connect.", (s) => [
  s.send("phone", "wall", "UDP", "error"),
  s.send("wall", "media", "TCP on 443", "data"),
  s.note("wall", "blocks UDP"),
  s.note("media", "call still works"),
])

const callAppPlan = figure({
  app: { kind: "mobile", label: "Call app", at: [0, 1] },
  photos: { kind: "server", label: "Photos and chat", at: [3, 0] },
  voice: { kind: "server", label: "Voice and video", at: [3, 2] },
}, "Splitting traffic by what matters lets chat and cake photos arrive whole over TCP while voice and video stay live over UDP.", (s) => [
  s.send("app", "photos", "TCP"),
  s.send("app", "voice", "UDP", "data"),
  s.note("photos", "all of it"),
  s.note("voice", "right now"),
])

const scene = defineScene({
  phone: { kind: "mobile", label: "Your phone", at: [0, 2] },
  wifi: { kind: "internet", label: "Kitchen wifi", at: [3, 2] },
  server: { kind: "server", label: "Server", at: [6, 2] },
}).steps((s) => ({
  open: s.step(
    "Over TCP, your phone and the server exchange SYN and SYN-ACK to open a connection.",
    s.send("phone", "wifi", "SYN", "request"),
    s.send("wifi", "server", "SYN", "request"),
    s.send("server", "wifi", "SYN-ACK", "response"),
    s.send("wifi", "phone", "SYN-ACK", "response"),
    s.note("phone", "TCP is open"),
  ),
  first: s.step(
    "Your phone sends packet 1 of the cake photo over TCP, and the server confirms it received packet 1.",
    s.send("phone", "wifi", "packet 1", "request"),
    s.send("wifi", "server", "packet 1", "request"),
    s.send("server", "wifi", "got 1", "response"),
    s.send("wifi", "phone", "got 1", "response"),
    s.note("server", "has 1"),
  ),
  lost: s.step(
    "Your phone sends packet 2 of the photo over TCP, and the kitchen wifi drops it.",
    s.send("phone", "wifi", "packet 2", "error"),
    s.note("wifi", "2 is lost"),
  ),
  held: s.step(
    "Packet 3 reaches the server over TCP, so the server holds packet 3 aside and waits for packet 2.",
    s.send("phone", "wifi", "packet 3", "request"),
    s.send("wifi", "server", "packet 3", "request"),
    s.note("server", "holds 3, needs 2"),
  ),
  ack: s.step(
    "The server sends a TCP acknowledgement back to your phone asking for packet 2.",
    s.send("server", "wifi", "still need 2", "response"),
    s.send("wifi", "phone", "still need 2", "response"),
    s.note("server", "holds 3, needs 2"),
  ),
  resend: s.step(
    "Your phone sends packet 2 again over TCP, and the server delivers packets 1, 2, and 3 in order.",
    s.send("phone", "wifi", "packet 2", "request"),
    s.send("wifi", "server", "packet 2", "request"),
    s.note("server", "1, 2, 3 in order"),
  ),
  sound: s.step(
    "Over UDP, your phone skips the handshake and sends sound packet 1, which the server passes on to your sister right away.",
    s.send("phone", "wifi", "sound 1", "data"),
    s.send("wifi", "server", "sound 1", "data"),
    s.note("phone", "UDP, no handshake"),
    s.note("server", "passes on 1"),
  ),
  gap: s.step(
    "Your phone sends sound packet 2 over UDP, and the kitchen wifi loses it.",
    s.send("phone", "wifi", "sound 2", "error"),
    s.note("wifi", "2 is lost"),
  ),
  onward: s.step(
    "Over UDP, sound packet 3 reaches the server, which passes it on without waiting for packet 2.",
    s.send("phone", "wifi", "sound 3", "data"),
    s.send("wifi", "server", "sound 3", "data"),
    s.note("server", "passes on 3 at once"),
  ),
}))

export default defineLesson({
  title: "TCP and UDP",
  summary: "Follow TCP acknowledgements and resends, see how head-of-line blocking stalls calls, learn when UDP is the right choice, and check Discord's voice chat.",
  track: "network",
  order: 3,
  tags: [
    "TCP",
    "UDP",
    "packet loss",
    "acknowledgement",
    "congestion control",
    "head-of-line blocking",
    "real time",
  ],
  sources: [
    {
      use: "link",
      title: "Discord: How Discord handles two and a half million concurrent voice users using WebRTC",
      url: "https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc",
    },
    {
      use: "link",
      title: "RFC 9293: Transmission Control Protocol",
      url: "https://www.rfc-editor.org/rfc/rfc9293.html",
    },
    {
      use: "link",
      title: "RFC 768: User Datagram Protocol",
      url: "https://www.rfc-editor.org/rfc/rfc768.html",
    },
    {
      use: "link",
      title: "High Performance Browser Networking: Building blocks of TCP",
      url: "https://hpbn.co/building-blocks-of-tcp/",
    },
    {
      use: "link",
      title: "High Performance Browser Networking: Building blocks of UDP",
      url: "https://hpbn.co/building-blocks-of-udp/",
    },
  ],
  scene,
  body: ({ cue }) => md`
    ## One lost packet and two endings

    You are on a video call with your sister from the kitchen, showing off
    the cake you just baked, and you send her a photo of it too. Both cross
    your kitchen wifi, where a round trip between your phone and the server
    takes 100 ms, just as in lesson 3.1.

    The photo is about 200 KB, which is about 150 packets of roughly 1,400
    bytes, while the call sends one small packet of sound every 20 ms. Your
    kitchen wifi loses packet 2 of the photo and packet 2 of the sound.

    The photo arrives perfect, a moment late. The call skips a sliver of a
    word and carries on, and nobody goes back for it. Both did the right
    thing. Why would you ever want a protocol that does not fix its
    mistakes?

    ${twoEndings}

    ## TCP keeps count

    Why can wifi lose a packet at all, and how does TCP notice? The network
    underneath only promises to try. Packets can vanish, arrive twice, or
    arrive out of order.

    Lesson 3.1 showed how your phone and the server open a TCP connection
    with a handshake so both sides agree on where to start counting. Picture
    numbering the pages of a flipbook before passing the stack across a
    windy patio. Even if a gust shuffles the sheets or blows one away, the
    catcher can sort them and call back the highest page they hold with no
    gaps.

    TCP numbers every byte, and the receiver sends acknowledgements saying
    how far it has everything. For simplicity, this lesson counts whole
    packets. Right after the handshake, your phone
    ${cue("first", "sends packet 1 of the photo and gets an acknowledgement")}
    saying the server has everything through packet 1.

    ${tcpCount}

    ## What happens to packet 2

    Packet 1 arrived safely, so your phone sends packets 2 and 3. Next,
    ${cue("lost", "the kitchen wifi loses packet 2")} while packet 3 reaches
    the server.

    Put yourself in the server's chair for a second. You have packet 1,
    packet 2 never showed up, and packet 3 just landed. What do you hand to
    the app, and what do you tell the phone?

    A photo missing a middle chunk will not draw, so when
    ${cue("held", "packet 3 arrives, the server holds it aside")} and waits.
    Then the server
    ${cue("ack", "sends an acknowledgement saying it still needs packet 2")}.
    Your phone ${cue("resend", "sends packet 2 again")}, and the server
    hands packets 1, 2, and 3 to the app in order.

    That repair takes at least one extra round trip, 100 ms here, which you
    hardly notice on a photo.

    > note: A real sender does not resend after a single repeated acknowledgement, because the packet may only be late. In the classic rules, it waits for 3 of them, or for a timer.

    ${packetTwoRepair}

    ## TCP also watches the road

    If TCP fixes lost packets, why not send all 150 packets of the photo at
    once? Your phone shares routers with everyone else. If every sender
    fired at full speed, routers in the middle would overflow and drop even
    more packets. TCP prevents that pileup with congestion control.

    Picture merging onto a dark highway without knowing the traffic ahead.
    You start cautiously, speed up while the lane stays clear, cut your
    speed hard at the first brake lights, and climb back slowly.

    A new TCP connection starts at about 10 packets, then doubles each round
    trip while acknowledgements keep coming. When the network drops a
    packet, the classic version cuts the rate roughly in half and climbs
    again slowly.

    Work out the count before reading on. The photo is 150 packets, starting
    at 10 and doubling each round trip with no loss. How many round trips
    does it take?

    By our own rough arithmetic with no loss, 10, 20, 40, and 80 add up to
    150, so 4 round trips, or 400 ms. Lesson 3.1 gave you one reason to
    reuse connections, which was skipping the handshakes. Here is another.
    An open connection has already found its speed.

    ${congestionRamp}

    ## When order gets in the way

    TCP delivers every byte whole and protects routers, so why not run your
    video call on TCP too? Strict order brings head-of-line blocking. One
    lost packet holds up everything behind it, even packets that have
    already arrived.

    Think of one grocery checkout lane where the front shopper pauses to
    check a missing price tag. Five people behind them wait with cards in
    hand, yet nobody moves until that first item scans.

    For your cake photo, waiting makes sense, since half a cake is no use.
    For your voice, waiting wrecks the call.

    Count it in your head. During a 100 ms repair for packet 2, your phone
    still sends one sound packet every 20 ms. How many newer sound packets
    sit waiting?

    Five packets sit stuck. Packets 3 through 7 arrive on time, yet TCP
    holds them while your sister hears silence. By the time packet 2 turns
    up 100 ms later, its moment in the conversation has gone.

    > tradeoff: Strict ordering guarantees complete data, yet one lost packet stalls newer data behind it. Files accept that wait, while live audio breaks under it.

    ${headOfLine}

    ## UDP sends and moves on

    If waiting for packet 2 breaks a call, what does a protocol look like
    when it refuses to wait? UDP sends each message on its own and moves on.
    It skips the handshake, keeps no numbering, sends no acknowledgements,
    never resends lost packets, and never slows down for a busy network. Its
    header is 8 bytes, while TCP's is at least 20.

    Think of a track announcer calling a race through a megaphone. If wind
    clips one syllable, nobody stops the race to repeat it, because the
    runners have already moved on.

    On your call, your phone
    ${cue("sound", "sends sound packet 1 over UDP with no handshake")}, and
    the server passes it on to your sister right away. Next,
    ${cue("gap", "the kitchen wifi loses sound packet 2")}. When
    ${cue("onward", "sound packet 3 arrives, the server passes it on at once")}.
    With UDP, the app decides what a gap means. The call app numbers its own
    packets, so your sister's laptop notices that 2 is missing and smooths
    over it.

    So when do you reach for which?

    - **TCP.** Pick TCP as your default when every byte must arrive, such as pages, photos, chat messages, payments, and database queries.
    - **UDP for live data.** Pick UDP when late data is useless, such as calls, games, and live sensor readings.
    - **UDP for one small question.** A DNS lookup, from lesson 3.2, fits one question and one answer in single packets, so UDP skips the handshake and takes 1 round trip where TCP takes 2. With no answer, the client asks again, and oversized answers switch to TCP.
    - **QUIC.** It runs on top of UDP and adds reliable delivery without making every stream wait. HTTP/3 uses it, and the next lesson covers it. Pick it by turning on HTTP/3, not by writing your own.

    > pitfall: Teams that pick UDP for speed and then add their own numbering, resends, and ordering often end up writing a worse TCP.

    ${dnsUdpVsTcp}

    ## Why Discord uses both

    What happens when one real app carries both chat and live voice for
    millions of people? On 10 September 2018, Jozsef Vass wrote on the
    Discord engineering blog about running voice at scale.

    Discord is a chat app popular with people who play games, where friends
    join a voice channel and talk while playing. Every online app keeps a
    WebSocket open to a service called the Gateway for messages, who is
    online, and who is in which channel. In our terms, a WebSocket is a
    long-lived two-way connection that runs on TCP.

    Joining a voice channel opens a second WebSocket, this time to a voice
    server, for setup and for showing who is speaking. The sound itself
    travels as UDP messages to and from the voice server, which passes it on
    to everyone else in the channel. When you stop talking, Discord's
    installed apps stop sending sound at all, which saves bandwidth and CPU.

    Back then, more than 2.6 million people could be talking and listening
    at the same moment. Discord ran over 850 voice servers, spread across 13
    regions, and together they sent out more than 220 gigabits and 120
    million packets every second. Those numbers are too big to feel, so
    shrink them to one person. Share 120 million packets among 2.6 million
    people. How often does each one get a packet?

    By our own rough arithmetic, that is about 46 packets a second each, or
    roughly one every 22 ms, right beside the 20 ms pace of our own call. On
    your 100 ms round trip, a resend would turn up long after the next few
    packets had already played.

    Failures explain the split. If the part of a voice server that relays
    sound crashes, it restarts right away, and people lose a few packets. If
    a whole voice server dies, the app notices because its WebSocket breaks,
    Discord assigns a new voice server, and every app reconnects. The TCP
    connection doubles as the alarm. Sound can afford to lose packets, while
    the news that a server died cannot go missing.

    ${discordSplit}

    ## When the network misbehaves

    Choosing the right protocol covers a clean link, so what breaks when
    real networks misbehave?

    - **A network blocks UDP.** Some office firewalls drop UDP. The call never connects, or has no sound, while web pages load fine. Try UDP first and fall back to TCP on port 443, which costs some smoothness yet keeps the call working.
    - **Packet loss climbs.** On TCP, everything slows down and spinners appear. On UDP, sound turns choppy because UDP will not slow down for you. Measure loss in the call app and send less, such as lowering video quality.
    - **A connection dies without a goodbye.** Walk from wifi to mobile data and your address changes. The TCP connection looks open while nothing arrives. Send a small heartbeat every few seconds and reconnect when a few go missing.

    ${officeFirewall}

    ## In a design review

    Before your team ships a network feature, bring five questions to the
    review.

    1. Must every byte arrive intact, or does a fresh update replace a lost one?
    2. If one packet drops on TCP, how many newer packets stall behind it?
    3. If we pick UDP, how does the app measure loss and slow down?
    4. What happens when an office firewall blocks UDP?
    5. How do we catch a dead connection after a network switch?

    Say the trade-off out loud. TCP gives you complete and in order, and may
    make you wait, while UDP gives you now, and may leave gaps.

    For your call app, the plan is clear. Send chat, setup, who is speaking,
    and the cake photo over TCP, with heartbeats for silent drops. Send
    voice and video over UDP, cut video quality when loss climbs, and keep a
    TCP fallback on port 443. Back in your kitchen, the wifi still drops
    packet 2 from each. Your sister sees the whole cake a moment later,
    hears you laugh on time past one clipped syllable, and asks you to save
    a slice.

    ${callAppPlan}
  `,
  quiz: [
    {
      kind: "order",
      prompt: "Put these five steps in order for what TCP does after packet 5 of a file vanishes on the network.",
      items: [
        "Packet 5 is lost on the network",
        "Packet 6 arrives at the receiver, which holds it aside",
        "The receiver sends an acknowledgement asking for packet 5",
        "The sender transmits packet 5 again",
        "The receiver hands packets 5 and 6 to the app in order",
      ],
      explain: "When packet 5 goes missing, TCP buffers packet 6, asks the sender for packet 5, waits for the resend, and then delivers packets 5 and 6 in order.",
    },
    {
      kind: "choice",
      prompt: "Packets 8, 9, and 10 of a file have reached a phone over TCP, while packet 7 has not arrived yet. What does the app get right now?",
      options: [
        { text: "Nothing past packet 6 until packet 7 arrives", correct: true },
        { text: "Packets 8, 9, and 10 with a gap for packet 7", why: "TCP never hands out-of-order bytes to the app. It holds packets 8, 9, and 10 in a buffer until packet 7 arrives." },
        { text: "Packet 8 right away while packets 9 and 10 wait", why: "Head-of-line blocking holds back every packet after the missing one, so packet 8 waits alongside packets 9 and 10." },
      ],
      explain: "TCP enforces strict order, so one missing packet blocks every newer packet behind it until the repair arrives.",
      replay: "held",
    },
    {
      kind: "choice",
      prompt: "A racing game sends each car's position 30 times a second to every player. Which transport protocol should you pick?",
      options: [
        { text: "UDP, because a newer car position replaces a lost one", correct: true },
        { text: "TCP, because every past position must arrive in order", why: "Waiting to resend an older position stalls newer updates behind it, freezing the car on screen for stale data." },
        { text: "TCP, because congestion control speeds up rapid updates", why: "Congestion control slows sending after loss and TCP still pauses for resends, which makes live motion stutter." },
      ],
      explain: "At 30 updates a second, a fresh position arrives every 33 ms, so resending a lost update over TCP would only deliver stale data late.",
    },
    {
      kind: "choice",
      prompt: "A shop sends a customer's order and card payment to its server. Which transport choice fits best?",
      options: [
        { text: "TCP, to confirm every byte arrives whole and in order", correct: true },
        { text: "UDP with a bigger packet to fit the order in one send", why: "A single UDP packet can still vanish with no acknowledgement and no resend, leaving the order silently dropped." },
        { text: "UDP sent twice to keep a spare copy of every message", why: "Sending two UDP copies still risks losing both packets or delivering duplicate payment data with no ordering." },
      ],
      explain: "Orders and payments require every byte to arrive intact and in order, which makes TCP the clear choice.",
    },
    {
      kind: "choice",
      prompt: "You are sizing load time for a 70-packet page on a fresh TCP connection that starts at 10 packets and doubles each round trip with no loss. How many round trips do you put in your estimate?",
      options: [
        { text: "3 round trips", correct: true },
        { text: "1 round trip", why: "A fresh TCP connection starts cautiously around 10 packets rather than sending all 70 packets on the first trip." },
        { text: "7 round trips", why: "TCP doubles the batch each round trip, sending 10, 20, and 40 packets, instead of staying fixed at 10 per trip." },
      ],
      explain: "With no packet loss, the connection sends 10, 20, and 40 packets across 3 round trips, adding up to 70 packets.",
    },
    {
      kind: "choice",
      prompt: "Your video calls work at home, yet inside one customer's office they never connect while web pages load fine. What should you add?",
      options: [
        { text: "A fallback that runs the call over TCP on port 443", correct: true },
        { text: "A larger UDP packet size to carry more audio at once", why: "Many office firewalls drop UDP traffic outright regardless of size, so larger UDP packets still fail to connect." },
        { text: "A faster retry loop that sends each UDP packet twice", why: "Repeating blocked UDP messages faster will not get past a firewall that blocks UDP traffic." },
      ],
      explain: "Office firewalls often allow HTTPS traffic on TCP port 443 while blocking UDP, so falling back to TCP on port 443 lets the call connect.",
    },
    {
      kind: "choice",
      prompt: "Why does Discord keep a TCP connection open to the voice server while the sound goes over UDP?",
      options: [
        { text: "The app must receive setup events and server failures reliably", correct: true },
        { text: "Voice packets need TCP to refresh audio volume every second", why: "Audio rides straight over UDP. The TCP WebSocket handles setup, speaking indicators, and noticing when a server dies." },
        { text: "UDP cannot send audio packets until TCP relays the first word", why: "UDP needs no TCP relay to send sound. Discord uses TCP for control messages and as an alarm when a voice server fails." },
      ],
      explain: "Discord splits control from audio so live voice avoids waiting while setup and server failure alerts travel reliably over TCP.",
    },
    {
      kind: "choice",
      prompt: "A teammate wants to move file uploads onto UDP to make them faster by adding packet numbers and resends in app code. What do you say?",
      options: [
        { text: "Use TCP or HTTP/3, which already handle reliable delivery", correct: true },
        { text: "Build resends on UDP, which avoids congestion slowdowns", why: "Ignoring congestion floods routers and increases packet loss, while hand-rolling reliability usually creates a worse TCP." },
        { text: "Send files over raw UDP, which skips only trailing bytes", why: "UDP can drop packets anywhere in the upload, and a file upload needs every single byte intact." },
      ],
      explain: "Rebuilding numbering, ordering, and resends on top of UDP usually produces a buggier TCP. Use TCP or turn on HTTP/3 instead.",
    },
  ],
})
