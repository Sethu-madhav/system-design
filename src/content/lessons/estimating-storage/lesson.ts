import { defineLesson, defineScene, figure, md } from "@/content/author"

const fullDisk = figure({
  phones: { kind: "mobile", label: "Uploads", at: [0, 1] },
  server: { kind: "server", label: "App server", at: [3, 1] },
  disk: { kind: "storage", label: "One 4 TB disk", at: [6, 1] },
}, "Two million daily uploads fill one 4 TB disk in about four days.", (s) => [
  s.send("phones", "server", "POST /photo"),
  s.send("server", "disk", "500 KB", "data"),
  s.note("disk", "full by Friday"),
])

const storageFormula = figure({
  uploads: { kind: "mobile", label: "2M photos a day", at: [0, 0] },
  day: { kind: "storage", label: "1 TB a day", at: [3, 0] },
  year: { kind: "storage", label: "365 TB a year", at: [6, 0] },
}, "Two million 500 KB photos add roughly 1 TB a day, or about 365 TB a year before copies.", (s) => [
  s.send("uploads", "day", "500 KB each", "data"),
  s.send("day", "year", "times 365 days", "data"),
  s.note("day", "daily total"),
  s.note("year", "before copies"),
])

const replicationFactor = figure({
  primary: { kind: "storage", label: "Copy 1", at: [0, 1] },
  copy2: { kind: "storage", label: "Copy 2", at: [3, 0] },
  copy3: { kind: "storage", label: "Copy 3", at: [3, 2] },
}, "Keeping three copies multiplies 365 TB a year into roughly 1.1 PB of total disk space.", (s) => [
  s.send("primary", "copy2", "365 TB", "data"),
  s.send("primary", "copy3", "365 TB", "data"),
  s.note("primary", "365 TB raw"),
  s.note("copy2", "1.1 PB total"),
])

const metadataVsBlobs = figure({
  server: { kind: "server", label: "App server", at: [0, 1] },
  storage: { kind: "storage", label: "Object storage", at: [3, 0] },
  db: { kind: "db", label: "Database", at: [3, 2] },
}, "Object storage holds 500 KB photo files while the database stores 1 KB metadata rows.", (s) => [
  s.send("server", "storage", "500 KB blob", "data"),
  s.send("server", "db", "1 KB row", "data"),
  s.note("storage", "365 TB a year"),
  s.note("db", "730 GB a year"),
])

const bandwidthSplit = figure({
  uploads: { kind: "mobile", label: "Uploads in", at: [0, 0] },
  ingest: { kind: "server", label: "Storage in", at: [3, 0] },
  feeds: { kind: "server", label: "Feeds out", at: [0, 2] },
  readers: { kind: "client", label: "Users", at: [3, 2] },
}, "Serving feeds pushes roughly 6 GB/s out on average, about 500 times the 12 MB/s upload stream.", (s) => [
  s.send("uploads", "ingest", "12 MB/s", "data"),
  s.send("feeds", "readers", "6 GB/s", "response"),
  s.note("ingest", "about 96 Mbit/s"),
  s.note("readers", "48 Gbit/s avg"),
])

const haystackSystem = figure({
  browser: { kind: "client", label: "Browser", at: [0, 1] },
  cdn: { kind: "cdn", label: "CDN", at: [3, 0] },
  web: { kind: "server", label: "Web server", at: [3, 2] },
  index: { kind: "cache", label: "Memory index", at: [6, 0] },
  store: { kind: "storage", label: "Haystack store", at: [6, 2] },
}, "Facebook's Haystack serves popular photos from a CDN and uses a 10-byte memory index so older photos need at most one disk read.", (s) => [
  s.send("browser", "cdn", "hot photo"),
  s.send("browser", "web", "long tail"),
  s.send("web", "store", "read"),
  s.send("store", "index", "10 B lookup"),
  s.send("store", "web", "1 disk read", "data"),
  s.note("cdn", "popular hits"),
  s.note("index", "40 B for 4 sizes"),
  s.note("store", "packed files"),
])

