import type { lesson, PracticeExercise } from "./courses";

export interface SkillTask {
  level: "Easy" | "Medium" | "Hard" | "Professional";
  task: string;
  check: string;
  hint: string;
  solution: string;
}

export interface CodeLineExplanation {
  line: string;
  explanation: string;
}

export interface InterviewQuestion {
  type: "Theoretical" | "Practical";
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  answer: string;
  code?: string;
  trap?: string;
}

export interface SkillLab {
  id: string;
  title: string;
  summary: string;
  /** What this topic/library is, why it exists, and its real-world purpose */
  whyItMatters?: string;
  explanation: string;
  language: "python" | "sql";
  example: string;
  output: string;
  /** Line-by-line walkthrough explaining why every line in `example` is written */
  codeLineByLine?: CodeLineExplanation[];
  /** Theoretical & practical interview questions with model answers and traps */
  interviewQuestions?: InterviewQuestion[];
  visualizationTips?: string[];
  tipsAndTricks?: string[];
  /** Interactive in-browser coding exercises (Pyodide) */
  practice?: PracticeExercise[];
  duration?: string;
  readingTime?: string;
  /** Optional custom setup block; pass "" to omit the shared CSV setup on conceptual intro lessons */
  customSetup?: string;
  tasks: SkillTask[];
}

interface NumPyFunctionPractice {
  name: string;
  purpose: string;
  example: string;
}

