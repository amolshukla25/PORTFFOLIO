import type { LessonQuiz } from "../quizzes";

export const NUMPY_QUIZZES: Record<string, LessonQuiz> = {
  "numpy-what-why-purpose": {
    title: "What is NumPy & Why It Matters",
    questions: [
      {
        id: "np-intro-q1",
        question: "Why is a NumPy ndarray dramatically faster and smaller in memory than a Python list for 1 million numbers?",
        options: [
          "NumPy compresses integers with gzip automatically",
          "NumPy stores one uniform dtype in contiguous memory and runs compiled C/SIMD loops",
          "NumPy skips storing negative numbers",
          "Python lists run on the GPU while NumPy runs on disk",
        ],
        correctIndex: 1,
        explanation:
          "An ndarray stores fixed-width typed values contiguously in RAM (no per-element PyObject pointers) and delegates math to compiled C/BLAS loops.",
      },
      {
        id: "np-intro-q2",
        question: "What does `np.array([1, 2.5, '3']).dtype` become?",
        options: ["int64", "float64", "Unicode string (<U...)", "Raises a SyntaxError"],
        correctIndex: 2,
        explanation:
          "Because an ndarray holds a single uniform dtype, NumPy upcasts mixed int/float/string inputs to strings.",
      },
      {
        id: "np-intro-q3",
        question: "What is the result of `np.array([1, 2, 3]) * 2` vs `[1, 2, 3] * 2`?",
        options: [
          "Both return [2, 4, 6]",
          "NumPy returns [2 4 6]; Python list returns [1, 2, 3, 1, 2, 3]",
          "NumPy returns [1, 2, 3, 1, 2, 3]; Python list returns [2, 4, 6]",
          "Both raise TypeError",
        ],
        correctIndex: 1,
        explanation:
          "NumPy `*` performs vectorized elementwise multiplication; Python list `*` repeats the list.",
      },
      {
        id: "np-intro-q4",
        question: "Which attribute returns the exact byte size of an ndarray's data buffer?",
        options: ["arr.len", "arr.nbytes", "arr.ndim", "arr.shape"],
        correctIndex: 1,
        explanation: "`arr.nbytes` equals `arr.size * arr.itemsize`.",
      },
    ],
  },

  "numpy-arrays-indexing": {
    title: "NumPy Arrays, Shapes & Indexing",
    questions: [
      {
        id: "np-idx-q1",
        question: "Which indexing operation in NumPy always returns a COPY rather than a view?",
        options: [
          "Basic slice `a[1:4]`",
          "Strided slice `a[::2]`",
          "Boolean mask `a[a >= 2]`",
          "Full slice `a[:]`",
        ],
        correctIndex: 2,
        explanation:
          "Boolean masking and fancy integer-array indexing always allocate a new copy; basic slices return views sharing memory.",
      },
      {
        id: "np-idx-q2",
        question: "How do you combine two NumPy boolean conditions without raising a ValueError?",
        options: [
          "(a >= 2) and (a <= 5)",
          "2 <= a <= 5",
          "(a >= 2) & (a <= 5)",
          "a >= 2 && a <= 5",
        ],
        correctIndex: 2,
        explanation:
          "Use bitwise `&` / `|` with parentheses around each comparison; Python's `and`/`or` keywords fail on multi-element arrays.",
      },
      {
        id: "np-idx-q3",
        question: "For `a = np.array([[1, 2, 3], [4, 5, 6]])`, what are `(a.shape, a.ndim, a.size)`?",
        options: [
          "((2, 3), 2, 6)",
          "((3, 2), 2, 6)",
          "((6,), 1, 6)",
          "((2, 3), 3, 5)",
        ],
        correctIndex: 0,
        explanation: "2 rows by 3 columns -> shape `(2, 3)`, 2 dimensions (`ndim=2`), and `2 * 3 = 6` total elements (`size=6`).",
      },
    ],
  },

  "numpy-broadcasting-statistics": {
    title: "Broadcasting & Safe Division",
    questions: [
      {
        id: "np-bc-q1",
        question: "Can arrays of shape `(5, 1, 4)` and `(3, 4)` broadcast together, and what is the output shape?",
        options: [
          "No, ValueError",
          "Yes -> (5, 3, 4)",
          "Yes -> (5, 1, 4)",
          "Yes -> (3, 4)",
        ],
        correctIndex: 1,
        explanation:
          "Comparing right-to-left: `4 == 4`, `1` stretches to `3`, missing leading dim becomes `1` and stretches to `5` -> `(5, 3, 4)`.",
      },
      {
        id: "np-bc-q2",
        question: "Why should you always provide `out=np.zeros_like(x)` when calling `np.divide(num, den, out=..., where=den != 0)`?",
        options: [
          "Without `out=`, skipped positions can contain uninitialized garbage memory",
          "Without `out=`, NumPy converts floats to strings",
          "It makes `where=` optional",
          "It sorts the array",
        ],
        correctIndex: 0,
        explanation:
          "`where=den != 0` only writes where the condition is True; `out=` pre-fills the remaining positions cleanly with `0`.",
      },
    ],
  },

  "numpy-two-dimensional-arrays": {
    title: "2-D Arrays & Axes",
    questions: [
      {
        id: "np-2d-q1",
        question: "For a `(12, 2)` matrix `m`, what is the shape of `m.sum(axis=0)`?",
        options: ["(12,)", "(2,)", "(12, 2)", "()"],
        correctIndex: 1,
        explanation: "`axis=0` collapses the 12 rows, leaving 1 sum per column -> shape `(2,)`.",
      },
      {
        id: "np-2d-q2",
        question: "Why pass `keepdims=True` in `m / m.sum(axis=1, keepdims=True)`?",
        options: [
          "To convert integers to booleans",
          "To keep shape `(12, 1)` instead of `(12,)` so row sums broadcast across columns",
          "To sort rows descending",
          "To save memory on disk",
        ],
        correctIndex: 1,
        explanation: "`(12, 2)` cannot divide safely row-wise by `(12,)`; `(12, 1)` broadcasts across the 2 columns.",
      },
    ],
  },

  "numpy-statistical-tools": {
    title: "Statistics & Correlation Edge Cases",
    questions: [
      {
        id: "np-st-q1",
        question: "What is the default `ddof` for `np.std(arr)` vs `pd.Series(arr).std()`?",
        options: [
          "Both default to ddof=1",
          "NumPy defaults to ddof=0 (population), pandas defaults to ddof=1 (sample)",
          "NumPy defaults to ddof=1, pandas defaults to ddof=0",
          "Both default to ddof=0",
        ],
        correctIndex: 1,
        explanation:
          "Pass `ddof=1` in NumPy (`arr.std(ddof=1)`) whenever you want Bessel-corrected sample standard deviation matching pandas.",
      },
      {
        id: "np-st-q2",
        question: "When calling `np.corrcoef(X)` on an `(n_samples, n_features)` matrix `X`, what flag ensures columns are treated as variables?",
        options: ["axis=1", "rowvar=False", "ddof=1", "keepdims=True"],
        correctIndex: 1,
        explanation: "`np.corrcoef` assumes rows are variables by default; `rowvar=False` computes feature-to-feature correlations.",
      },
    ],
  },

  "numpy-missing-masked": {
    title: "NaN, Infinity & Masked Arrays",
    questions: [
      {
        id: "np-nan-q1",
        question: "What does `np.nan == np.nan` evaluate to in Python / NumPy?",
        options: ["True", "False", "np.nan", "Raises TypeError"],
        correctIndex: 1,
        explanation:
          "IEEE-754 defines NaN as unequal to everything including itself. Always check with `np.isnan()` or `np.isfinite()`.",
      },
      {
        id: "np-nan-q2",
        question: "Which function returns True ONLY for real numbers (excluding both `NaN` and `±inf`)?",
        options: ["np.isnan", "np.isinf", "np.isfinite", "np.not_nan"],
        correctIndex: 2,
        explanation: "`np.isfinite(x)` returns `False` for `NaN`, `+inf`, and `-inf`, and `True` for all finite numbers.",
      },
    ],
  },
};
