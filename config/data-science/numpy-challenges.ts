import type { PracticeExercise } from "../courses";

export const NUMPY_CHALLENGES: Record<string, PracticeExercise[]> = {
  "numpy-what-why-purpose": [
    {
      id: "np-intro-p1",
      title: "1. Vectorized Tax Calculator (No Loops)",
      difficulty: "Easy",
      points: 10,
      task: "Write a function `add_gst(prices, rate)` that converts `prices` to a `float64` NumPy array, adds `rate` percent GST (e.g., `rate=18` multiplies by `1.18`), and returns the rounded results as a Python list (`np.round(..., 2).tolist()`).",
      starterCode: `import numpy as np

def add_gst(prices, rate):
    # Convert prices to a float64 ndarray and apply GST vectorized
    pass
`,
      testCases: [
        {
          id: "np-intro-tc1",
          name: "Standard GST 18%",
          inputCode: "add_gst([100, 200, 300], 18)",
          expectedOutput: "[118.0, 236.0, 354.0]",
        },
        {
          id: "np-intro-tc2",
          name: "Zero GST",
          inputCode: "add_gst([50, 75], 0)",
          expectedOutput: "[50.0, 75.0]",
        },
        {
          id: "np-intro-tc3",
          name: "Hidden Test",
          inputCode: "add_gst([1000, 250], 5)",
          expectedOutput: "[1050.0, 262.5]",
          isHidden: true,
        },
      ],
      hint: "Use `arr = np.asarray(prices, dtype=np.float64)` and return `np.round(arr * (1 + rate / 100), 2).tolist()`.",
      solution: `import numpy as np

def add_gst(prices, rate):
    arr = np.asarray(prices, dtype=np.float64)
    return np.round(arr * (1.0 + rate / 100.0), 2).tolist()`,
    },
    {
      id: "np-intro-p2",
      title: "2. Inspect Array Memory & Metadata",
      difficulty: "Medium",
      points: 20,
      task: "Write `inspect_buffer(values, dtype_name)` that builds an ndarray of the given `dtype_name` (e.g. `'float32'` or `'int64'`) and returns a tuple `(arr.shape, arr.ndim, arr.size, arr.nbytes)`.",
      starterCode: `import numpy as np

def inspect_buffer(values, dtype_name):
    # Build ndarray with dtype=dtype_name and return (shape, ndim, size, nbytes)
    pass
`,
      testCases: [
        {
          id: "np-intro-2-tc1",
          name: "1-D float32",
          inputCode: "inspect_buffer([1, 2, 3, 4], 'float32')",
          expectedOutput: "((4,), 1, 4, 16)",
        },
        {
          id: "np-intro-2-tc2",
          name: "2-D int64",
          inputCode: "inspect_buffer([[1, 2], [3, 4], [5, 6]], 'int64')",
          expectedOutput: "((3, 2), 2, 6, 48)",
        },
      ],
      hint: "Create `arr = np.array(values, dtype=dtype_name)` and return `(arr.shape, arr.ndim, arr.size, arr.nbytes)`.",
      solution: `import numpy as np

def inspect_buffer(values, dtype_name):
    arr = np.array(values, dtype=dtype_name)
    return (arr.shape, arr.ndim, arr.size, arr.nbytes)`,
    },
  ],

  "numpy-arrays-indexing": [
    {
      id: "np-idx-p1",
      title: "1. Filter In-Range Orders with Boolean Mask",
      difficulty: "Easy",
      points: 10,
      task: "Write `in_range(arr, low, high)` using NumPy boolean masking to return elements `low <= x <= high` as a Python list.",
      starterCode: `import numpy as np

def in_range(arr, low, high):
    a = np.asarray(arr)
    # Return matching values as a Python list
    pass
`,
      testCases: [
        {
          id: "np-idx-tc1",
          name: "Inclusive bounds",
          inputCode: "in_range([1, 2, 5, 10, 8, 0], 2, 8)",
          expectedOutput: "[2, 5, 8]",
        },
        {
          id: "np-idx-tc2",
          name: "No matches",
          inputCode: "in_range([1, 2, 3], 10, 20)",
          expectedOutput: "[]",
        },
      ],
      hint: "Combine two masks with `&` and parentheses: `(a >= low) & (a <= high)`.",
      solution: `import numpy as np

def in_range(arr, low, high):
    a = np.asarray(arr)
    return a[(a >= low) & (a <= high)].tolist()`,
    },
    {
      id: "np-idx-p2",
      title: "2. Safe Isolated Slice Copy",
      difficulty: "Medium",
      points: 20,
      task: "Write `safe_replace_first(arr, new_val)` that extracts a copy of the first 3 elements, sets index `0` of that copy to `new_val`, and returns `(original_first, copy_list)` proving the original array was NOT mutated.",
      starterCode: `import numpy as np

def safe_replace_first(arr, new_val):
    orig = np.array(arr, dtype=np.int64)
    # Create an isolated copy of orig[:3], mutate index 0, return (int(orig[0]), sub.tolist())
    pass
`,
      testCases: [
        {
          id: "np-idx-2-tc1",
          name: "Original stays intact",
          inputCode: "safe_replace_first([2, 5, 1, 2], 999)",
          expectedOutput: "(2, [999, 5, 1])",
        },
      ],
      hint: "Use `sub = orig[:3].copy()` before setting `sub[0] = new_val`.",
      solution: `import numpy as np

def safe_replace_first(arr, new_val):
    orig = np.array(arr, dtype=np.int64)
    sub = orig[:3].copy()
    sub[0] = new_val
    return (int(orig[0]), sub.tolist())`,
    },
  ],

  "numpy-broadcasting-statistics": [
    {
      id: "np-bcast-p1",
      title: "1. Multi-Tier Discount Matrix via Broadcasting",
      difficulty: "Medium",
      points: 20,
      task: "Write `discount_matrix(revenues, rates)` where `revenues` is 1-D (length `N`) and `rates` is 1-D (length `K`, e.g. `[0.05, 0.10]`). Return an `(N, K)` matrix of discounted revenues rounded to 2 decimals as `.tolist()`.",
      starterCode: `import numpy as np

def discount_matrix(revenues, rates):
    rev = np.asarray(revenues, dtype=np.float64)
    r = np.asarray(rates, dtype=np.float64)
    # Broadcast rev[:, None] with (1 - r)
    pass
`,
      testCases: [
        {
          id: "np-bcast-tc1",
          name: "2 orders x 2 discount rates",
          inputCode: "discount_matrix([100, 200], [0.10, 0.25])",
          expectedOutput: "[[90.0, 75.0], [180.0, 150.0]]",
        },
      ],
      hint: "Reshape `rev` to `(N, 1)` using `rev[:, None]` and multiply by `(1.0 - r)`.",
      solution: `import numpy as np

def discount_matrix(revenues, rates):
    rev = np.asarray(revenues, dtype=np.float64)[:, None]
    r = np.asarray(rates, dtype=np.float64)
    return np.round(rev * (1.0 - r), 2).tolist()`,
    },
    {
      id: "np-bcast-p2",
      title: "2. Zero-Safe Column Standardization (Z-Score)",
      difficulty: "Hard",
      points: 30,
      task: "Write `safe_zscore(X)` for a 2-D matrix `X`: subtract each column's mean (`axis=0`) and divide by its population std (`axis=0`, `ddof=0`). For any constant column where `std == 0`, output `0.0` (never `NaN`). Return `np.round(z, 4).tolist()`.",
      starterCode: `import numpy as np

def safe_zscore(X):
    arr = np.asarray(X, dtype=np.float64)
    # Compute mean, std, and use np.divide(..., out=..., where=...)
    pass
`,
      testCases: [
        {
          id: "np-bcast-2-tc1",
          name: "Constant second column stays 0",
          inputCode: "safe_zscore([[1, 5], [2, 5], [3, 5]])",
          expectedOutput: "[[-1.2247, 0.0], [0.0, 0.0], [1.2247, 0.0]]",
        },
      ],
      hint: "Use `np.divide(arr - mean, std, out=np.zeros_like(arr), where=std != 0)`.",
      solution: `import numpy as np

def safe_zscore(X):
    arr = np.asarray(X, dtype=np.float64)
    mean = arr.mean(axis=0)
    std = arr.std(axis=0)
    z = np.divide(arr - mean, std, out=np.zeros_like(arr), where=std != 0)
    return np.round(z, 4).tolist()`,
    },
  ],

  "numpy-two-dimensional-arrays": [
    {
      id: "np-2d-p1",
      title: "1. Row-Wise & Column-Wise Totals",
      difficulty: "Easy",
      points: 10,
      task: "Write `axis_totals(matrix)` that converts `matrix` to a 2-D `int64` array and returns `(col_totals_list, row_totals_list)` using `axis=0` and `axis=1`.",
      starterCode: `import numpy as np

def axis_totals(matrix):
    m = np.asarray(matrix, dtype=np.int64)
    pass
`,
      testCases: [
        {
          id: "np-2d-tc1",
          name: "3x2 matrix",
          inputCode: "axis_totals([[2, 100], [5, 200], [1, 50]])",
          expectedOutput: "([8, 350], [102, 205, 51])",
        },
      ],
      hint: "Return `(m.sum(axis=0).tolist(), m.sum(axis=1).tolist())`.",
      solution: `import numpy as np

def axis_totals(matrix):
    m = np.asarray(matrix, dtype=np.int64)
    return (m.sum(axis=0).tolist(), m.sum(axis=1).tolist())`,
    },
    {
      id: "np-2d-p2",
      title: "2. Row Probability Normalization",
      difficulty: "Medium",
      points: 20,
      task: "Write `normalize_rows(M)` that divides each row of a 2-D positive matrix `M` by its row sum so every row sums to `1.0`. Return `np.round(..., 4).tolist()`.",
      starterCode: `import numpy as np

def normalize_rows(M):
    arr = np.asarray(M, dtype=np.float64)
    # Divide by row sums with keepdims=True
    pass
`,
      testCases: [
        {
          id: "np-2d-2-tc1",
          name: "2x3 matrix",
          inputCode: "normalize_rows([[2, 2, 4], [1, 3, 0]])",
          expectedOutput: "[[0.25, 0.25, 0.5], [0.25, 0.75, 0.0]]",
        },
      ],
      hint: "Use `arr / arr.sum(axis=1, keepdims=True)`.",
      solution: `import numpy as np

def normalize_rows(M):
    arr = np.asarray(M, dtype=np.float64)
    return np.round(arr / arr.sum(axis=1, keepdims=True), 4).tolist()`,
    },
  ],

  "numpy-random-simulation": [
    {
      id: "np-rng-p1",
      title: "1. Reproducible Dice Simulation",
      difficulty: "Easy",
      points: 10,
      task: "Write `roll_dice(seed, n)` using `np.random.default_rng(seed)` to generate `n` integer rolls from 1 to 6 (inclusive) and return them as a Python list.",
      starterCode: `import numpy as np

def roll_dice(seed, n):
    rng = np.random.default_rng(seed)
    # Return n integers in [1, 6] inclusive as a list
    pass
`,
      testCases: [
        {
          id: "np-rng-tc1",
          name: "Seed 42 reproducibility",
          inputCode: "roll_dice(42, 5) == roll_dice(42, 5) and len(roll_dice(42, 5)) == 5 and min(roll_dice(42, 50)) >= 1 and max(roll_dice(42, 50)) <= 6",
          expectedOutput: "True",
        },
      ],
      hint: "Remember `rng.integers(low, high, size=n)` excludes `high`, so pass `1, 7`!",
      solution: `import numpy as np

def roll_dice(seed, n):
    rng = np.random.default_rng(seed)
    return rng.integers(1, 7, size=n).tolist()`,
    },
  ],

  "numpy-linear-algebra": [
    {
      id: "np-la-p1",
      title: "1. Solve Linear System & Check Residual",
      difficulty: "Medium",
      points: 20,
      task: "Write `solve_system(A, b)` that solves `Ax = b` using `np.linalg.solve` and returns `np.round(x, 4).tolist()`.",
      starterCode: `import numpy as np

def solve_system(A, b):
    A_arr = np.asarray(A, dtype=np.float64)
    b_arr = np.asarray(b, dtype=np.float64)
    pass
`,
      testCases: [
        {
          id: "np-la-tc1",
          name: "2x2 system",
          inputCode: "solve_system([[2, 1], [1, 3]], [5, 7])",
          expectedOutput: "[1.6, 1.8]",
        },
      ],
      hint: "Call `np.linalg.solve(A_arr, b_arr)` instead of inverting `A`.",
      solution: `import numpy as np

def solve_system(A, b):
    A_arr = np.asarray(A, dtype=np.float64)
    b_arr = np.asarray(b, dtype=np.float64)
    return np.round(np.linalg.solve(A_arr, b_arr), 4).tolist()`,
    },
  ],

  "numpy-missing-masked": [
    {
      id: "np-nan-p1",
      title: "1. Safe Mean Imputation for NaN and Inf",
      difficulty: "Medium",
      points: 20,
      task: "Write `impute_finite_mean(values)` that copies `values` as `float64`, replaces both `NaN` and `±inf` entries with the mean of finite entries (or `0.0` if none are finite), and returns `.tolist()`.",
      starterCode: `import numpy as np

def impute_finite_mean(values):
    out = np.asarray(values, dtype=np.float64).copy()
    # Replace non-finite values with finite mean
    pass
`,
      testCases: [
        {
          id: "np-nan-tc1",
          name: "Handles both nan and inf",
          inputCode: "impute_finite_mean([100.0, float('nan'), 200.0, float('inf')])",
          expectedOutput: "[100.0, 150.0, 200.0, 150.0]",
        },
        {
          id: "np-nan-tc2",
          name: "All non-finite returns 0.0",
          inputCode: "impute_finite_mean([float('nan'), float('-inf')])",
          expectedOutput: "[0.0, 0.0]",
          isHidden: true,
        },
      ],
      hint: "Use `valid = np.isfinite(out)` and `out[~valid] = out[valid].mean() if valid.any() else 0.0`.",
      solution: `import numpy as np

def impute_finite_mean(values):
    out = np.asarray(values, dtype=np.float64).copy()
    valid = np.isfinite(out)
    fill = out[valid].mean() if valid.any() else 0.0
    out[~valid] = fill
    return out.tolist()`,
    },
  ],
};
