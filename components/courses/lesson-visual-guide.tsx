"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import NumPyVisualizer from "./numpy-visualizer";
import { cn } from "@/lib/utils";

interface LessonVisualGuideProps {
  courseId: string;
  lessonId: string;
  lessonTitle: string;
}

interface VisualDiagramConfig {
  imageSrc: string;
  imageAlt: string;
  caption: string;
  stages: { label: string; detail: string }[];
}

function getVisualConfig(
  courseId: string,
  lessonId: string,
  lessonTitle: string
): VisualDiagramConfig {
  if (
    lessonId.includes("broadcasting") ||
    lessonId.includes("dimensional") ||
    lessonId.includes("dimension") ||
    lessonId.includes("reshaping") ||
    lessonId.includes("linear-algebra")
  ) {
    return {
      imageSrc: "/courses/numpy-axes-broadcasting.jpg",
      imageAlt: "NumPy 1D, 2D, 3D tensor axes and broadcasting visual diagram",
      caption:
        "Visual mental model of NumPy shapes, axis directions (axis 0 down rows, axis 1 across columns), and broadcasting stretch.",
      stages: [
        { label: "1. Shape Check", detail: "Inspect arr.shape & ndim right-to-left" },
        { label: "2. Align Axes", detail: "Match trailing dimensions or size-1 axes" },
        { label: "3. C/BLAS Kernel", detail: "Execute vectorized loop with zero Python overhead" },
        { label: "4. Output Tensor", detail: "Verify final shape & memory independence" },
      ],
    };
  }

  if (lessonId.startsWith("numpy-")) {
    return {
      imageSrc: "/courses/numpy-memory-architecture.jpg",
      imageAlt: "Python list scattered pointers vs NumPy contiguous ndarray memory layout",
      caption:
        "Why NumPy is fast: contiguous fixed-dtype memory buffer instead of scattered Python object pointers.",
      stages: [
        { label: "1. Input Sequence", detail: "Python values or DataFrame column" },
        { label: "2. Contiguous Buffer", detail: "Single dtype packed side-by-side in RAM" },
        { label: "3. Vectorized Op", detail: "Compiled C / SIMD execution across buffer" },
        { label: "4. Verified Output", detail: "Check shape, dtype, and finiteness" },
      ],
    };
  }

  if (courseId === "data-science") {
    return {
      imageSrc: "/courses/data-science-ecosystem.jpg",
      imageAlt: "Data Science & AI stack: Raw Data -> NumPy -> pandas -> Visualization -> ML & AI",
      caption:
        "End-to-end Data Science workflow from raw inputs and NumPy arrays to pandas wrangling, charts, and ML pipelines.",
      stages: [
        { label: "1. Raw Data", detail: "Load CSV / SQL with schema validation" },
        { label: "2. NumPy & pandas", detail: "Clean, vectorize, and prevent leakage" },
        { label: "3. Visual EDA", detail: "Plot distributions, outliers & correlations" },
        { label: "4. Model & Deploy", detail: "Cross-validate, monitor & explain trade-offs" },
      ],
    };
  }

  if (courseId === "python-basics") {
    return {
      imageSrc: "/blogs/covers/mastering-python-generators-for-memory-efficient-data-pipelines.webp",
      imageAlt: "Python programming concepts and memory-efficient execution flow",
      caption:
        "Step-by-step Python execution flow: variables, control structures, functions, and clean data structures.",
      stages: [
        { label: "1. Parse & Bind", detail: "Bind names to typed objects in memory" },
        { label: "2. Control Flow", detail: "Branch with conditions and iterate cleanly" },
        { label: "3. Functions & OOP", detail: "Encapsulate reusable, testable logic" },
        { label: "4. Output & Tests", detail: "Verify edge cases and complexity" },
      ],
    };
  }

  if (courseId === "ai-tools" || courseId === "prompt-engineering") {
    return {
      imageSrc: "/blogs/diagrams/transformers-attention-map.jpg",
      imageAlt: "LLM Transformer attention weights and prompt-to-output reasoning pipeline",
      caption:
        "Inside LLM & Agentic systems: tokens, context windows, attention weights, tool calls, and verified outputs.",
      stages: [
        { label: "1. System & Prompt", detail: "Structure instructions, role & constraints" },
        { label: "2. Context & Attention", detail: "Weight relevant tokens & retrieved context" },
        { label: "3. Tool / Reasoning", detail: "Execute deterministic tools or multi-step plans" },
        { label: "4. Guarded Output", detail: "Validate schema, grounding & accuracy" },
      ],
    };
  }

  return {
    imageSrc: "/blogs/covers/a-complete-guide-to-answer-engine-optimization-aeo.webp",
    imageAlt: `${lessonTitle} visual concept overview`,
    caption: `Visual concept map and interactive execution flow for ${lessonTitle}.`,
    stages: [
      { label: "1. Foundations", detail: "Understand core terms & mental model" },
      { label: "2. Strategy", detail: "Structure inputs and metrics clearly" },
      { label: "3. Execution", detail: "Apply practical frameworks step by step" },
      { label: "4. Measurement", detail: "Audit outcomes & iterate continuously" },
    ],
  };
}

export default function LessonVisualGuide({
  courseId,
  lessonId,
  lessonTitle,
}: LessonVisualGuideProps) {
  const isNumPy = lessonId.startsWith("numpy-");
  const config = getVisualConfig(courseId, lessonId, lessonTitle);
  const [activeStage, setActiveStage] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    setActiveStage(0);
  }, [lessonId]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveStage((s) => (s + 1) % config.stages.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [playing, config.stages.length]);

  return (
    <div className="space-y-6 my-6 no-print">
      {/* Visual Concept Illustration Card */}
      <figure className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="relative overflow-hidden border-b border-border/60 bg-muted/20">
          <img
            src={config.imageSrc}
            alt={config.imageAlt}
            className="w-full max-h-[360px] object-cover transition-transform duration-700 hover:scale-[1.015]"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
          <span className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-[11px] font-medium text-foreground backdrop-blur-xs border border-border/60">
            Visual Architecture Diagram
          </span>
        </div>

        <figcaption className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {config.caption}
            </p>
            {!isNumPy && (
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50"
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playing ? "Pause Flow" : "Animate Flow"}
              </button>
            )}
          </div>

          {!isNumPy && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              {config.stages.map((st, idx) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setActiveStage(idx);
                  }}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all duration-300",
                    activeStage === idx
                      ? "border-accent bg-accent/10 shadow-xs"
                      : "border-border/60 bg-muted/20 hover:border-border"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <Sparkles
                      className={cn(
                        "h-3 w-3 shrink-0",
                        activeStage === idx ? "text-accent" : "text-muted-foreground"
                      )}
                    />
                    <span className="text-xs font-semibold text-foreground">
                      {st.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                    {st.detail}
                  </p>
                </button>
              ))}
            </div>
          )}
        </figcaption>
      </figure>

      {/* Interactive 124-Function Animated Visualizer for all NumPy lessons */}
      {isNumPy && <NumPyVisualizer lessonId={lessonId} />}
    </div>
  );
}
