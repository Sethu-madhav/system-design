import { useState } from "react"
import { H1, H2, H3, Lead, List, P } from "@/components/ui/typography"
import { IndexCard, IndexCardContent, IndexCardFooter, IndexCardHeader, IndexCardTitle } from "@/components/ui/index-card"
import { Collapsible, CollapsibleContent, CollapsibleIndicator, CollapsibleTrigger } from "@/components/ui/collapsible"
import { curriculum, type TrackId } from "@/content"
import { href } from "@/app/routes"
import { useProgress } from "@/progress"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function HomePage() {
  const { summary, status, clear } = useProgress()
  const [openTracks, setOpenTracks] = useState<ReadonlySet<TrackId>>(
    () => new Set(curriculum.tracks.filter((track) => track.lessons.length > 0).map((track) => track.id)),
  )

  const nextLesson = summary.nextSlug === undefined ? undefined : curriculum.bySlug.get(summary.nextSlug)
  const nextTrack = nextLesson === undefined ? undefined : curriculum.tracks.find((item) => item.id === nextLesson.track)
  const allOpen = curriculum.tracks.every((track) => openTracks.has(track.id))
  const noneOpen = openTracks.size === 0

  function setTrackOpen(id: TrackId, open: boolean) {
    setOpenTracks((current) => {
      const next = new Set(current)
      if (open) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function expandAll() {
    setOpenTracks(new Set(curriculum.tracks.map((track) => track.id)))
  }

  function collapseAll() {
    setOpenTracks(new Set())
  }

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <H1>Learn system design</H1>
        <Lead className="font-hand text-pencil-text">
          Short lessons on how big apps stay fast and stay up. Each one starts with a small app on one server, grows it to real scale, and ends with a quiz.
        </Lead>
      </header>

      <section data-testid="progress-summary" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p data-testid="progress-count" className="font-hand text-base">{summary.done} of {summary.total} lessons done</p>
          <p data-testid="course-size" className="font-hand text-sm text-pencil-text">
            {curriculum.tracks.length} chapters · {curriculum.flat.length} of {curriculum.planned} lessons ready
          </p>
        </div>
        <Progress value={summary.done} max={summary.total} aria-label="Lessons done" />
        {summary.nextSlug !== undefined ? (
          <a
            data-testid="next-lesson"
            data-slug={summary.nextSlug}
            data-status={status(summary.nextSlug)}
            href={href({ name: "lesson", slug: summary.nextSlug })}
            className="block max-w-md focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <Card className="p-5">
              <p className="font-hand text-sm text-pencil-text">
                {status(summary.nextSlug) === "new" ? "Start here" : "Continue"}
                {nextTrack !== undefined ? ` · ${nextTrack.title}` : ""}
              </p>
              <p className="font-script text-2xl font-bold">{nextLesson?.title}</p>
            </Card>
          </a>
        ) : (
          <p data-testid="all-done">You finished every lesson.</p>
        )}
      </section>

      <section data-testid="lessons-intro" className="space-y-5">
        <H2>Chapters</H2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <P className="mt-0">The chapters run in order, and each one uses only ideas from the chapters before it.</P>
          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={expandAll} disabled={allOpen}>
              Expand all
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={collapseAll} disabled={noneOpen}>
              Collapse all
            </Button>
          </div>
        </div>
        <div className="space-y-4">
          {curriculum.tracks.map((track, index) => {
            const hasLessons = track.lessons.length > 0
            const doneInTrack = track.lessons.filter((lesson) => status(lesson.slug) === "done").length
            const ready = `${track.lessons.length} of ${track.planned} ready`
            const meta = hasLessons
              ? doneInTrack > 0
                ? `${doneInTrack} done · ${ready}`
                : ready
              : `Coming soon · ${track.planned} ${track.planned === 1 ? "lesson" : "lessons"}`

            return (
              <Collapsible
                key={track.id}
                open={openTracks.has(track.id)}
                onOpenChange={(open) => setTrackOpen(track.id, open)}
                asChild
              >
                <section
                  data-testid="track"
                  data-track={track.id}
                  data-empty={hasLessons ? undefined : "true"}
                  className="space-y-3"
                >
                  <H3>
                    <CollapsibleTrigger
                      data-testid="chapter-toggle"
                      className={
                        hasLessons
                          ? "flex w-full cursor-pointer items-center gap-3 border-b-2 border-ink-you/40 bg-ink-you/10 px-4 py-2.5 text-start text-ink-you transition-colors hover:bg-ink-you/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                          : "flex w-full cursor-pointer items-center gap-3 border-b-2 border-ink-muted/30 bg-ink-muted/10 px-4 py-2.5 text-start text-ink-muted transition-colors hover:bg-ink-muted/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      }
                    >
                      <span className="shrink-0 tabular-nums">{index + 1}.</span>
                      <span className="min-w-0 flex-1">{track.title}</span>
                      <span className="shrink-0 font-hand text-sm font-normal">{meta}</span>
                      <CollapsibleIndicator className="shrink-0" />
                    </CollapsibleTrigger>
                  </H3>
                  <CollapsibleContent bracket="square" className="pt-1">
                    <div className="space-y-4">
                      <p className="font-hand text-base text-pencil-text">{track.summary}</p>
                      {hasLessons ? (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          {track.lessons.map((lesson) => {
                            const lessonStatus = status(lesson.slug)
                            return (
                              <a
                                key={lesson.slug}
                                href={href({ name: "lesson", slug: lesson.slug })}
                                data-testid="lesson-card"
                                data-slug={lesson.slug}
                                className="block focus-visible:outline-2 focus-visible:outline-offset-4"
                              >
                                <IndexCard className="h-full max-w-none">
                                  <IndexCardHeader>
                                    <IndexCardTitle>{lesson.title}</IndexCardTitle>
                                  </IndexCardHeader>
                                  <IndexCardContent>{lesson.summary}</IndexCardContent>
                                  <IndexCardFooter>
                                    <span>{lesson.minutes} min</span>
                                    {lessonStatus !== "new" ? (
                                      <span>{lessonStatus === "done" ? "Done" : "In progress"}</span>
                                    ) : null}
                                  </IndexCardFooter>
                                </IndexCard>
                              </a>
                            )
                          })}
                        </div>
                      ) : (
                        <p className="font-hand text-base text-pencil-text">Lessons for this chapter are coming soon.</p>
                      )}
                    </div>
                  </CollapsibleContent>
                </section>
              </Collapsible>
            )
          })}
        </div>
      </section>

      <section data-testid="how-it-works" className="space-y-4">
        <H2>How a lesson works</H2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <IndexCard className="h-full max-w-none">
            <IndexCardHeader>
              <IndexCardTitle>Read</IndexCardTitle>
            </IndexCardHeader>
            <IndexCardContent>Every lesson opens with a problem, such as a server that hits 100% CPU every evening. The idea comes after the problem.</IndexCardContent>
          </IndexCard>
          <IndexCard className="h-full max-w-none">
            <IndexCardHeader>
              <IndexCardTitle>Watch</IndexCardTitle>
            </IndexCardHeader>
            <IndexCardContent>A diagram moves as you read. Each step shows one request, one failure or one fix.</IndexCardContent>
          </IndexCard>
          <IndexCard className="h-full max-w-none">
            <IndexCardHeader>
              <IndexCardTitle>Check</IndexCardTitle>
            </IndexCardHeader>
            <IndexCardContent>A short quiz ends the lesson. Pass it and the lesson is marked done on this device.</IndexCardContent>
          </IndexCard>
        </div>
      </section>

      <section data-testid="audience" className="space-y-4">
        <H2>Who it is for</H2>
        <P>You have built a web app that runs on one server. You know what HTTP, a database and a server are. You want to know why a design picks one option over another, for your job or for a system design interview.</P>
        <P>By the end of the course you can do 4 things.</P>
        <List ordered>
          <li>Turn a one-line product idea into requirements and rough numbers.</li>
          <li>Draw a first design and name its bottleneck.</li>
          <li>Pick between 2 or 3 options for each part and say what each costs.</li>
          <li>Explain how the design behaves when a machine, a network link or a whole region fails.</li>
        </List>
      </section>

      <footer className="pt-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">Reset progress</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset progress?</AlertDialogTitle>
              <AlertDialogDescription>This clears every mark and quiz score saved in this browser.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={clear}>Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </footer>
    </div>
  )
}
