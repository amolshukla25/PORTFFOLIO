import type { SkillLab } from "../skill-labs";

/**
 * Foundational opening lesson for the NumPy module:
 * answers "What is NumPy?", "Why is it used?", "What is its purpose?",
 * and compares Python lists vs NumPy ndarrays vs pandas DataFrames.
 */
export const NUMPY_INTRO_LAB: SkillLab = {
  id: "numpy-what-why-purpose",
  title: "What is NumPy? Purpose, Memory Model & Why Data Scientists Use It",
  summary:
    "Understand what NumPy is, why standard Python lists struggle on numerical data, how NumPy's contiguous ndarray works under the hood, and where NumPy sits in the AI/ML stack.",
  duration: "75 mins",
  readingTime: "14 mins read",
  customSetup: `No external dataset is required for this first lesson—you only need Python and NumPy:

\`\`\`bash
python -m venv .venv
# Activate your environment, then install NumPy:
python -m pip install numpy
\`\`\`

You can also run the interactive practice exercises at the bottom of this page directly in your browser without installing anything locally.`,
  whyItMatters: `### What Is NumPy?
**NumPy** (short for **Numerical Python**) is the foundational open-source library for fast numerical and array computing in Python. Created by **Travis Oliphant in 2005** (unifying earlier libraries *Numeric* and *Numarray*), NumPy introduces one core data structure: the **\`ndarray\`** (N-dimensional array).

### Why Is NumPy Used? (The Problem It Solves)
Standard Python **lists** were built for flexibility, not heavy math:
1. **Scattered Memory (Pointer Indirection):** A Python \`list\` does not store numbers directly side-by-side. It stores an array of *memory pointers*, and each pointer points to a separate Python \`int\` or \`float\` object scattered across RAM. Each object also carries reference counts and type headers (~28+ bytes per integer instead of 8 bytes).
2. **Slow Python Loops:** When you add 10% to 1,000,000 prices in a Python \`for\` loop, Python has to check the data type of *every single element* one by one at runtime.
3. **No Built-in Matrix / Vector Math:** In plain Python, \`[1, 2, 3] * 2\` duplicates the list to \`[1, 2, 3, 1, 2, 3]\` instead of multiplying each number by 2!

**How NumPy solves this:**
- **Homogeneous Contiguous Memory:** All elements share **one fixed data type** (\`dtype\`, e.g., \`int64\` or \`float64\`) and sit **back-to-back in a single contiguous block of RAM**.
- **Compiled C / Fortran Backend:** Operations like \`arr * 2\` or \`arr.sum()\` hand the whole memory buffer to pre-compiled C/BLAS routines (and CPU SIMD vector instructions), eliminating Python's per-element interpreter loop overhead.

### What Is the Purpose of NumPy in Data Science & AI?
NumPy is the **bedrock engine** of the entire Python Data Science and AI ecosystem:
- **pandas** stores every DataFrame column internally as NumPy (or Arrow) arrays.
- **scikit-learn** expects NumPy 2-D feature matrices \`X\` and 1-D target vectors \`y\`.
- **Matplotlib & Seaborn** plot values stored in NumPy arrays.
- **SciPy** builds scientific optimization, statistics, and signal processing on top of NumPy.
- **PyTorch & TensorFlow** mirror NumPy's exact API (\`shape\`, \`ndim\`, \`dtype\`, broadcasting, slicing) for GPU tensors.

### Real-World Applications of NumPy
| Domain | How Data Is Represented as a NumPy \`ndarray\` | Dimension |
|---|---|---|
| **Sales & Finance** | Daily prices, returns, order quantities | 1-D vector \`(n,)\` |
| **Machine Learning Tabular Data** | \`n\` samples × \`m\` features matrix | 2-D matrix \`(n, m)\` |
| **Images & Computer Vision** | Height × Width × RGB color channels | 3-D tensor \`(H, W, 3)\` |
| **Video / Deep Learning Batches** | Batch × Height × Width × Channels | 4-D tensor \`(B, H, W, C)\` |`,

  explanation: `### Python \`list\` vs NumPy \`ndarray\` vs pandas \`DataFrame\`
Choosing the right tool is a classic beginner and interview question:

| Feature | Python \`list\` | NumPy \`ndarray\` | pandas \`DataFrame\` |
|---|---|---|---|
| **Data types** | Mixed (\`[1, "a", True]\`) | Single uniform \`dtype\` | Mixed *across* columns, uniform *within* a column |
| **Memory layout** | Scattered pointers to objects | Contiguous raw bytes | Column-wise NumPy/Arrow buffers + index labels |
| **Math operators** | \`[1, 2] * 2 == [1, 2, 1, 2]\` | \`np.array([1, 2]) * 2 == [2, 4]\` | Column-aligned math with labels |
| **Best used for** | General scripting, small collections, building records | Fast numerical math, linear algebra, ML matrices, simulations | Cleaning CSV/SQL tables, mixed types, groupby, joins |

### The 4 Core Properties of Every NumPy Array
Whenever you inspect a NumPy array, check these four attributes:
1. **\`arr.ndim\`** — Number of axes/dimensions (1 for vector, 2 for table/matrix, 3 for volume/RGB image).
2. **\`arr.shape\`** — Tuple showing the exact size along each axis, e.g. \`(4,)\` or \`(3, 4)\`.
3. **\`arr.size\`** — Total count of elements (product of \`shape\`).
4. **\`arr.dtype\`** — Exact binary data type of every element (\`int64\`, \`float64\`, \`bool\`, etc.).

### What Vectorization Really Means
**Vectorization** means expressing element-by-element math as whole-array operations (\`prices * 1.18\`) instead of writing a Python \`for\` loop. You write cleaner, shorter code that reads like math *and* delegates the loop to fast compiled C code.`,

  language: "python",
  example: `import sys
import numpy as np

# 1. Standard Python list: mixed pointers, no elementwise math
py_prices = [100, 200, 300, 400]
taxed_list = [p * 1.18 for p in py_prices]

# 2. NumPy ndarray: contiguous typed memory + vectorized math
np_prices = np.array([100, 200, 300, 400], dtype=np.float64)
taxed_array = np_prices * 1.18

print("Python list result:", taxed_list)
print("NumPy array result:", taxed_array)
print("Shape / ndim / size / dtype:", np_prices.shape, np_prices.ndim, np_prices.size, np_prices.dtype)
print("Python list container bytes:", sys.getsizeof(py_prices), "| NumPy buffer bytes:", np_prices.nbytes)`,

  output: `Python list result: [118.0, 236.0, 354.0, 472.0]
NumPy array result: [118. 236. 354. 472.]
Shape / ndim / size / dtype: (4,) 1 4 float64
Python list container bytes: 88 | NumPy buffer bytes: 32`,

  codeLineByLine: [
    {
      line: "import sys",
      explanation:
        "Imports Python's built-in `sys` module so we can call `sys.getsizeof(...)` to inspect how many bytes the Python list container takes in memory.",
    },
    {
      line: "import numpy as np",
      explanation:
        "Loads the NumPy library under the universal community alias `np`. Using `np` keeps code concise and readable across all tutorials and production codebases.",
    },
    {
      line: "py_prices = [100, 200, 300, 400]",
      explanation:
        "Creates a standard Python list holding references (pointers) to 4 separate integer objects in memory.",
    },
    {
      line: "taxed_list = [p * 1.18 for p in py_prices]",
      explanation:
        "Because a Python list cannot multiply every item by `1.18` directly (`py_prices * 1.18` raises a `TypeError`), we must write an explicit loop/comprehension to visit each element in Python.",
    },
    {
      line: "np_prices = np.array([100, 200, 300, 400], dtype=np.float64)",
      explanation:
        "Converts the Python list into a contiguous NumPy `ndarray` and explicitly sets `dtype=np.float64` (8-byte IEEE floating-point numbers) because prices and tax calculations involve decimals.",
    },
    {
      line: "taxed_array = np_prices * 1.18",
      explanation:
        "Vectorized multiplication: NumPy broadcasts the scalar `1.18` across the whole buffer and computes all 4 products in compiled C code without a Python `for` loop.",
    },
    {
      line: "print('Shape / ndim / size / dtype:', np_prices.shape, ...)",
      explanation:
        "Prints the 4 fundamental array metadata attributes: `(4,)` means a 1-D vector of length 4; `ndim=1`; `size=4` total items; `dtype=float64`.",
    },
    {
      line: "print('Python list container bytes:', sys.getsizeof(py_prices), '| NumPy buffer bytes:', np_prices.nbytes)",
      explanation:
        "Compares memory footprint: `py_prices` alone uses 88 bytes *just for the pointer list* (plus ~112 bytes for the 4 integer objects = ~200 bytes total), whereas `np_prices.nbytes` stores all 4 `float64` values directly in 32 bytes (4 × 8 bytes).",
    },
  ],

  visualizationTips: [
    "Picture a Python list as a coat-check ticket board: the list holds tickets (pointers), and you have to walk to 4 separate lockers in RAM to fetch each number.",
    "Picture a NumPy ndarray as an egg carton: every slot holds the exact same size/type of item packed shoulder-to-shoulder, so the CPU knows slot `i` is always at `start_address + i * itemsize`.",
    "Remember: `shape` tells you the dimensions like `(rows, cols)`, while `size` is always `rows * cols`.",
  ],

  tipsAndTricks: [
    "Always import NumPy as `import numpy as np` — every Data Science codebase and interview expects this convention.",
    "Specify `dtype=np.float64` (or `float`) upfront when creating arrays that will undergo division, scaling, or standardization.",
    "Avoid growing a NumPy array inside a loop with `np.append()` — it copies the entire array on every iteration (`O(n^2)`). Collect in a Python list first, then convert once with `np.array(...)`.",
  ],

  tasks: [
    {
      level: "Easy",
      task: "Convert the Python list `[10, 20, 30, 40, 50]` into a NumPy `float64` array and print its `shape`, `ndim`, `size`, and `dtype`.",
      check: "shape is (5,), ndim is 1, size is 5, dtype is float64.",
      hint: "Pass `dtype=np.float64` as the second argument to `np.array(...)`.",
      solution: `import numpy as np
arr = np.array([10, 20, 30, 40, 50], dtype=np.float64)
print(arr.shape, arr.ndim, arr.size, arr.dtype)`,
    },
    {
      level: "Medium",
      task: "Compare Python list `* 2` vs NumPy array `* 2` on `[1, 2, 3]` and print both results.",
      check: "Python list becomes `[1, 2, 3, 1, 2, 3]`; NumPy array becomes `[2 4 6]`.",
      hint: "Create `lst = [1, 2, 3]` and `arr = np.array(lst)`, then multiply each by `2`.",
      solution: `import numpy as np
lst = [1, 2, 3]
arr = np.array(lst)
print("List * 2:", lst * 2)
print("Array * 2:", arr * 2)`,
    },
    {
      level: "Hard",
      task: "Observe type upcasting: pass a mixed list `[1, 2.5, 3]` and `[1, '2', 3]` into `np.array(...)` and explain why NumPy changed the `dtype`.",
      check: "`[1, 2.5, 3]` upcasts to `float64`; `[1, '2', 3]` upcasts to string (`<U...`) because an ndarray can only hold ONE dtype.",
      hint: "Print `arr.dtype` for both arrays.",
      solution: `import numpy as np
a = np.array([1, 2.5, 3])
b = np.array([1, "2", 3])
print("int + float ->", a, a.dtype)
print("int + str   ->", b, b.dtype)`,
    },
    {
      level: "Professional",
      task: "Demonstrate why `np.append` inside a loop is an anti-pattern and convert a pre-built Python list into an ndarray in one call.",
      check: "Verify both produce identical arrays `[0, 1, ..., 999]` and explain why building the list first avoids repeated memory reallocation.",
      hint: "Build `rows = [i * 2 for i in range(1000)]` then call `np.array(rows)`.",
      solution: `import numpy as np
data = [i * 2 for i in range(1000)]
arr = np.array(data, dtype=np.int64)
assert arr.shape == (1000,) and arr[-1] == 1998
print("Built in single allocation:", arr.shape, arr.nbytes, "bytes")`,
    },
  ],

  interviewQuestions: [
    {
      type: "Theoretical",
      difficulty: "Easy",
      question: "What is NumPy, and why is a NumPy `ndarray` much faster and more memory-efficient than a Python `list` for numerical computation?",
      answer:
        "NumPy (Numerical Python) provides the homogeneous, N-dimensional `ndarray`. It beats Python lists for three reasons: (1) **Contiguous memory** — elements of a single `dtype` sit side-by-side in RAM instead of scattered `PyObject` pointers, improving CPU cache locality and shrinking memory per element; (2) **No per-element type checks** — Python loops check element types at runtime on every step, whereas NumPy checks the `dtype` once; (3) **Compiled C/SIMD/BLAS kernels** — vectorized operations execute tight C loops and CPU vector instructions.",
      trap: "Don't say 'NumPy makes every operation O(1)' or 'NumPy is always faster for 5 elements.' On tiny arrays, NumPy function-call overhead can be slower than plain Python; its speed shines on large arrays and matrix operations.",
    },
    {
      type: "Theoretical",
      difficulty: "Medium",
      question: "When would you choose a Python `list`, a NumPy `ndarray`, or a pandas `DataFrame`?",
      answer:
        "Use a **Python `list`** for general-purpose dynamic collections, heterogeneous items, or when appending items incrementally before converting. Use a **NumPy `ndarray`** for homogeneous numerical computation, linear algebra, multi-dimensional grids (images/tensors), and ML feature matrices. Use a **pandas `DataFrame`** for tabular data with named columns, mixed column types (dates, strings, floats), missing-value handling, SQL-style joins, and groupby aggregations.",
      trap: "Candidates often say 'always use pandas.' In ML training loops, image processing, or custom numerical algorithms, pandas index-alignment overhead slows things down—extracting `.to_numpy()` is standard.",
    },
    {
      type: "Theoretical",
      difficulty: "Medium",
      question: "What happens if you pass mixed data types like `[1, 2.5, 'hello']` into `np.array()`?",
      answer:
        "Because an `ndarray` must store one uniform `dtype` across every element, NumPy **upcasts** all elements to the most general compatible type in the hierarchy (`bool -> int -> float -> complex -> string -> object`). For `[1, 2.5, 'hello']`, all elements become Unicode strings (`<U32`), which silently breaks arithmetic unless caught.",
      trap: "Forgetting this silent string upcasting when cleaning dirty CSV columns is a classic real-world bug.",
    },
    {
      type: "Practical",
      difficulty: "Easy",
      question: "Given `prices = [120, 250, 80, 400]` and a 10% discount, write a NumPy function `apply_discount(prices, pct)` that returns a `float64` array of discounted prices without using a Python `for` loop.",
      answer:
        "Convert the input once with `np.asarray(prices, dtype=np.float64)` and multiply by `(1 - pct / 100.0)` vectorized.",
      code: `import numpy as np

def apply_discount(prices, pct):
    arr = np.asarray(prices, dtype=np.float64)
    return arr * (1.0 - pct / 100.0)

print(apply_discount([120, 250, 80, 400], 10))  # [108. 225.  72. 360.]`,
      trap: "Using `np.array(prices)` without `dtype=np.float64` works when multiplying by a float, but `np.asarray(..., dtype=np.float64)` guarantees consistent output dtype even when `pct=0`.",
    },
    {
      type: "Practical",
      difficulty: "Medium",
      question: "How do you compute the total memory (in bytes) used by a `1000 x 50` `float64` matrix vs a `float32` matrix, and verify it in NumPy?",
      answer:
        "`1000 * 50 = 50,000` elements. `float64` takes 8 bytes per element (`400,000` bytes ≈ 390.6 KB); `float32` takes 4 bytes per element (`200,000` bytes ≈ 195.3 KB). You verify with `arr.nbytes` and `arr.itemsize`.",
      code: `import numpy as np

m64 = np.zeros((1000, 50), dtype=np.float64)
m32 = np.zeros((1000, 50), dtype=np.float32)
print("float64 bytes:", m64.nbytes, "itemsize:", m64.itemsize)
print("float32 bytes:", m32.nbytes, "itemsize:", m32.itemsize)`,
      trap: "Using `sys.getsizeof(arr)` includes the ~128-byte Python wrapper header; `arr.nbytes` measures the exact data buffer size (`size * itemsize`).",
    },
  ],
};