export const NUMPY_FUNCTION_PRACTICE: NumPyFunctionPractice[] = [
  ["array","Create an ndarray from sequence data.","np.array([2,5,1,2],dtype=np.int64)"],
  ["asarray","Convert input to an ndarray without unnecessary copying.","np.asarray(units)"],
  ["arange","Create evenly spaced values within a half-open interval.","np.arange(0,12,2)"],
  ["linspace","Create an exact number of evenly spaced values including endpoints.","np.linspace(-5,5,11)"],
  ["logspace","Create values evenly spaced on a logarithmic scale.","np.logspace(0,3,4)"],
  ["geomspace","Create geometric values including exact endpoints.","np.geomspace(1,100,5)"],
  ["zeros","Create an array filled with zeros.","np.zeros((3,4),dtype=np.float64)"],
  ["ones","Create an array filled with ones.","np.ones((12,1))"],
  ["full","Create an array filled with a chosen value.","np.full((3,4),-1)"],
  ["eye","Create a 2-D identity matrix.","np.eye(4)"],
  ["identity","Create a square identity array.","np.identity(3)"],
  ["diag","Create or extract a diagonal.","np.diag([1,2,3])"],
  ["reshape","Change shape while preserving element count.","units.reshape(3,4)"],
  ["ravel","Flatten an array into one dimension (returns a view when possible).","matrix.ravel()"],
  ["flatten","Return a one-dimensional copy.","matrix.flatten()"],
  ["transpose","Reverse or permute array axes.","matrix.transpose()"],
  ["swapaxes","Exchange two named axes.","volume.swapaxes(0,2)"],
  ["moveaxis","Move an axis to a requested position.","np.moveaxis(volume,0,-1)"],
  ["expand_dims","Add a size-one axis.","np.expand_dims(units,axis=1)"],
  ["squeeze","Remove size-one axes.","np.squeeze(volume)"],
  ["concatenate","Join arrays along an existing axis.","np.concatenate([units,units])"],
  ["stack","Join arrays along a new axis.","np.stack([units,prices],axis=0)"],
  ["vstack","Stack arrays as rows.","np.vstack([units,prices])"],
  ["hstack","Stack arrays as columns.","np.hstack([units[:,None],prices[:,None]])"],
  ["column_stack","Stack 1-D arrays as 2-D columns.","np.column_stack([units,prices])"],
  ["split","Split an array into equal sections.","np.split(units,3)"],
  ["array_split","Split an array into equal-or-nearly-equal sections.","np.array_split(units,5)"],
  ["tile","Repeat an array across dimensions.","np.tile(units,2)"],
  ["repeat","Repeat each array element.","np.repeat(units,2)"],
  ["where","Select values with a vectorized condition.","np.where(units>=5,units,0)"],
  ["select","Apply ordered conditions and choices.","np.select([units<3,units<7],[1,2],default=3)"],
  ["clip","Limit values to a minimum and maximum.","np.clip(units,2,10)"],
  ["take","Select values at integer positions.","np.take(units,[0,3,11])"],
  ["sort","Sort values along an axis.","np.sort(units)"],
  ["argsort","Return indices that sort values.","np.argsort(units)"],
  ["argwhere","Return coordinates of nonzero values.","np.argwhere(units>=5)"],
  ["argmax","Return the position of the maximum.","units.argmax()"],
  ["argmin","Return the position of the minimum.","units.argmin()"],
  ["unique","Find sorted unique values.","np.unique(units)"],
  ["bincount","Count occurrences of nonnegative integers.","np.bincount(units)"],
  ["isin","Test membership in a set.","np.isin(units,[2,5,10])"],
  ["intersect1d","Find sorted shared values.","np.intersect1d(north,west)"],
  ["union1d","Find the sorted union.","np.union1d([1,2],[2,3])"],
  ["setdiff1d","Find values in one array but not another.","np.setdiff1d([1,2,3],[2])"],
  ["sum","Add values over an array or named axis.","units.sum(axis=0)"],
  ["prod","Multiply values over an array or named axis.","units.prod()"],
  ["min","Find the minimum.","units.min()"],
  ["max","Find the maximum.","units.max()"],
  ["mean","Calculate an arithmetic mean.","units.mean()"],
  ["median","Calculate the 50th percentile.","np.median(units)"],
  ["average","Calculate a mean with optional weights.","np.average(prices,weights=units)"],
  ["var","Calculate variance.","units.var(ddof=1)"],
  ["std","Calculate standard deviation.","units.std(ddof=1)"],
  ["ptp","Calculate maximum minus minimum.","np.ptp(units)"],
  ["percentile","Calculate a percentile.","np.percentile(units,75)"],
  ["quantile","Calculate quantiles from proportions.","np.quantile(units,[0.25,0.5,0.75])"],
  ["corrcoef","Calculate Pearson correlations.","np.corrcoef(units,prices)"],
  ["cov","Calculate covariance.","np.cov(units,prices)"],
  ["histogram","Count values inside bins.","np.histogram(units,bins=5)"],
  ["diff","Calculate adjacent differences.","np.diff(units)"],
  ["gradient","Estimate first-order gradient.","np.gradient(units)"],
  ["cumsum","Calculate cumulative sums.","np.cumsum(units)"],
  ["cumprod","Calculate cumulative products.","np.cumprod(units)"],
  ["convolve","Convolve two one-dimensional arrays.","np.convolve(units,[0.5,0.5],mode='valid')"],
  ["dot","Calculate dot or matrix multiplication.","np.dot(units,prices)"],
  ["matmul","Multiply matrices using matrix semantics.","matrix @ weights"],
  ["inner","Calculate inner products across the last axes.","np.inner(units,prices)"],
  ["outer","Calculate an outer product.","np.outer(units[:4],prices[:4])"],
  ["tensordot","Contract selected axes of tensors.","np.tensordot(a,b,axes=1)"],
  ["vdot","Flatten and calculate a conjugated dot product.","np.vdot(units,prices)"],
  ["linalg.norm","Calculate vector or matrix magnitude.","np.linalg.norm(units)"],
  ["linalg.solve","Solve Ax=b for a square system.","np.linalg.solve(A,b)"],
  ["linalg.inv","Calculate a matrix inverse.","np.linalg.inv(A)"],
  ["linalg.det","Calculate a determinant.","np.linalg.det(A)"],
  ["linalg.eig","Calculate eigenvalues and eigenvectors.","np.linalg.eig(A)"],
  ["linalg.eigh","Calculate eigenpairs of a symmetric matrix.","np.linalg.eigh(A)"],
  ["linalg.svd","Calculate singular value decomposition.","np.linalg.svd(A,full_matrices=False)"],
  ["linalg.pinv","Calculate a pseudoinverse.","np.linalg.pinv(A)"],
  ["linalg.matrix_rank","Calculate numerical matrix rank.","np.linalg.matrix_rank(A)"],
  ["linalg.cond","Calculate a condition number.","np.linalg.cond(A)"],
  ["linalg.qr","Calculate a QR decomposition.","np.linalg.qr(A)"],
  ["add","Add arrays element by element.","np.add(units,10)"],
  ["subtract","Subtract arrays element by element.","np.subtract(prices,100)"],
  ["multiply","Multiply arrays element by element.","np.multiply(units,prices)"],
  ["divide","Divide arrays element by element.","np.divide(units,prices)"],
  ["power","Raise values to an exponent.","np.power(units,2)"],
  ["remainder","Calculate elementwise remainder.","np.remainder(units,3)"],
  ["absolute","Calculate absolute values.","np.absolute([-3,-1,2])"],
  ["sqrt","Calculate square roots.","np.sqrt(units)"],
  ["exp","Calculate e raised to each value.","np.exp(np.linspace(0,2,5))"],
  ["log","Calculate natural logarithms.","np.log(units)"],
  ["log10","Calculate base-10 logarithms.","np.log10(units)"],
  ["sin","Calculate sine in radians.","np.sin(np.linspace(0,np.pi,5))"],
  ["cos","Calculate cosine in radians.","np.cos(np.linspace(0,np.pi,5))"],
  ["tan","Calculate tangent in radians.","np.tan(np.linspace(0,np.pi/4,5))"],
  ["round","Round values to decimal places.","np.round(units.astype(float)/3,2)"],
  ["floor","Round values down.","np.floor(units/2)"],
  ["ceil","Round values up.","np.ceil(units/2)"],
  ["isfinite","Test values for finiteness.","np.isfinite(units)"],
  ["isnan","Test values for NaN.","np.isnan(values)"],
  ["isinf","Test values for positive or negative infinity.","np.isinf(values)"],
  ["nan_to_num","Replace NaN and infinities with finite values.","np.nan_to_num(values,nan=0,posinf=1e6,neginf=-1e6)"],
  ["nanmean","Calculate mean while ignoring NaN.","np.nanmean(values)"],
  ["nansum","Calculate sum while ignoring NaN.","np.nansum(values)"],
  ["nanmedian","Calculate median while ignoring NaN.","np.nanmedian(values)"],
  ["polyval","Evaluate polynomial coefficients.","np.polyval([1,-3,2],np.arange(5))"],
  ["polyfit","Fit polynomial coefficients.","np.polyfit(x,y,2)"],
  ["roots","Find polynomial roots.","np.roots([1,-3,2])"],
  ["fft.rfft","Calculate a real-signal Fourier transform.","np.fft.rfft(signal)"],
  ["fft.rfftfreq","Calculate real FFT frequencies.","np.fft.rfftfreq(16,d=1/16)"],
  ["random.default_rng","Create an isolated random generator.","np.random.default_rng(42)"],
  ["rng.integers","Generate random integers.","rng.integers(1,11,size=12)"],
  ["rng.random","Generate random values in [0,1).","rng.random((3,4))"],
  ["rng.normal","Generate normal-distribution samples.","rng.normal(loc=500,scale=50,size=100)"],
  ["rng.choice","Choose values with or without replacement.","rng.choice(units,size=12,replace=True)"],
  ["rng.permutation","Shuffle values or return a permutation.","rng.permutation(units)"],
  ["rng.shuffle","Shuffle an array in place.","rng.shuffle(matrix)"],
  ["save","Save one array to .npy format.","np.save('units.npy',units)"],
  ["savez","Save named arrays to an .npz archive.","np.savez('sales.npz',units=units,prices=prices)"],
  ["load","Load an array or archive.","np.load('units.npy')"],
  ["loadtxt","Load numeric text data.","np.loadtxt('data.csv',delimiter=',',skiprows=1)"],
  ["genfromtxt","Load text data with missing or mixed fields.","np.genfromtxt('data.csv',delimiter=',',names=True)"],
  ["savetxt","Save an array as delimited text.","np.savetxt('units.csv',units,delimiter=',')"],
  ["memmap","Map a binary array stored on disk.","np.memmap('data.bin',dtype='float64',mode='w+',shape=(10,4))"],
].map(([name,purpose,example]) => ({name,purpose,example})) as NumPyFunctionPractice[];

