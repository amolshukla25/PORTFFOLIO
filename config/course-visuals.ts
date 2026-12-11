export interface CourseVisualMeta {
  coverImage: string;
  alt: string;
}

export const COURSE_VISUALS: Record<string, CourseVisualMeta> = {
  "data-science": {
    coverImage: "/courses/data-science-ecosystem.jpg",
    alt: "Data Science & AI stack: NumPy, pandas, Matplotlib, seaborn, Plotly, and Machine Learning",
  },
  "python-basics": {
    coverImage: "/blogs/covers/mastering-python-generators-for-memory-efficient-data-pipelines.webp",
    alt: "Complete Python Course from zero to professional",
  },
  mysql: {
    coverImage: "/courses/mysql-schema-cover.svg",
    alt: "MySQL relational tables, joins, indexes, and browser SQL engine",
  },
  "ai-tools": {
    coverImage: "/blogs/covers/getting-started-with-langchain-and-langgraph-for-ai-agents.webp",
    alt: "AI Tools, LLMs, and Agentic AI engineering",
  },
  "prompt-engineering": {
    coverImage: "/blogs/covers/introduction-to-prompt-engineering-system-prompts-and-few-shot-learning.webp",
    alt: "Prompt Engineering, system prompts, and few-shot reasoning",
  },
  "digital-marketing": {
    coverImage: "/blogs/covers/a-complete-guide-to-answer-engine-optimization-aeo.webp",
    alt: "Digital Marketing, SEO, AEO, and growth analytics",
  },
  "stock-marketing": {
    coverImage: "/courses/stock-market-cover.svg",
    alt: "Stock market analysis, candlesticks, portfolio risk, and valuation",
  },
};

export function getCourseVisual(courseId: string): CourseVisualMeta {
  return (
    COURSE_VISUALS[courseId] ?? {
      coverImage: "/courses/data-science-ecosystem.jpg",
      alt: "Interactive technical curriculum",
    }
  );
}
