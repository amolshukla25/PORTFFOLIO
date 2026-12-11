"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  FileText,
  Download,
  Copy,
  Check,
  Play,
  Terminal,
  Clock,
  Menu,
  X,
  FileCode,
  Eye,
  Heart,
  Lightbulb,
  ListChecks,
  Award,
  GraduationCap,
  CheckCircle2,
  Circle,
  Trophy,
  PanelLeftClose,
  PanelLeftOpen,
  BookOpenText,
  BookOpenCheck
} from "lucide-react";
import { COURSES } from "@/config/courses";
import { LESSON_QUIZZES } from "@/config/quizzes";
import { siteConfig } from "@/config/site";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import LessonQuiz from "./lesson-quiz";
import LessonVisualGuide from "./lesson-visual-guide";
import PythonPlayground from "./python-playground";

interface LessonNotesPageProps {
  /** Pre-rendered HTML of the lesson body, produced server-side so crawlers
   *  see the full notes without executing JavaScript. */
  contentHtml: string;
}

export default function LessonNotesPage({ contentHtml }: LessonNotesPageProps) {
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;

  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"code" | "output">("code");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [mounted, setMounted] = useState(false);
  // Desktop syllabus outline collapse state (persisted so it survives navigation)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // Which modules are expanded in the outline sidebar — the active lesson's
  // module starts (and stays) expanded so students always see where they are.
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    () => new Set()
  );
  // Distraction-free reading mode — notes only, ideal text measure
  const [focusMode, setFocusMode] = useState(false);
  // Reading progress 0–100 for the slim progress bar under the sticky header
  const [readingProgress, setReadingProgress] = useState(0);
  // Measures scroll progress through the lesson article itself (not the footer)
  const articleRef = useRef<HTMLElement>(null);
  // Becomes true once the user explicitly chooses the outline state — stops auto-collapse
  const userChoseOutline = useRef(false);

  // Progress tracking (localStorage-backed via zustand persist)
  const progress = useCourseProgress();
  const completedLessons = mounted ? progress.completed[courseId] ?? [] : [];
  const isCompleted = completedLessons.includes(lessonId);

  useEffect(() => {
    setMounted(true);
    // Restore the user's explicit outline preference; otherwise auto-collapse
    // on small laptops (< 1280px) to give the notes more room by default.
    const saved = window.localStorage.getItem("course-outline-collapsed");
    if (saved === "1" || saved === "0") {
      userChoseOutline.current = true;
      setSidebarCollapsed(saved === "1");
      return;
    }
    const mq = window.matchMedia("(max-width: 1279px)");
    const apply = () => {
      // Never override an explicit choice made this session
      if (userChoseOutline.current) return;
      setSidebarCollapsed(mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Track reading progress through the lesson article for the progress bar
  useEffect(() => {
    const updateProgress = () => {
      const el = articleRef.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) {
        setReadingProgress(0);
        return;
      }
      const rect = el.getBoundingClientRect();
      const scrolled = window.innerHeight - rect.top;
      setReadingProgress(
        Math.min(100, Math.max(0, (scrolled / total) * 100))
      );
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  // Exit reading mode with the Escape key
  useEffect(() => {
    if (!focusMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocusMode(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusMode]);

  // Keep the module containing the active lesson expanded in the outline so
  // students always see their current position without scrolling a long list.
  useEffect(() => {
    const courseData = COURSES.find((c) => c.id === courseId);
    const moduleId = courseData?.modules.find((m) =>
      m.lessons.some((l) => l.id === lessonId)
    )?.id;
    if (!moduleId) return;
    setExpandedModules((prev) => {
      if (prev.has(moduleId)) return prev;
      const next = new Set(prev);
      next.add(moduleId);
      return next;
    });
  }, [courseId, lessonId]);

  // Find course and active lesson
  const course = COURSES.find((c) => c.id === courseId);
  if (!course) return null;

  // Flatten all lessons to locate active lesson
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const lessonIndex = allLessons.findIndex((l) => l.id === lessonId);
  const activeLesson = allLessons[lessonIndex];
  
  if (!activeLesson) return null;

  // Next & Previous lessons
  const prevLesson = lessonIndex > 0 ? allLessons[lessonIndex - 1] : null;
  const nextLesson = lessonIndex < allLessons.length - 1 ? allLessons[lessonIndex + 1] : null;

  // Copy code to clipboard handler
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeLesson.codeSnippet);
      setCopied(true);
      showToast("Code snippet copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      showToast("Failed to copy code.");
    }
  };

  // Helper to show custom notification toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Toggle completion for the current lesson
  const handleToggleComplete = () => {
    progress.togglelesson(courseId, lessonId);
    showToast(isCompleted ? "Lesson marked as incomplete" : "Lesson marked as complete! 🎉");
  };

  // Toggle (and remember) the desktop syllabus outline collapse state
  const toggleOutline = () => {
    userChoseOutline.current = true;
    setSidebarCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem("course-outline-collapsed", next ? "1" : "0");
      return next;
    });
  };

  // Toggle distraction-free reading mode (notes only, ideal measure)
  const toggleFocusMode = () => {
    const next = !focusMode;
    setFocusMode(next);
    showToast(next ? "Reading mode on — press Esc to exit" : "Reading mode off");
  };

  // Wider reading measure: tightest in focus mode, widest with no outline
  const contentWidthClass = focusMode
    ? "max-w-3xl"
    : sidebarCollapsed
      ? "max-w-7xl"
      : "max-w-6xl";

  // Trigger PDF printing (leveraging custom print styles in globals.css)
  const handleDownloadPDF = () => {
    setIsExporting(true);
    showToast("Preparing document styles for PDF export...");
    
    setTimeout(() => {
      window.print();
      setIsExporting(false);
    }, 1200);
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)] border-t border-border/40 relative">
      {/* Reading progress bar along the bottom edge of the viewport —
          kept at the bottom so it never cuts off the article text */}
      <div
        className="fixed bottom-[env(safe-area-inset-bottom)] left-0 right-0 z-40 h-0.5 pointer-events-none no-print"
        aria-hidden
      >
        <div
          className="h-full bg-gradient-to-r from-primary to-accent rounded-r-full transition-[width] duration-150 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-foreground text-background px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 border border-border animate-in fade-in slide-in-from-bottom-5 text-sm font-medium no-print">
          <Check className="h-4 w-4 text-success" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* LEFT SIDEBAR - Course Outline Navigation (hidden on mobile, can slide in) */}
      <aside
        className={cn(
          "w-[85vw] max-w-80 border-r border-border bg-card/50 backdrop-blur-md flex-shrink-0 flex flex-col no-print transition-all duration-300 md:sticky md:self-start md:h-[calc(100dvh-4rem)] md:translate-x-0 fixed inset-y-0 left-0 z-40 top-16 md:top-16 md:w-80",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          (sidebarCollapsed || focusMode) && "md:w-0 md:border-r-0 md:overflow-hidden"
        )}
      >
        {/* Mobile close button inside sidebar */}
        <div className="p-4 flex items-center justify-between border-b border-border/60 md:hidden bg-background">
          <span className="font-bold text-sm">Course Outline</span>
          <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-md hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 border-b border-border/60 bg-muted/20">
          <Link
            href={`/courses/${course.id}`}
            className="flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            Syllabus Overview
          </Link>
          <h2 className="text-base font-bold text-foreground mt-2 truncate">
            {course.title}
          </h2>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 space-y-2">
          {course.modules.map((module, mIdx) => {
            const doneInModule = module.lessons.filter((lec) =>
              completedLessons.includes(lec.id)
            ).length;
            const isExpanded = expandedModules.has(module.id);
            return (
              <div
                key={module.id}
                className={cn(
                  "overflow-hidden rounded-lg transition-colors",
                  isExpanded && "bg-muted/50"
                )}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedModules((prev) => {
                      const next = new Set(prev);
                      if (next.has(module.id)) next.delete(module.id);
                      else next.add(module.id);
                      return next;
                    })
                  }
                  aria-expanded={isExpanded}
                  className="flex w-full items-center gap-2 px-2.5 py-2.5 text-left transition-colors hover:bg-muted/50"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-accent/10 text-[10px] font-semibold tabular-nums text-accent">
                    {mIdx + 1}
                  </span>
                  <span
                    className={cn(
                      "flex-1 truncate text-xs font-semibold",
                      isExpanded ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {module.title.split(": ")[1] || module.title}
                  </span>
                  {mounted && doneInModule > 0 && (
                    <span className="shrink-0 rounded-full bg-success/10 px-1.5 py-0.5 text-[10px] font-semibold text-success">
                      {doneInModule}/{module.lessons.length}
                    </span>
                  )}
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
                      isExpanded && "rotate-90"
                    )}
                  />
                </button>
                {isExpanded && (
                  <div className="space-y-1 px-2 pb-2.5">
                    {module.lessons.map((lec) => {
                      const isActive = lec.id === lessonId;
                      const isDone = completedLessons.includes(lec.id);
                      return (
                        <Link
                          key={lec.id}
                          href={`/courses/${course.id}/${lec.id}`}
                          onClick={() => setSidebarOpen(false)}
                          className={cn(
                            "flex items-start gap-2.5 p-2 rounded-lg text-xs font-medium transition-all",
                            isActive
                              ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                          )}
                        >
                          {mounted && isDone ? (
                            <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-success" />
                          ) : (
                            <Circle
                              className={cn(
                                "h-3.5 w-3.5 mt-0.5 shrink-0",
                                isActive ? "text-primary-foreground/70" : "text-border"
                              )}
                            />
                          )}
                          <span className="line-clamp-2">{lec.title.split(": ")[1] || lec.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Overall course progress footer */}
        {mounted && (
          <div className="p-4 border-t border-border/60 bg-muted/20 no-print">
            <div className="flex items-center justify-between mb-1.5 text-[11px] font-medium">
              <span className="text-muted-foreground flex items-center gap-1">
                <Trophy className="h-3 w-3 text-star" />
                Course progress
              </span>
              <span className="font-semibold text-foreground">
                {completedLessons.length}/{allLessons.length}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-border/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-success transition-all duration-500"
                style={{
                  width: `${(completedLessons.length / allLessons.length) * 100}%`,
                }}
              />
            </div>
          </div>
        )}
      </aside>

      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Floating reopen handle — visible on desktop only while the outline is hidden */}
      {sidebarCollapsed && !focusMode && (
        <button
          onClick={toggleOutline}
          className="hidden md:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-30 h-9 w-9 items-center justify-center rounded-full border border-border bg-card/90 backdrop-blur-md text-muted-foreground shadow-lg transition-all hover:text-foreground hover:border-accent/40 hover:shadow-xl no-print group"
          aria-label="Show course outline"
          title="Show course outline"
        >
          <PanelLeftOpen className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
        </button>
      )}

      {/* RIGHT CONTENT PANEL */}
      <main className="relative flex-1 flex flex-col items-center overflow-x-hidden min-w-0 bg-background">
        
        {/* Navigation / Action bar */}
        <div
          className={cn(
            "no-print flex w-full items-center justify-between gap-4 border-b border-border/50 px-4 py-3 transition-[max-width] duration-500 ease-out sm:px-8",
            contentWidthClass
          )}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={cn(
                "rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden",
                focusMode && "hidden"
              )}
              aria-label="Toggle Syllabus Outline"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              onClick={toggleOutline}
              className={cn(
                "hidden rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:inline-flex",
                focusMode && "hidden"
              )}
              aria-label={sidebarCollapsed ? "Show course outline" : "Hide course outline"}
              title={sidebarCollapsed ? "Show course outline (more reading space)" : "Hide course outline (focus on reading)"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <div className="text-xs text-muted-foreground hidden sm:flex items-center gap-1">
              <Link href="/courses" className="hover:text-foreground transition-colors">Courses</Link>
              <span>/</span>
              <Link href={`/courses/${course.id}`} className="hover:text-foreground transition-colors truncate max-w-[120px]">{course.title}</Link>
              <span>/</span>
              <span className="text-foreground truncate max-w-[150px]">{activeLesson.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleFocusMode}
              aria-pressed={focusMode}
              className={cn(
                buttonVariants({ variant: focusMode ? "default" : "ghost", size: "sm" }),
                "h-9 gap-1.5 rounded-lg px-2.5 text-xs",
                !focusMode && "text-muted-foreground hover:text-foreground"
              )}
              title={
                focusMode
                  ? "Exit reading mode (Esc)"
                  : "Focus reading mode — notes only (Esc)"
              }
            >
              {focusMode ? (
                <BookOpenCheck className="h-3.5 w-3.5" />
              ) : (
                <BookOpenText className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{focusMode ? "Reading" : "Reading Mode"}</span>
            </button>
            <button
              onClick={handleToggleComplete}
              className={cn(
                buttonVariants({ variant: isCompleted ? "secondary" : "default", size: "sm" }),
                "h-9 gap-1.5 rounded-lg px-2.5 text-xs"
              )}
              aria-pressed={isCompleted}
              title={isCompleted ? "Mark as incomplete" : "Mark lesson as complete"}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Completed</span>
                </>
              ) : (
                <>
                  <Circle className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Mark Complete</span>
                </>
              )}
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-9 gap-1.5 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-foreground"
              )}
              title="Download PDF"
            >
              {isExporting ? (
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{isExporting ? "Formatting..." : "Download PDF"}</span>
            </button>
          </div>
        </div>

        {/* Note Paper (Print container) */}
        <article
          ref={articleRef}
          className={cn(
            "w-full px-4 sm:px-8 py-8 sm:py-12 print-container flex-grow space-y-8 transition-[max-width] duration-500 ease-out",
            contentWidthClass
          )}
        >
          
          {/* lesson Metadata */}
          <header className="animate-rise space-y-3 border-b border-border/70 pb-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
              {course.title.split(": ")[0]}
            </p>

            <h1 className="text-balance font-heading text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl">
              {activeLesson.title}
            </h1>

            <p className="text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {activeLesson.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {activeLesson.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                {activeLesson.readingTime}
              </span>
              {mounted && isCompleted && (
                <span className="inline-flex items-center gap-1.5 text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed
                </span>
              )}
            </div>
          </header>

          {/* Animated Visual Diagram & Interactive Function Visualizer */}
          {!focusMode && (
            <LessonVisualGuide
              courseId={course.id}
              lessonId={activeLesson.id}
              lessonTitle={activeLesson.title}
            />
          )}

          {/* Documented Notes Content — pre-rendered on the server so the
              full lesson text is present in the initial HTML for crawlers. */}
          <div className="lesson-prose">
            <div
              className="blog-content lesson-content max-w-none"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
          </div>

          {/* Interactive Code Section Widget (no-print on PDF if you wish, or keep it formatted as standard text box) */}
          {!focusMode && (
          <section className="my-8 overflow-hidden rounded-2xl border border-border/70 bg-code-bg no-print">
            <div className="flex flex-col gap-2.5 border-b border-white/5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="h-4 w-4 text-code-accent" />
                <span className="text-xs font-medium capitalize text-code-fg/70">
                  {activeLesson.codeLanguage} · worked example
                </span>
              </div>

              {/* Tab Selector */}
              <div className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-white/5 p-0.5 sm:self-auto">
                <button
                  onClick={() => setActiveTab("code")}
                  className={cn(
                    "flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                    activeTab === "code"
                      ? "bg-white/10 text-code-fg"
                      : "text-code-fg/55 hover:text-code-fg"
                  )}
                >
                  <FileCode className="h-3 w-3" />
                  Code
                </button>
                <button
                  onClick={() => setActiveTab("output")}
                  className={cn(
                    "flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                    activeTab === "output"
                      ? "bg-white/10 text-code-fg"
                      : "text-code-fg/55 hover:text-code-fg"
                  )}
                >
                  <Terminal className="h-3 w-3" />
                  Output
                </button>
              </div>
            </div>

            {activeTab === "code" ? (
              <div className="relative group">
                <button
                  onClick={handleCopy}
                  className="absolute right-3 top-3 z-10 grid h-7 w-7 place-items-center rounded-md bg-white/5 text-code-fg/50 opacity-100 transition-all hover:bg-white/10 hover:text-code-fg sm:opacity-0 sm:group-hover:opacity-100"
                  title="Copy code script"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-code-accent" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <pre className="overflow-x-auto bg-code-bg p-4 font-mono text-xs leading-relaxed text-code-fg sm:p-5 sm:text-[13px]">
                  <code>{activeLesson.codeSnippet}</code>
                </pre>
              </div>
            ) : (
              <div className="overflow-x-auto bg-code-bg p-4 font-mono text-xs leading-relaxed text-code-accent sm:p-5 sm:text-[13px]">
                <div className="mb-2 text-code-fg/40"># stdout</div>
                <code>{activeLesson.codeOutput}</code>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-white/5 px-4 py-2.5 text-[11px] text-code-fg/50">
              <span>Read-only sample</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 transition-colors hover:text-code-fg"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy code"}
              </button>
            </div>
          </section>
          )}

          {/* Printable copy of Code snippet for the PDF output (hidden on screen, visible during printing) */}
          {!focusMode && (
          <div className="hidden print:block border border-black/20 p-5 rounded-lg my-8">
            <h4 className="font-bold mb-2">Lesson Code ({activeLesson.codeLanguage})</h4>
            <pre className="font-mono text-xs p-3 bg-zinc-50 border border-zinc-200 rounded whitespace-pre-wrap">
              <code>{activeLesson.codeSnippet}</code>
            </pre>
            <h4 className="font-bold mt-4 mb-2">Console Output</h4>
            <pre className="font-mono text-xs p-3 bg-zinc-50 border border-zinc-200 rounded whitespace-pre-wrap">
              <code>{activeLesson.codeOutput}</code>
            </pre>
          </div>
          )}

          {/* Code Visualization Tips */}
          {!focusMode &&
            activeLesson.visualizationTips &&
            activeLesson.visualizationTips.length > 0 && (
              <section className="my-8 overflow-hidden rounded-2xl border border-border/70 bg-card no-print">
                <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3.5">
                  <Eye className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-semibold text-foreground">
                    Code Visualization Tips
                  </h2>
                </div>
                <ul className="p-5 space-y-3 text-sm text-muted-foreground leading-relaxed">
                  {activeLesson.visualizationTips.map((tip, tipIdx) => (
                    <li key={tipIdx} className="flex gap-3">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent/70"
                        aria-hidden
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

          {/* Tips & Tricks */}
          {!focusMode &&
            activeLesson.tipsAndTricks &&
            activeLesson.tipsAndTricks.length > 0 && (
              <section className="my-8 overflow-hidden rounded-2xl border border-border/70 bg-card no-print">
                <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3.5">
                  <Lightbulb className="h-4 w-4 text-star" />
                  <h2 className="text-sm font-semibold text-foreground">
                    Professional Tips & Tricks
                  </h2>
                </div>
                <ul className="p-5 space-y-3 text-sm text-muted-foreground leading-relaxed">
                  {activeLesson.tipsAndTricks.map((tip, tipIdx) => (
                    <li key={tipIdx} className="flex gap-3">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-star/80"
                        aria-hidden
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

          {/* Interactive LeetCode-Style Code Judge & Practice Arena */}
          {!focusMode && activeLesson.practice && activeLesson.practice.length > 0 && (
            <section className="my-8 no-print">
              <PythonPlayground
                exercises={activeLesson.practice}
                courseId={courseId}
                lessonId={lessonId}
                onAllCompleted={() => {
                  progress.markCompleted(courseId, lessonId);
                }}
              />
            </section>
          )}

          {/* Interactive Quiz */}
          {!focusMode && courseId !== "mysql" && LESSON_QUIZZES[activeLesson.id] && (
            <section className="my-8 no-print">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="h-4 w-4 text-star" />
                <h2 className="text-sm font-semibold text-foreground">
                  Test Your Knowledge
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Instant feedback
                </span>
              </div>
              <LessonQuiz
                quiz={LESSON_QUIZZES[activeLesson.id]}
                courseId={courseId}
                lessonId={lessonId}
              />
            </section>
          )}

          {/* Up Next — Continue Learning CTA */}
          {!focusMode && (nextLesson ? (
            <section className="my-8 overflow-hidden rounded-2xl border border-border/70 bg-card no-print">
              <div className="border-b border-border/60 bg-accent/5 px-5 py-5 sm:px-6">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
                  Up next · Continue learning
                </p>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground leading-snug">
                  {nextLesson.title.split(": ")[1] || nextLesson.title}
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                  {nextLesson.shortDescription}
                </p>
              </div>
              <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-primary/70" />
                    {nextLesson.readingTime}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary/70" />
                    {nextLesson.duration}
                  </span>
                </div>
                <Link
                  href={`/courses/${course.id}/${nextLesson.id}`}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "rounded-xl gap-2 sm:ml-auto w-full sm:w-auto"
                  )}
                >
                  Start next lesson
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          ) : (
            <section className="my-8 overflow-hidden rounded-2xl border border-border/70 bg-card no-print">
              <div className="flex items-start gap-3 border-b border-border/60 bg-success/5 px-5 py-5 sm:px-6">
                <Award className="h-6 w-6 text-star shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-success mb-1">
                    Course complete
                  </p>
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground leading-snug">
                    You finished {course.title.split(": ")[0]}!
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground max-w-2xl">
                    Review the full syllabus, revisit any lesson, or explore another course in the Learning Hub.
                  </p>
                </div>
              </div>
              <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/courses/${course.id}`}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "rounded-xl gap-2 w-full sm:w-auto"
                  )}
                >
                  <BookOpen className="h-4 w-4" />
                  View full syllabus
                </Link>
                <Link
                  href="/courses"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "rounded-xl gap-2 w-full sm:w-auto"
                  )}
                >
                  <GraduationCap className="h-4 w-4" />
                  Browse all courses
                </Link>
              </div>
            </section>
          ))}

          {/* Next / Previous lesson Links */}
          {!focusMode && (
          <div className="pt-8 border-t border-border/60 flex items-center justify-between no-print gap-4">
            {prevLesson ? (
              <Link
                href={`/courses/${course.id}/${prevLesson.id}`}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "rounded-xl gap-1 text-xs sm:text-sm text-muted-foreground hover:text-foreground"
                )}
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Previous:</span> {prevLesson.title.split(": ")[1] || prevLesson.title}
              </Link>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <Link
                href={`/courses/${course.id}/${nextLesson.id}`}
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "rounded-xl gap-1 text-xs sm:text-sm ml-auto"
                )}
              >
                <span className="hidden sm:inline">Next:</span> {nextLesson.title.split(": ")[1] || nextLesson.title}
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <div />
            )}
          </div>
          )}

          {/* Made with heart credit */}
          {!focusMode && (
          <div className="flex items-center justify-center pt-10 no-print">
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/30 px-4 py-2 text-xs text-muted-foreground transition-all hover:border-accent/30 hover:text-foreground"
            >
              Made with
              <Heart className="h-3.5 w-3.5 fill-destructive text-destructive transition-transform duration-300 group-hover:scale-125 group-hover:animate-pulse" />
              by
              <span className="font-semibold text-foreground group-hover:text-accent">
                {siteConfig.authorName}
              </span>
              <span className="text-border">·</span>
              <span className="font-medium">amolshukla.online</span>
            </Link>
          </div>
          )}
        </article>
      </main>
    </div>
  );
}