const storageFailure = figure({
  client: { kind: "mobile", label: "User request", at: [0, 1] },
  server: { kind: "server", label: "App server", at: [3, 1] },
  dead: { kind: "storage", label: "Failed disk", at: [6, 0] },
  replica: { kind: "storage", label: "Healthy replica", at: [6, 2] },
}, "When one disk fails, the app server reads from a healthy replica so users lose no photos.", (s) => [
  s.down("dead"),
  s.send("client", "server", "GET /photo"),
  s.send("server", "replica", "read copy"),
  s.send("replica", "server", "photo", "data"),
  s.note("dead", "disk failed"),
  s.note("replica", "intact copy"),
])

const reviewPlan = figure({
  users: { kind: "mobile", label: "10M daily users", at: [0, 1] },
  cdn: { kind: "cdn", label: "CDN", at: [3, 0] },
  server: { kind: "server", label: "App server", at: [3, 2] },
  storage: { kind: "storage", label: "Object storage", at: [6, 0] },
  db: { kind: "db", label: "Database", at: [6, 2] },
}, "In the photo app plan, a CDN serves popular photos from replicated object storage while the database holds compact metadata rows.", (s) => [
  s.send("users", "cdn", "feed photos"),
  s.send("cdn", "storage", "cache miss"),
  s.send("users", "server", "uploads"),
  s.send("server", "storage", "500 KB blob", "data"),
  s.send("server", "db", "1 KB row", "data"),
  s.note("storage", "1.1 PB a year"),
  s.note("db", "730 GB raw"),
])

const scene = defineScene({
  client: { kind: "client", label: "Client", at: [0, 2] },
  server: { kind: "server", label: "App server", at: [2, 2] },
  storage: { kind: "storage", label: "Object storage", at: [5, 0] },
  db: { kind: "db", label: "Database", at: [5, 3] },
  "replica-a": { kind: "db", label: "Replica A", at: [7, 2] },
  "replica-b": { kind: "db", label: "Replica B", at: [7, 4] },
}).steps((s) => ({
  upload: s.step(
    "A user uploads a 500 KB photo from the client to the app server.",
    s.send("client", "server", "POST /photo", "request"),
    s.note("server", "500 KB photo"),
  ),
  blob: s.step(
    "The app server writes the 500 KB photo file into object storage.",
    s.send("server", "storage", "500 KB file", "data"),
    s.note("storage", "photo blob"),
  ),
  row: s.step(
    "The app server saves a 1 KB metadata row in the database with the file path.",
    s.send("server", "db", "1 KB row", "data"),
    s.note("db", "id, owner, path"),
  ),
  replicate: s.step(
    "The database copies the row to two replicas so one dead disk loses nothing.",
    s.parallel(
      s.send("db", "replica-a", "copy row", "data"),
      s.send("db", "replica-b", "copy row", "data"),
    ),
    s.note("replica-a", "copy 2"),
    s.note("replica-b", "copy 3"),
  ),
  sizes: s.step(
    "One photo takes 500 KB in object storage and only 1 KB in the database, a 500 to 1 gap.",
    s.focus("storage"),
    s.note("storage", "500 KB each"),
    s.note("db", "1 KB each"),
  ),
  year: s.step(
    "Over a year, uploads add roughly 365 TB of photo files and about 730 GB of rows before copies.",
    s.note("storage", "365 TB a year"),
    s.note("db", "730 GB a year"),
  ),
  serve: s.step(
    "When a client opens the feed, the server fetches 5 photos from object storage and sends them back.",
    s.send("client", "server", "GET /feed", "request"),
    s.send("server", "storage", "5 photos", "request"),
    s.send("storage", "server", "2.5 MB", "data"),
    s.send("server", "client", "2.5 MB feed", "response"),
  ),
  bandwidth: s.step(
    "Serving feeds moves roughly 6 GB/s on average, about 500 times the 12 MB/s upload stream.",
    s.send("client", "server", "12 MB/s in", "data"),
    s.send("server", "client", "6 GB/s out", "response"),
    s.note("server", "500x more out"),
  ),
}))