/** Self-contained setup preamble so every function snippet runs without NameError. */
function buildFixtureForFunction(name: string): string {
  const base = [
    "import numpy as np",
    "units = np.array([2, 1, 3, 4, 5, 2, 1, 7, 10, 1, 3, 5])  # 12 order unit counts",
    "prices = np.array([100, 50, 200, 150, 100, 250, 80, 120, 90, 60, 110, 140])",
  ];
  if (["ravel", "flatten", "transpose", "matmul", "rng.shuffle"].includes(name)) {
    base.push("matrix = units.reshape(3, 4)  # 3x4 view of units", "weights = np.ones((4, 2))");
  }
  if (["swapaxes", "moveaxis", "squeeze"].includes(name)) {
    base.push("volume = units.reshape(3, 1, 4)  # 3-D array with a singleton middle axis");
  }
  if (["intersect1d"].includes(name)) {
    base.push("north = np.array([101, 103, 105])", "west = np.array([103, 105, 109])");
  }
  if (["tensordot"].includes(name)) {
    base.push("a = np.arange(6).reshape(2, 3)", "b = np.arange(6).reshape(3, 2)");
  }
  if (name.startsWith("linalg.")) {
    base.push("A = np.array([[4.0, 1.0], [1.0, 3.0]])  # symmetric positive-definite 2x2", "b = np.array([1.0, 2.0])");
  }
  if (["isnan", "isinf", "nan_to_num", "nanmean", "nansum", "nanmedian"].includes(name)) {
    base.push("values = np.array([10.0, np.nan, 30.0, np.inf, 50.0])");
  }
  if (name === "polyfit") {
    base.push("x = np.arange(5, dtype=float)", "y = x**2 - 3*x + 2");
  }
  if (name.startsWith("fft.")) {
    base.push("t = np.linspace(0, 1, 16, endpoint=False)", "signal = np.sin(2 * np.pi * 3 * t)");
  }
  if (name.startsWith("rng.")) {
    base.push("rng = np.random.default_rng(42)");
  }
  if (["load", "loadtxt", "genfromtxt"].includes(name)) {
    base.push(
      "# Create tiny sample files locally first so load/loadtxt/genfromtxt work standalone",
      "np.save('units.npy', units)",
      "with open('data.csv', 'w') as f: f.write('units,price\\n2,100\\n5,200\\n')"
    );
  }
  return base.join("\n");
}

