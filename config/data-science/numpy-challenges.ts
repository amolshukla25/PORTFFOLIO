import type { PracticeExercise } from "../courses";

/**
 * Scientifically scaffolded interactive practice progression (Pyodide):
 * Level 1 (Easy): Simple single-step warm-up with everyday numbers
 * Level 2 (Easy/Medium): Apply one rule or inspection check
 * Level 3 (Medium): Real-life scenario (marks, prices, temperatures)
 * Level 4 (Hard): Edge-case / interview-ready guard
 */
export const NUMPY_CHALLENGES: Record<string, PracticeExercise[]> = {
  "numpy-what-why-purpose": [
    {
      id: "np-intro-p1",
      title: "Level 1 · Warm-Up: Add Bonus Marks (No Loop)",
      difficulty: "Easy",
      points: 10,
      task: "Convert `marks` into a NumPy array, add `bonus` to every mark at once without a `for` loop, and return the result as a Python list (`.tolist()`).",
      starterCode: `import numpy as np

def add_bonus(marks, bonus):
    arr = np.array(marks)
    # Add bonus to every mark in 1 line, then return .tolist()
    pass
`,
      testCases: [
        {
          id: "np-intro-1-tc1",
          name: "Add 5 bonus marks",
          inputCode: "add_bonus([60, 75, 80, 90], 5)",
          expectedOutput: "[65, 80, 85, 95]",
        },
        {
          id: "np-intro-1-tc2",
          name: "Add 0 bonus marks",
          inputCode: "add_bonus([10, 20], 0)",
          expectedOutput: "[10, 20]",
        },
      ],
      hint: "Write `return (arr + bonus).tolist()`.",
      solution: `import numpy as np

def add_bonus(marks, bonus):
    arr = np.array(marks)
    return (arr + bonus).tolist()`,
    },
    {
      id: "np-intro-p2",
      title: "Level 2 · Guided: Count Total Items & Shape",
      difficulty: "Easy",
      points: 15,
      task: "Convert `values` into a NumPy array and return `(arr.size, arr.ndim)` — the total number of items and how many dimensions it has.",
      starterCode: `import numpy as np

def count_info(values):
    arr = np.array(values)
    # Return (total_items, dimensions)
    pass
`,
      testCases: [
        {
          id: "np-intro-2-tc1",
          name: "Flat 1D list",
          inputCode: "count_info([10, 20, 30, 40])",
          expectedOutput: "(4, 1)",
        },
        {
          id: "np-intro-2-tc2",
          name: "2D table",
          inputCode: "count_info([[1, 2, 3], [4, 5, 6]])",
          expectedOutput: "(6, 2)",
        },
      ],
      hint: "Return `(arr.size, arr.ndim)`.",
      solution: `import numpy as np

def count_info(values):
    arr = np.array(values)
    return (arr.size, arr.ndim)`,
    },
    {
      id: "np-intro-p3",
      title: "Level 3 · Real Life: Shop Bill With GST",
      difficulty: "Medium",
      points: 20,
      task: "Convert `prices` into a `float64` NumPy array, add `rate` percent GST (e.g., `rate=18` multiplies by `1.18`), round to 2 decimals with `np.round(..., 2)`, and return `.tolist()`.",
      starterCode: `import numpy as np

def add_gst(prices, rate):
    arr = np.asarray(prices, dtype=np.float64)
    # Multiply by (1 + rate / 100), round to 2 decimals, and return .tolist()
    pass
`,
      testCases: [
        {
          id: "np-intro-3-tc1",
          name: "Standard GST 18%",
          inputCode: "add_gst([100, 200, 300], 18)",
          expectedOutput: "[118.0, 236.0, 354.0]",
        },
        {
          id: "np-intro-3-tc2",
          name: "5% GST",
          inputCode: "add_gst([1000, 250], 5)",
          expectedOutput: "[1050.0, 262.5]",
          isHidden: true,
        },
      ],
      hint: "Return `np.round(arr * (1.0 + rate / 100.0), 2).tolist()`.",
      solution: `import numpy as np

def add_gst(prices, rate):
    arr = np.asarray(prices, dtype=np.float64)
    return np.round(arr * (1.0 + rate / 100.0), 2).tolist()`,
    },
  ],

  "numpy-arrays-indexing": [
    {
      id: "np-idx-p1",
      title: "Level 1 · Warm-Up: Pick First N Items",
      difficulty: "Easy",
      points: 10,
      task: "Given a list `nums`, turn it into a NumPy array and return the first `n` items using slicing (`arr[:n]`) as a Python list.",
      starterCode: `import numpy as np

def first_n(nums, n):
    arr = np.array(nums)
    # Return the first n items as a Python list
    pass
`,
      testCases: [
        {
          id: "np-idx-1-tc1",
          name: "First 3 numbers",
          inputCode: "first_n([10, 20, 30, 40, 50], 3)",
          expectedOutput: "[10, 20, 30]",
        },
      ],
      hint: "Slice with `arr[:n]` and convert using `.tolist()`.",
      solution: `import numpy as np

def first_n(nums, n):
    arr = np.array(nums)
    return arr[:n].tolist()`,
    },
    {
      id: "np-idx-p2",
      title: "Level 2 · Guided: Filter Passing Marks",
      difficulty: "Easy",
      points: 15,
      task: "Use a boolean mask to keep only marks that are between `low` and `high` (inclusive) and return them as a Python list.",
      starterCode: `import numpy as np

def in_range(arr, low, high):
    a = np.asarray(arr)
    # Keep values where low <= x <= high
    pass
`,
      testCases: [
        {
          id: "np-idx-2-tc1",
          name: "Marks between 40 and 80",
          inputCode: "in_range([25, 40, 65, 80, 95], 40, 80)",
          expectedOutput: "[40, 65, 80]",
        },
        {
          id: "np-idx-2-tc2",
          name: "No matches",
          inputCode: "in_range([1, 2, 3], 10, 20)",
          expectedOutput: "[]",
        },
      ],
      hint: "Wrap each check in parentheses and join with `&`: `a[(a >= low) & (a <= high)].tolist()`.",
      solution: `import numpy as np

def in_range(arr, low, high):
    a = np.asarray(arr)
    return a[(a >= low) & (a <= high)].tolist()`,
    },
    {
      id: "np-idx-p3",
      title: "Level 3 · Safe Copy: Edit Without Changing Original",
      difficulty: "Medium",
      points: 20,
      task: "Take `arr[:3].copy()`, change its first item (`[0]`) to `new_val`, and return `(int(orig[0]), sub.tolist())` to prove the original array stayed safe.",
      starterCode: `import numpy as np

def safe_replace_first(arr, new_val):
    orig = np.array(arr, dtype=np.int64)
    # Use .copy() so changing sub[0] does not change orig[0]
    pass
`,
      testCases: [
        {
          id: "np-idx-3-tc1",
          name: "Original stays 2",
          inputCode: "safe_replace_first([2, 5, 1, 2], 999)",
          expectedOutput: "(2, [999, 5, 1])",
        },
      ],
      hint: "Write `sub = orig[:3].copy()`, set `sub[0] = new_val`, then return `(int(orig[0]), sub.tolist())`.",
      solution: `import numpy as np

def safe_replace_first(arr, new_val):
    orig = np.array(arr, dtype=np.int64)
    sub = orig[:3].copy()
    sub[0] = new_val
    return (int(orig[0]), sub.tolist())`,
    },
  ],

  "numpy-two-dimensional-arrays": [
    {
      id: "np-2d-p1",
      title: "Level 1 · Warm-Up: Total Per Row & Per Column",
      difficulty: "Easy",
      points: 10,
      task: "Given a 2D table `matrix`, return `(column_totals, row_totals)` as Python lists using `axis=0` (down columns) and `axis=1` (across rows).",
      starterCode: `import numpy as np

def axis_totals(matrix):
    m = np.asarray(matrix, dtype=np.int64)
    # Return (col_totals_list, row_totals_list)
    pass
`,
      testCases: [
        {
          id: "np-2d-1-tc1",
          name: "3 rows x 2 columns",
          inputCode: "axis_totals([[2, 100], [5, 200], [1, 50]])",
          expectedOutput: "([8, 350], [102, 205, 51])",
        },
      ],
      hint: "Use `m.sum(axis=0).tolist()` and `m.sum(axis=1).tolist()`.",
      solution: `import numpy as np

def axis_totals(matrix):
    m = np.asarray(matrix, dtype=np.int64)
    return (m.sum(axis=0).tolist(), m.sum(axis=1).tolist())`,
    },
    {
      id: "np-2d-p2",
      title: "Level 2 · Real Life: Flip Rows & Columns (Transpose)",
      difficulty: "Easy",
      points: 15,
      task: "Given a 2D table `table`, return its transposed version (rows flipped into columns) as `.tolist()`.",
      starterCode: `import numpy as np

def flip_table(table):
    m = np.asarray(table)
    pass
`,
      testCases: [
        {
          id: "np-2d-2-tc1",
          name: "2x3 becomes 3x2",
          inputCode: "flip_table([[1, 2, 3], [4, 5, 6]])",
          expectedOutput: "[[1, 4], [2, 5], [3, 6]]",
        },
      ],
      hint: "Return `m.T.tolist()`.",
      solution: `import numpy as np

def flip_table(table):
    m = np.asarray(table)
    return m.T.tolist()`,
    },
    {
      id: "np-2d-p3",
      title: "Level 3 · Challenge: Turn Row Counts Into Row Percentages",
      difficulty: "Medium",
      points: 20,
      task: "Divide every number in each row by that row's total so every row adds up to `1.0` (e.g., `[2, 2, 4]` -> `[0.25, 0.25, 0.5]`). Round to 4 decimals and return `.tolist()`.",
      starterCode: `import numpy as np

def normalize_rows(M):
    arr = np.asarray(M, dtype=np.float64)
    # Divide arr by arr.sum(axis=1, keepdims=True)
    pass
`,
      testCases: [
        {
          id: "np-2d-3-tc1",
          name: "Row totals equal 1.0",
          inputCode: "normalize_rows([[2, 2, 4], [1, 3, 0]])",
          expectedOutput: "[[0.25, 0.25, 0.5], [0.25, 0.75, 0.0]]",
        },
      ],
      hint: "Pass `keepdims=True` inside `arr.sum(axis=1, keepdims=True)` so shapes divide row-by-row.",
      solution: `import numpy as np

def normalize_rows(M):
    arr = np.asarray(M, dtype=np.float64)
    return np.round(arr / arr.sum(axis=1, keepdims=True), 4).tolist()`,
    },
  ],

  "numpy-broadcasting-statistics": [
    {
      id: "np-bcast-p1",
      title: "Level 1 · Warm-Up: Total Revenue From Units & Prices",
      difficulty: "Easy",
      points: 10,
      task: "Multiply `units` by `prices` element-by-element (no loop!) and return the total sum as a float.",
      starterCode: `import numpy as np

def total_revenue(units, prices):
    u = np.asarray(units, dtype=np.float64)
    p = np.asarray(prices, dtype=np.float64)
    pass
`,
      testCases: [
        {
          id: "np-bc-1-tc1",
          name: "3 orders",
          inputCode: "total_revenue([2, 5, 1], [100, 50, 200])",
          expectedOutput: "650.0",
        },
      ],
      hint: "Multiply `u * p`, call `.sum()`, and wrap with `float(...)`.",
      solution: `import numpy as np

def total_revenue(units, prices):
    u = np.asarray(units, dtype=np.float64)
    p = np.asarray(prices, dtype=np.float64)
    return float((u * p).sum())`,
    },
    {
      id: "np-bcast-p2",
      title: "Level 2 · Real Life: Compare Multiple Discount Rates at Once",
      difficulty: "Medium",
      points: 20,
      task: "Given `revenues` (like `[100, 200]`) and discount `rates` (like `[0.10, 0.25]`), build a 2D grid where each row is an order and each column is a discount scenario. Return `np.round(..., 2).tolist()`.",
      starterCode: `import numpy as np

def discount_matrix(revenues, rates):
    rev = np.asarray(revenues, dtype=np.float64)[:, None]
    r = np.asarray(rates, dtype=np.float64)
    # Multiply rev by (1.0 - r)
    pass
`,
      testCases: [
        {
          id: "np-bc-2-tc1",
          name: "2 orders x 2 discounts",
          inputCode: "discount_matrix([100, 200], [0.10, 0.25])",
          expectedOutput: "[[90.0, 75.0], [180.0, 150.0]]",
        },
      ],
      hint: "`rev[:, None] * (1.0 - r)` stretches both automatically.",
      solution: `import numpy as np

def discount_matrix(revenues, rates):
    rev = np.asarray(revenues, dtype=np.float64)[:, None]
    r = np.asarray(rates, dtype=np.float64)
    return np.round(rev * (1.0 - r), 2).tolist()`,
    },
    {
      id: "np-bcast-p3",
      title: "Level 3 · Pro Guard: Safe Division Without Divide-by-Zero NaNs",
      difficulty: "Hard",
      points: 30,
      task: "Standardize each column of `X` using `(X - mean) / std`, but if a column never changes (`std == 0`), output `0.0` instead of `NaN`. Return `np.round(z, 4).tolist()`.",
      starterCode: `import numpy as np

def safe_zscore(X):
    arr = np.asarray(X, dtype=np.float64)
    mean = arr.mean(axis=0)
    std = arr.std(axis=0)
    # Use np.divide(..., out=np.zeros_like(arr), where=std != 0)
    pass
`,
      testCases: [
        {
          id: "np-bc-3-tc1",
          name: "Constant column stays 0.0",
          inputCode: "safe_zscore([[1, 5], [2, 5], [3, 5]])",
          expectedOutput: "[[-1.2247, 0.0], [0.0, 0.0], [1.2247, 0.0]]",
        },
      ],
      hint: "Write `z = np.divide(arr - mean, std, out=np.zeros_like(arr), where=std != 0)`.",
      solution: `import numpy as np

def safe_zscore(X):
    arr = np.asarray(X, dtype=np.float64)
    mean = arr.mean(axis=0)
    std = arr.std(axis=0)
    z = np.divide(arr - mean, std, out=np.zeros_like(arr), where=std != 0)
    return np.round(z, 4).tolist()`,
    },
  ],

  "numpy-random-simulation": [
    {
      id: "np-rng-p1",
      title: "Level 1 · Warm-Up: Roll a Fair 6-Sided Die",
      difficulty: "Easy",
      points: 10,
      task: "Use `np.random.default_rng(seed)` to roll a 6-sided die (`1` to `6`) `n` times and return the rolls as a Python list.",
      starterCode: `import numpy as np

def roll_dice(seed, n):
    rng = np.random.default_rng(seed)
    # Remember: upper limit in rng.integers is excluded!
    pass
`,
      testCases: [
        {
          id: "np-rng-1-tc1",
          name: "Repeatable rolls in 1..6",
          inputCode: "roll_dice(42, 5) == roll_dice(42, 5) and len(roll_dice(42, 5)) == 5 and min(roll_dice(42, 50)) >= 1 and max(roll_dice(42, 50)) <= 6",
          expectedOutput: "True",
        },
      ],
      hint: "Use `rng.integers(1, 7, size=n).tolist()` so `6` is included.",
      solution: `import numpy as np

def roll_dice(seed, n):
    rng = np.random.default_rng(seed)
    return rng.integers(1, 7, size=n).tolist()`,
    },
  ],

  "numpy-linear-algebra": [
    {
      id: "np-la-p1",
      title: "Level 1 · Warm-Up: Solve Two Equations (Ax = b)",
      difficulty: "Medium",
      points: 20,
      task: "Use `np.linalg.solve(A, b)` to find the unknown values `x` for equations `Ax = b`, and return `np.round(x, 4).tolist()`.",
      starterCode: `import numpy as np

def solve_system(A, b):
    A_arr = np.asarray(A, dtype=np.float64)
    b_arr = np.asarray(b, dtype=np.float64)
    pass
`,
      testCases: [
        {
          id: "np-la-1-tc1",
          name: "Solve 2x + y = 5 and x + 3y = 7",
          inputCode: "solve_system([[2, 1], [1, 3]], [5, 7])",
          expectedOutput: "[1.6, 1.8]",
        },
      ],
      hint: "Return `np.round(np.linalg.solve(A_arr, b_arr), 4).tolist()`.",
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
      title: "Level 1 · Warm-Up: Count How Many Values Are Missing",
      difficulty: "Easy",
      points: 10,
      task: "Return the count of `NaN` (missing) values in `values` as an integer (`int(...)`).",
      starterCode: `import numpy as np

def count_missing(values):
    arr = np.asarray(values, dtype=np.float64)
    # Count NaNs using np.isnan(arr)
    pass
`,
      testCases: [
        {
          id: "np-nan-1-tc1",
          name: "Two NaNs",
          inputCode: "count_missing([10, float('nan'), 20, float('nan')])",
          expectedOutput: "2",
        },
      ],
      hint: "Use `int(np.isnan(arr).sum())`.",
      solution: `import numpy as np

def count_missing(values):
    arr = np.asarray(values, dtype=np.float64)
    return int(np.isnan(arr).sum())`,
    },
    {
      id: "np-nan-p2",
      title: "Level 2 · Real Life: Repair Missing & Infinite Values Safely",
      difficulty: "Medium",
      points: 20,
      task: "Copy `values` as `float64`, replace any `NaN` or `±inf` with the average of the valid numbers (or `0.0` if none are valid), and return `.tolist()`.",
      starterCode: `import numpy as np

def impute_finite_mean(values):
    out = np.asarray(values, dtype=np.float64).copy()
    # Find valid numbers with np.isfinite(out)
    pass
`,
      testCases: [
        {
          id: "np-nan-2-tc1",
          name: "Repairs both NaN and Inf",
          inputCode: "impute_finite_mean([100.0, float('nan'), 200.0, float('inf')])",
          expectedOutput: "[100.0, 150.0, 200.0, 150.0]",
        },
        {
          id: "np-nan-2-tc2",
          name: "All broken returns 0.0",
          inputCode: "impute_finite_mean([float('nan'), float('-inf')])",
          expectedOutput: "[0.0, 0.0]",
          isHidden: true,
        },
      ],
      hint: "Use `valid = np.isfinite(out)`, compute `fill = out[valid].mean() if valid.any() else 0.0`, then set `out[~valid] = fill`.",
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