export default defineLesson({
  title: "Estimating storage and bandwidth",
  summary: "Turn daily uploads and reads into disk and bandwidth estimates, split photos from metadata, and see how Facebook's Haystack stored billions of images.",
  track: "estimation",
  order: 3,
  tags: [
    "storage estimation",
    "bandwidth",
    "replication",
    "object storage",
    "metadata",
    "blobs",
    "bits and bytes",
    "Haystack",
  ],
  sources: [
    {
      use: "link",
      title: "Doug Beaver and others: Finding a needle in Haystack, Facebook's photo storage",
      url: "https://www.usenix.org/conference/osdi10/finding-needle-haystack-facebooks-photo-storage",
    },
    {
      use: "link",
      title: "Facebook Engineering: Needle in a Haystack, efficient storage of billions of photos",
      url: "https://engineering.fb.com/2009/04/30/core-infra/needle-in-a-haystack-efficient-storage-of-billions-of-photos/",
    },
    {
      use: "link",
      title: "Amazon S3 User Guide: What is Amazon S3?",
      url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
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
    ## A disk that fills up by Friday

    You fixed the evening slowdown from lesson 2.2, and your photo app
    answers fast again. On Monday morning you put a fresh 4 TB disk in your
    app server for photo uploads. By Friday morning every upload fails
    because the disk is full.

    Why did 4 TB vanish in four days? A product brief counts users and daily
    uploads, while disks fill up in bytes. Until you turn uploads into
    terabytes and bytes per second, you cannot pick the right storage or
    size your network links.

    This lesson estimates storage and bandwidth for the photo app, splits
    photos from metadata, and checks the math on Facebook's Haystack.

    ${fullDisk}

    ## Estimating storage from daily uploads

    How do you tell when a disk will fill up before buying hardware? Start
    with one record, multiply by daily arrivals, and multiply by the days
    you keep them.

    - Daily storage equals bytes per record times records per day.
    - Total storage equals daily storage times days kept.

    As lesson 2.1 showed, storage units step up by roughly 1,000 from KB to
    MB, GB, TB, and PB, so you track totals by counting zeros.

    Try our photo app before reading on. As lesson 2.2 showed, 10 million
    daily users upload about 2 million photos a day. Suppose each compressed
    photo averages roughly 500 KB. About how much storage do uploads need in
    one day, and in one year?

    Multiply 2 million by 500 KB. Two times 500 is 1,000, so 2 million times
    500 KB equals 1,000 million KB, which is 1,000 GB, or roughly 1 TB a
    day. That fills a laptop disk every 24 hours, so a 4 TB disk runs out by
    Friday.

    Multiply roughly 1 TB a day by 365 days. Before copies, one year of
    uploads totals roughly 365 TB. Five years nears 2 PB, far past one
    machine.

    ${storageFormula}

    > note: Keep every estimate rough. Camera sizes and habits shift, so roughly 1 TB a day and about 365 TB a year give you the right scale without false precision.

    ## Copies multiply your storage

    Keeping one copy saves money until one disk dies and erases thousands of
    users' photos. Lesson 1.4 covered replicas, which store copies on
    separate machines so a dead disk loses nothing.

    Those copies multiply the storage you buy. Most clusters keep 3 copies
    of every byte, so you multiply your raw total by 3.
    ${cue("replicate", "Every write spreads across replicas so one dead disk loses no data")}.

    Check that rough math for the photo app. Roughly 365 TB a year times 3
    copies equals 1,095 TB, or roughly 1.1 PB a year. Leaving free space so
    disks stay well below 100% full raises the hardware total even further.

    Think of packing dishes to move house. Padding takes space inside every
    box, so you buy more boxes than the plates alone need. Skipping replicas
    in your math leaves your plan three times too small.

    ${replicationFactor}

    ## Metadata and blobs

    Should you store roughly 1.1 PB of 500 KB photo files inside your SQL
    database so everything lives in one place?

    Large binary files, or blobs, hurt a relational database in speed and
    cost. Databases search, sort, and update small structured rows fast.
    Stuffing 500 KB images into tables pushes hot rows out of memory, slows
    backups, and forces you to buy costly database machines just to hold
    unchanging image bytes.

    Split each upload into two stores, much like a library keeps a slim card
    catalog apart from heavy books on the shelves.
    ${cue("blob", "The server saves the 500 KB photo file in object storage")},
    which stores large files at low cost across many disks, such as Amazon
    S3. Then
    ${cue("row", "the server writes a compact metadata row to the database")}
    with the photo id, owner, caption, upload time, and file location.

    Guess the database size before reading on. Each metadata row takes
    roughly 1 KB. At 2 million uploads a day, how much metadata does the
    database add in a day, and in a year?

    Two million rows times 1 KB is roughly 2 GB a day, or about 730 GB a
    year before copies.
    ${cue("sizes", "One photo takes 500 KB in object storage and only 1 KB in the database")},
    a 500 to 1 gap.
    ${cue("year", "Over a year, object storage grows by roughly 365 TB while the database adds about 730 GB before copies")}.
    One SSD holds a year of metadata. That keeps your database fast while
    object storage scales out for the photos.

    ${metadataVsBlobs}

    ## Estimating bandwidth

    Storage measures data at rest. Bandwidth measures how fast bytes move
    across the network.

    - Bandwidth equals requests per second times the size of each request or response.

    Start with uploads. Users send roughly 1 TB a day. Divide 1 TB by 86,400
    seconds, as lesson 2.2 did, to get roughly 12 MB per second on average.
    One office internet link handles 12 MB/s.

    Now check outgoing feeds. Lesson 2.2 showed the photo app averages about
    2,300 feed reads per second with a 5x evening peak. Suppose each feed
    loads 5 photos of 500 KB each, or 2.5 MB. Guess the outgoing bandwidth
    before reading on.

    ${cue("serve", "Each feed read pulls 5 photos from storage and returns 2.5 MB to the user")}.
    Multiply 2,300 reads per second by 2.5 MB to get 5,750 MB/s, or roughly
    6 GB per second on average.
    ${cue("bandwidth", "Serving feeds moves roughly 6 GB/s out on average, about 500 times the 12 MB/s upload stream")}.
    At the 5x peak, outgoing traffic reaches roughly 30 GB per second.

    Watch one unit trap when sizing network links. We measure files and
    disks in bytes with a capital B, while providers sell links in bits with
    a lowercase b. One byte holds 8 bits, so multiply bytes per second by 8.
    Our rough 6 GB/s average needs about 48 Gbit/s, and the 30 GB/s peak
    needs about 240 Gbit/s. That heavy outgoing load is why photo apps put a
    CDN in front of object storage, as lesson 4.1 covers.

    ${bandwidthSplit}

    > pitfall: Mixing up bits and bytes leaves your network estimate off by 8x. A 10 Gbit/s link carries roughly 1.25 GB/s, not 10 GB/s.

    ## Facebook's Haystack photo store

    In 2010, Doug Beaver and colleagues at Facebook published "Finding a
    needle in Haystack" at OSDI on how Facebook stored photos at scale.
    Users had uploaded more than 65 billion photos. Facebook kept 4 sizes of
    every upload, so it held more than 260 billion images across over 20 PB.
    About 1 billion new photos arrived every week, or about 60 TB a week,
    and peak traffic passed 1 million images a second.

    Here is our own rough arithmetic on those weekly figures, not numbers
    from the paper. Dividing 60 TB a week by 7 gives roughly 8.6 TB a day,
    or roughly 3 PB a year before copies. Dividing 1 billion photos a week
    by 604,800 seconds gives roughly 1,650 uploads a second on average.

    A CDN served popular photos like profile pictures and recent uploads.
    Older, less popular photos, the long tail, mostly missed the CDN and hit
    storage machines because caching every photo on a CDN cost too much.

    Facebook's earlier design stored each photo as its own file on network
    storage appliances running NAS over NFS. With thousands of files in one
    directory, reading a photo often took more than 10 disk reads. Smaller
    directories cut that to about 3 reads, one for the directory, one for
    the file metadata record, an inode, and one for the photo. Disks spent
    two thirds of their work on metadata.

    Haystack packed many photos into a few huge files and kept a small index
    in memory. That index uses about 10 bytes per photo, or 40 bytes for all
    4 sizes of one upload, against 536 bytes for a Linux xfs inode. Because
    the index fits in memory, reading any photo takes at most one disk read.
    Haystack writes each photo to several machines and keeps copies far
    apart. Per terabyte of usable storage, it cost about 28% less and served
    about 4 times as many reads per second as the NAS setup.

    Even at 20 PB, the core idea matches our small app. Split metadata from
    blobs, and shrink metadata per record when you store billions of items.

    ${haystackSystem}

    ## When storage runs out or a disk fails

    What breaks when disks fill up or a disk dies? Once storage hits 100%
    full, new uploads fail with an error and database writes stop. If a disk
    dies without copies, users open albums and see missing photos.

    A reliable storage plan guards against both failures in three ways.

    1. **Alert well before full.** Set alerts at 70% to 80% full so your team has weeks to add disks before writes fail.
    2. **Replicate across machines.** Keep copies on separate disks and machines so one dead disk loses nothing while the system replaces it.
    3. **Recheck your growth math.** Compare real weekly growth with your estimate so bigger photos or a viral launch do not fill disks early.

    ${storageFailure}

    > tradeoff: Keeping three copies and alerting at 75% full raises your disk bill. Packing disks near 100% or skipping replicas looks cheaper until a disk dies or uploads jump and users lose photos.

    ## In a design review

    Ask five questions before picking storage or network links.

    1. How big is one record, and should blobs live apart from metadata rows?
    2. How many records arrive each day, and how long will you keep them?
    3. How many copies will you keep, and when will fill alerts fire?
    4. What is read rate times response size, and how does outgoing traffic compare with uploads?
    5. Have you multiplied bytes per second by 8 to size links in bits per second?

    Say the core trade-off out loud. Keeping blobs in the database simplifies
    early code, yet it bloats database memory and backups as files grow.
    Moving blobs to object storage adds a second store to run, yet it keeps
    the database small and lets photos scale to petabytes.

    For our photo app, the math settles the plan. Two million 500 KB uploads
    a day add roughly 1 TB a day, or about 1.1 PB a year with 3 copies, in
    object storage. Their 1 KB rows add roughly 730 GB a year before copies
    in a replicated database. Serving feeds moves roughly 6 GB/s on average
    and about 30 GB/s, or 240 Gbit/s, at peak, so a CDN sits in front.

    ${reviewPlan}
  `,
  quiz: [
    {
      kind: "choice",
      prompt: "A voice note app receives 5 million recordings a day, and each recording averages 200 KB. Roughly how much raw storage do new recordings add in one day before copies?",
      options: [
        { text: "About 1 TB a day", correct: true },
        { text: "About 100 GB a day", why: "5 million times 200 KB is 1,000 million KB, which is 1,000 GB, or 1 TB. You dropped one zero." },
        { text: "About 10 TB a day", why: "5 times 200 is 1,000, so 5 million times 200 KB is 1,000 GB, which equals 1 TB rather than 10 TB." },
      ],
      explain: "Multiply 5 million recordings by 200 KB to get 1,000 million KB, which equals 1,000 GB, or roughly 1 TB a day.",
    },
    {
      kind: "choice",
      prompt: "Your team estimates a video app adds roughly 400 TB of raw data per year and keeps 3 copies for safety. How much disk capacity should you plan to buy per year?",
      options: [
        { text: "At least 1.2 PB plus spare headroom so disks stay below 80% full", correct: true },
        { text: "About 400 TB, since replication shares the same physical blocks", why: "Replicas live on separate disks so a dead disk loses nothing, so 3 copies multiply raw storage by 3." },
        { text: "About 133 TB, since 3 machines split the raw data", why: "Replication copies the full data 3 times rather than dividing it by 3. You divided instead of multiplying." },
      ],
      explain: "Three copies multiply 400 TB into 1.2 PB, and spare headroom keeps disks from hitting 100% full.",
      replay: "replicate",
    },
    {
      kind: "choice",
      prompt: "You are designing a document sharing app where each upload is a 2 MB PDF with 500 bytes of title, owner, and date fields. Which storage layout would you pick?",
      options: [
        { text: "Put the 2 MB PDFs in object storage and the 500-byte metadata rows in the database", correct: true },
        { text: "Store the 2 MB PDFs inside the database rows so every query reads one system", why: "Large binary files crowd small rows out of database memory, slow down backups, and raise database server costs." },
        { text: "Store both the PDFs and searchable metadata only in object storage", why: "Object storage holds large files at low cost, while a database indexes and searches structured rows like titles and owners." },
      ],
      explain: "Splitting large blobs into object storage keeps the database compact, fast to search, and quick to back up.",
      replay: "sizes",
    },
    {
      kind: "choice",
      prompt: "A photo service handles 1,000 album views per second, and each album response sends 2 MB of images. About how much outgoing bandwidth does it use?",
      options: [
        { text: "About 2 GB/s", correct: true },
        { text: "About 200 MB/s", why: "1,000 requests per second times 2 MB is 2,000 MB/s, which is 2 GB/s, not 200 MB/s." },
        { text: "About 2 MB/s", why: "2 MB is the size of a single response. Multiply by 1,000 requests per second to get 2 GB/s." },
      ],
      explain: "Bandwidth equals requests per second times response size. 1,000 times 2 MB equals 2,000 MB/s, or about 2 GB/s.",
      replay: "serve",
    },
    {
      kind: "choice",
      prompt: "Your peak outgoing traffic reaches roughly 2 GB/s. Which network link capacity would you pick to carry it?",
      options: [
        { text: "At least a 25 Gbit/s link, since 2 GB/s is about 16 Gbit/s", correct: true },
        { text: "A 2 Gbit/s link, since the numbers match", why: "Network links use bits while your estimate uses bytes. Multiply 2 GB/s by 8 to get 16 Gbit/s, so 2 Gbit/s is eight times too small." },
        { text: "A 10 Gbit/s link, which leaves plenty of spare capacity", why: "A 10 Gbit/s link carries only about 1.25 GB/s, which falls short of a 2 GB/s peak." },
      ],
      explain: "One byte holds 8 bits, so 2 GB/s equals 16 Gbit/s. You need a link bigger than 16 Gbit/s, such as 25 Gbit/s.",
      replay: "bandwidth",
    },
    {
      kind: "choice",
      prompt: "Your storage system holds billions of older photos that miss the CDN, and disk reads are at their limit. Taking the lesson from Facebook's Haystack, which change would you pick?",
      options: [
        { text: "Pack many photos into large files and keep a tiny index in memory so each read hits disk at most once", correct: true },
        { text: "Store every photo as its own file inside giant directories on NAS appliances", why: "Facebook's earlier NAS setup needed 3 to more than 10 disk reads per photo just to walk directories and read file inodes." },
        { text: "Cache all 260 billion images on the CDN regardless of how rarely anyone views them", why: "Caching the entire long tail of older, rarely viewed photos on a CDN costs far too much." },
      ],
      explain: "Haystack packed photos into huge files and shrank per-photo metadata to about 10 bytes in memory so each read hits disk at most once.",
    },
    {
      kind: "choice",
      prompt: "Your monitoring alerts that object storage just crossed 75% full, and weekly photo growth is double your original estimate. What should you do next?",
      options: [
        { text: "Add storage capacity now and update your growth estimate before disks get close to full", correct: true },
        { text: "Ignore the alert until storage reaches 99% full so you waste no disk space", why: "Waiting until 99% leaves no time to add disks, so uploads will fail when storage hits 100%." },
        { text: "Drop from 3 replicas to 1 copy to free up two thirds of the space", why: "Dropping replicas saves space only until a single disk dies and erases user photos." },
      ],
      explain: "Alerts at 70% to 80% give you lead time to add capacity and revise your growth math while keeping replicas intact.",
    },
    {
      kind: "order",
      prompt: "Put these steps in order when estimating storage for a new photo service.",
      items: [
        "Multiply one photo's size by daily uploads to find daily raw storage",
        "Multiply daily storage by the number of days you keep photos",
        "Multiply the raw total by your replication factor for safety copies",
        "Separate large blobs for object storage from small rows for the database",
      ],
      explain: "Start from daily raw bytes, extend across your retention period, multiply by replicas, and place blobs and metadata in the right stores.",
    },
  ],
})