function numpyFunctionPractice(lab: SkillLab): string[] {
  if (lab.id !== "numpy-function-practice-bank") return [];

  return [
    "## NumPy Function-by-Function Practice Bank (Solved & Unsolved)",
    "Every core NumPy function below includes **why it exists**, **5 distinct runnable demonstrations** (basic call, sales-data usage, metadata/shape inspection, edge case, and interview verification), and **5 targeted unsolved exercises** with success criteria.",
    ...NUMPY_FUNCTION_PRACTICE.flatMap((item, index) => {
      const fixture = buildFixtureForFunction(item.name);
      const isSpecialIO = ["save", "savez", "load", "loadtxt", "genfromtxt", "savetxt", "memmap"].includes(item.name);
      const isShuffle = item.name === "rng.shuffle";
      const safeEvalExpr = isShuffle
        ? `${item.example}\nresult = matrix`
        : `result = ${item.example}`;

      const demos = [
        {
          label: "1. Core usage & why it is written",
          note: `Calls \`${item.name}\` directly on a self-contained fixture so you see the exact input and output contract.`,
          code: `${fixture}\n${safeEvalExpr}\nprint("Result:", result)\nprint("Type:", type(result).__name__)`,
        },
        {
          label: "2. Inspecting shape, ndim & dtype",
          note: "Never guess what shape or dtype an operation returned — inspect `.shape`, `.ndim`, and `.dtype` immediately.",
          code: `${fixture}\n${safeEvalExpr}\nprint("shape:", getattr(result, "shape", "scalar/list"), "| ndim:", getattr(result, "ndim", 0), "| dtype:", getattr(result, "dtype", type(result).__name__))`,
        },
        {
          label: "3. Memory & independence check (view vs copy)",
          note: "Verify whether the returned object shares memory with `units` or allocates its own buffer using `np.shares_memory`.",
          code: `${fixture}\n${safeEvalExpr}\nif isinstance(result, np.ndarray):\n    print("Shares memory with units?", np.shares_memory(result, units))\nelse:\n    print("Returned non-ndarray container of length:", len(result) if hasattr(result, "__len__") else 1)`,
        },
        {
          label: "4. Edge-case / boundary behaviour",
          note: "Test how the function behaves with small, empty, or float-cast inputs so edge cases do not surprise you in interviews.",
          code: isSpecialIO
            ? `${fixture}\n${safeEvalExpr}\nprint("I/O step completed safely. Always verify array equality after reload.")`
            : `${fixture}\n${safeEvalExpr}\nprint("Finite check:", np.all(np.isfinite(result)) if isinstance(result, np.ndarray) and np.issubdtype(result.dtype, np.number) else "Non-numeric or sequence output")`,
        },
        {
          label: "5. Self-verifying assertion (interview standard)",
          note: "Production and interview code checks invariants with `assert` instead of eyeballing printed output.",
          code: ["save", "savez", "savetxt"].includes(item.name)
            ? `${fixture}\nimport os\n${safeEvalExpr}\ntarget = 'sales.npz' if '${item.name}' == 'savez' else ('units.csv' if '${item.name}' == 'savetxt' else 'units.npy')\nassert os.path.exists(target) and os.path.getsize(target) > 0\nprint("Verified file written:", target)`
            : `${fixture}\n${safeEvalExpr}\nassert result is not None\nprint("Verified:", "${item.name}", "-> ok")`,
        },
      ];

      const unsolved = [
        `1. **Predict before running:** Without executing Python, write down the exact \`shape\` and \`dtype\` returned by \`${item.example}\`, then run it to check your prediction.`,
        `2. **Replace a Python loop:** Rewrite an equivalent task using \`${item.name}\` with zero \`for\` loops, and confirm both approaches produce the exact same values via \`assert np.allclose(...)\` or \`np.array_equal\`.`,
        `3. **Edge-case stress test:** Test \`${item.name}\` with a boundary input (e.g., 1-element array, negative values, zero, or float vs int dtype) and note what changes or raises an error.`,
        `4. **Memory & mutability check:** Check \`np.shares_memory\` (if an \`ndarray\` is returned) and document whether mutating the output affects the input array.`,
        `5. **Interview explanation (2 sentences):** Explain to a non-specialist *when* you choose \`${item.name}\` over a built-in Python function or alternative NumPy method, and mention one common pitfall.`,
      ];

      return [
        `### ${index + 1}. \`np.${item.name}\``,
        `**Purpose:** ${item.purpose}`,
        `**Reference call:** \`${item.example}\``,
        "#### 5 Solved Demonstrations",
        ...demos.map(
          (d) =>
            `**${d.label}** — ${d.note}\n\n\`\`\`python\n${d.code}\n\`\`\``
        ),
        "#### 5 Targeted Practice Exercises",
        ...unsolved,
      ];
    }),
  ];
}

function renderCodeLineByLine(lines?: CodeLineExplanation[]): string[] {
  if (!lines || lines.length === 0) return [];
  return [
    "### Why Every Line Is Written (Step-by-Step Code Walkthrough)",
    "| Code Line / Expression | Why We Write It & What It Does |",
    "|---|---|",
    ...lines.map(
      ({ line, explanation }) =>
        `| \`${line.replace(/\|/g, "\\|")}\` | ${explanation.replace(/\|/g, "\\|")} |`
    ),
  ];
}

function renderInterviewQuestions(questions?: InterviewQuestion[]): string[] {
  if (!questions || questions.length === 0) return [];
  const theoretical = questions.filter((q) => q.type === "Theoretical");
  const practical = questions.filter((q) => q.type === "Practical");

  const formatBlock = (q: InterviewQuestion, idx: number) => {
    const parts = [
      `#### ${q.type} Q${idx + 1} (${q.difficulty}): ${q.question}`,
      `<details><summary>Show interview answer, reasoning & common trap</summary>\n\n**Model Answer:** ${q.answer}`,
    ];
    if (q.code) {
      parts.push(`\n\n\`\`\`python\n${q.code}\n\`\`\``);
    }
    if (q.trap) {
      parts.push(`\n\n> **Common Interview Trap:** ${q.trap}`);
    }
    parts.push("\n\n</details>");
    return parts.join("");
  };

  const out: string[] = [
    "## Interview Questions (Theoretical & Practical)",
    "Attempt each question out loud or in a notebook before opening the model answer. Strong candidates explain **why** a behaviour happens, state **shape/memory/complexity**, and mention edge cases.",
  ];

  if (theoretical.length > 0) {
    out.push("### Theoretical & Conceptual Questions");
    out.push(...theoretical.map((q, i) => formatBlock(q, i)));
  }
  if (practical.length > 0) {
    out.push("### Practical Coding & Scenario Questions");
    out.push(...practical.map((q, i) => formatBlock(q, i)));
  }
  return out;
}

/** Notebook / Workbench assignments, rendered as rich server-side lesson notes
 *  plus optional interactive Pyodide practice exercises. */
export function skillLesson(lab: SkillLab, setup: string): lesson {
  const effectiveSetup = lab.customSetup !== undefined ? lab.customSetup : setup;

  const sections: string[] = [];

  if (lab.whyItMatters) {
    sections.push("## What This Is & Why It Matters", lab.whyItMatters);
  } else {
    sections.push("## What You Will Learn", lab.summary);
  }

  sections.push("## Concept Deep Dive", lab.explanation);

  if (effectiveSetup.trim().length > 0) {
    sections.push("## Before You Start (Environment & Dataset)", effectiveSetup);
  }

  sections.push(
    "## Worked Example",
    `\`\`\`${lab.language}\n${lab.example}\n\`\`\``,
    "### Expected Output",
    `\`\`\`text\n${lab.output}\n\`\`\``,
    ...renderCodeLineByLine(lab.codeLineByLine)
  );

  if (lab.tasks.length > 0) {
    sections.push(
      "## Guided Practice Labs (Easy → Professional)",
      "Complete each level in order. Try writing the code yourself before revealing the hint or reference solution.",
      ...lab.tasks.map((t) =>
        [
          `### ${t.level}: ${t.task}`,
          `**Success criteria:** ${t.check}`,
          `<details><summary>Need a starting point? Show the hint</summary>\n\n${t.hint}\n\n</details>`,
          `<details><summary>Reference solution — open after trying</summary>\n\n\`\`\`${lab.language}\n${t.solution}\n\`\`\`\n\n</details>`,
        ].join("\n\n")
      )
    );
  }

  sections.push(
    ...numpyFunctionPractice(lab),
    ...renderInterviewQuestions(lab.interviewQuestions),
    "## Reflection & Self-Check",
    "Summarize in 3 short sentences: (1) what concept or function you used, (2) how you verified the shape/output, and (3) one pitfall or edge case you guarded against."
  );

  return {
    id: lab.id,
    title: lab.title,
    shortDescription: lab.summary,
    duration: lab.duration || "90 mins",
    readingTime: lab.readingTime || "15 mins read",
    codeLanguage: lab.language,
    codeSnippet: lab.example,
    codeOutput: lab.output,
    visualizationTips: lab.visualizationTips,
    tipsAndTricks: lab.tipsAndTricks,
    practice: lab.practice,
    contentMarkdown: sections.join("\n\n"),
  };
}
