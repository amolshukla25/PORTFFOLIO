import type { SkillLab } from "../skill-labs";

export type LabEnrichment = Partial<
  Pick<
    SkillLab,
    | "whyItMatters"
    | "explanation"
    | "codeLineByLine"
    | "interviewQuestions"
    | "visualizationTips"
    | "tipsAndTricks"
  >
>;

export const NUMPY_ENRICHMENTS_PART_1: Record<string, LabEnrichment> = {
  "numpy-arrays-indexing": {
    whyItMatters: `### Why Arrays, Shapes & Filtering Matter (In Simple Words)
Whenever you work with real data—like shop orders, student marks, or daily temperatures—you need a clean way to store numbers and quickly pick only the ones that match a rule (for example, *"show all orders of 2 or more units"*).

- **Why not just normal Python lists?** With a normal list, you cannot write \`marks[marks >= 50]\` in one clean line, and Python lets text accidentally sneak into a list of numbers.
- **Why check \`shape\` and \`dtype\` first?** Think of \`shape\` as checking *"How many rows and columns are on this sheet?"* and \`dtype\` as checking *"Are these whole numbers or decimals?"* Checking them early stops most beginner errors!
- **Why copy vs view matters:** A simple slice like \`a[1:3]\` works like a **window** looking at the same original array. If you change a value inside that window without \`.copy()\`, you accidentally edit your original data too!`,
    explanation: `### Step-by-Step Guide to Arrays, Slicing & Filtering
1. **Creating an Array:** \`np.array([2, 5, 1, 2], dtype=np.int64)\` packs 4 whole numbers neatly side-by-side.
2. **Three Quick Checks:**
   - \`shape\` -> tells you the size (e.g., \`(4,)\` means 4 items in 1 row).
   - \`ndim\` -> tells you how many directions it has (\`1\` for a flat list, \`2\` for a table).
   - \`size\` -> tells you the total count of numbers (\`4\`).
3. **Picking Items (Indexing & Slicing):** Counting starts at **0** (\`a[0]\` is the 1st item). \`a[1:3]\` picks positions \`1\` and \`2\` (it always stops *before* \`3\`).
4. **Filtering With a Yes/No Mask:** Writing \`a >= 2\` checks every number and builds a Yes/No list: \`[True, True, False, True]\`. Putting that inside \`a[...]\` keeps only the \`True\` values—and safely gives you a **brand-new copy**!
5. **View (Window) vs Copy (Backup):** A plain slice \`a[:3]\` is a **view** (linked to \`a\`). Calling \`a[:3].copy()\` makes an independent **copy** so your original array stays untouched.`,
    codeLineByLine: [
      {
        line: "a = np.array([2, 5, 1, 2], dtype=np.int64)",
        explanation:
          "Converts a 4-item Python list into a contiguous NumPy ndarray and forces 64-bit signed integer storage (`int64`) so element byte size is explicit across Windows, macOS, and Linux.",
      },
      {
        line: "print(a.shape, a.ndim, a.size)",
        explanation:
          "Inspects the array's structure before doing math: `(4,)` means 1 axis of length 4, `ndim=1` confirms it is 1-dimensional, and `size=4` confirms total elements.",
      },
      {
        line: "print(a[a >= 2])",
        explanation:
          "Two steps happen here: first `a >= 2` produces the boolean mask `[True, True, False, True]`; then `a[mask]` selects only elements where the mask is `True`, returning `[2 5 2]` as a new copy.",
      },
    ],
    visualizationTips: [
      "Think of a boolean mask like a stencil placed over your array: holes (`True`) let values through, solid parts (`False`) block them.",
      "Always check `arr.base is None` (or `np.shares_memory(a, b)`) when debugging whether a slice accidentally shares memory.",
    ],
    tipsAndTricks: [
      "Use `&` (and), `|` (or), and `~` (not) for NumPy boolean masks—and ALWAYS wrap each condition in parentheses: `(a >= 2) & (a < 5)`. Python's `and`/`or` keywords raise `ValueError` on arrays.",
      "In pandas -> NumPy handoffs, `df['units'].to_numpy(copy=True)` guarantees mutating the NumPy array never corrupts your DataFrame.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "What is the difference between a NumPy view and a copy, and which indexing operations return which?",
        answer:
          "A **view** shares the same underlying memory buffer as the original array (only metadata like shape/strides changes), so mutating the view mutates the original. Basic **slicing** (`a[1:4]`, `a[::2]`, `reshape` when contiguous) returns a view. A **copy** allocates fresh independent memory; **boolean masking** (`a[a > 2]`), **fancy integer indexing** (`a[[0, 2]]`), and explicit `.copy()` always return copies.",
        trap: "Assuming `sub = a[:3]` is safe to modify in place without `.copy()` is one of the most common data-corruption bugs in interviews.",
      },
      {
        type: "Practical",
        difficulty: "Easy",
        question: "Given a 1-D NumPy array `orders`, return a new array containing only values between 2 and 8 (inclusive) without modifying `orders`.",
        answer: "Use a parenthesized compound boolean mask with `&`. Because boolean indexing returns a copy, `orders` stays untouched.",
        code: `import numpy as np

def filter_orders(orders):
    arr = np.asarray(orders)
    mask = (arr >= 2) & (arr <= 8)
    return arr[mask]

print(filter_orders([1, 2, 5, 10, 8, 0]))  # [2 5 8]`,
        trap: "Writing `2 <= arr <= 8` or `(arr >= 2) and (arr <= 8)` raises `ValueError: The truth value of an array with more than one element is ambiguous`.",
      },
    ],
  },

  "numpy-broadcasting-statistics": {
    whyItMatters: `### Why Broadcasting & Safe Division Matter (In Simple Words)
Often your arrays have different sizes—for example, you have **11 order totals** and want to test **3 discount rates** (\`5%\`, \`10%\`, \`15%\`) all at once without writing loops or copying data.

- **Broadcasting** is NumPy's smart shortcut: if one dimension is size \`1\`, NumPy automatically stretches it across the matching table—no extra memory wasted!
- **Weighted averages & zero checks** prevent common real-life mistakes: giving a 1-item order the same weight as a 100-item order, or accidentally dividing by \`0\` and filling your table with \`NaN\` errors.`,
    explanation: `### How Broadcasting Works (Read From Right to Left!)
1. **The Golden Rule:** Compare the two shapes from **right to left**. Two sizes work together if they are **equal**, OR **one of them is \`1\`** (or missing).
   - Example that works: \`(11, 1)\` and \`(3,)\` -> right side \`1\` stretches to \`3\`, left side \`11\` stays \`11\` -> result is a \`(11, 3)\` table!
   - Example that fails: \`(11,)\` and \`(3,)\` -> right side \`11\` vs \`3\` don't match -> **Error!** Fix it by turning \`(11,)\` into a 1-column table \`(11, 1)\` using \`[:, None]\`.
2. **Element-by-Element \`*\` vs \`np.dot\`:** \`units * prices\` multiplies row-by-row to give 11 revenues. \`np.dot(units, prices)\` multiplies AND adds them into one grand total.
3. **Safe Zero-Division Guard:** If a column has the same number in every row (like \`[5, 5, 5]\`), its spread (\`std\`) is \`0\`. Dividing by \`0\` gives \`NaN\`. Using \`np.divide(num, den, out=np.zeros_like(num), where=den != 0)\` safely puts \`0.0\` instead of crashing or creating \`NaN\`.`,
    codeLineByLine: [
      {
        line: "units = net['units'].to_numpy()",
        explanation:
          "Extracts the `units` column from the non-returned pandas DataFrame as a fast 1-D NumPy array so arithmetic runs without DataFrame index alignment overhead.",
      },
      {
        line: "prices = net['unit_price'].to_numpy()",
        explanation:
          "Extracts the matching `unit_price` column in the exact same row order so position `i` in `units` aligns with position `i` in `prices`.",
      },
      {
        line: "revenue = units * prices",
        explanation:
          "Performs elementwise multiplication (`units[i] * prices[i]`) across all 11 orders in compiled C code, producing a 1-D `revenue` array of shape `(11,)`.",
      },
      {
        line: "print(revenue.sum())",
        explanation:
          "Aggregates the 11 individual order revenues into total net revenue (`4450`) in one C reduction pass.",
      },
    ],
    visualizationTips: [
      "Write both shapes right-aligned on paper (`(11, 1)` over `( , 3)`). Wherever one side has `1`, imagine stretching it like rubber to match the other side.",
      "Standardization `(x - mean) / std` centers every column at `0` and scales spread to `1`—visualize shifting a cloud to the origin and squeezing it to unit width.",
    ],
    tipsAndTricks: [
      "Use `arr[:, None]` (or `np.newaxis`) instead of `arr.reshape(-1, 1)` when adding a broadcasting axis—it works for any length cleanly.",
      "Always pass `out=` to `np.divide(..., where=...)`! If you omit `out=`, NumPy leaves uninitialized garbage memory in the masked positions.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Explain NumPy's broadcasting rules. Will arrays of shape `(5, 1, 4)` and `(3, 4)` broadcast together? What is the output shape?",
        answer:
          "NumPy compares shapes right-to-left (trailing dimensions first). Dimensions match if they are equal or one is `1`; missing leading dimensions are treated as `1`. Aligning `(5, 1, 4)` and `(1, 3, 4)`: `4 == 4` (ok), `1 vs 3 -> 3` (ok), `5 vs 1 -> 5` (ok). Yes, they broadcast to shape **`(5, 3, 4)`**.",
        trap: "Comparing shapes from the left (`5` vs `3`) leads candidates to wrongly say incompatible.",
      },
      {
        type: "Practical",
        difficulty: "Hard",
        question: "Write a function `safe_zscore(X)` that standardizes each column of a 2-D float matrix `X` to mean 0 and std 1, returning 0 for any constant column (where std == 0) without producing NaNs.",
        answer:
          "Compute column means and stds with `axis=0` (keeping column alignment), then use `np.divide` with both `out=np.zeros_like(centered)` and `where=std != 0`.",
        code: `import numpy as np

def safe_zscore(X):
    arr = np.asarray(X, dtype=np.float64)
    mean = arr.mean(axis=0)
    std = arr.std(axis=0)
    centered = arr - mean
    return np.divide(centered, std, out=np.zeros_like(centered), where=std != 0)

data = [[1, 5], [2, 5], [3, 5]]
print(safe_zscore(data))`,
        trap: "Forgetting `out=np.zeros_like(...)` causes uninitialized memory values in the constant column!",
      },
    ],
  },

  "numpy-dimensional-data": {
    whyItMatters: `### Why 1-D Vectors & Axis Semantics Matter
A 1-D array (vector) is the simplest building block in NumPy—used for time-series measurements, target labels \`y\`, single feature columns, and model weights.

Knowing the exact difference between shape \`(12,)\` (1-D vector), \`(1, 12)\` (row matrix), and \`(12, 1)\` (column matrix) prevents shape mismatches when feeding data into scikit-learn, linear algebra, or Matplotlib.`,
    explanation: `### Mastering 1-D Arrays, Slicing & Memory Sharing
- **Shape \`(n,)\`:** Has only **one** axis (axis 0), length \`n\`. Notice the trailing comma in \`(12,)\`—that tells Python it is a 1-tuple, not the integer \`12\`.
- **Full Slice Syntax \`arr[start:stop:step]\`:**
  - \`arr[:3]\` -> first 3 elements (indices 0, 1, 2).
  - \`arr[-2:]\` -> last 2 elements.
  - \`arr[::2]\` -> every 2nd element (indices 0, 2, 4...).
  - \`arr[::-1]\` -> reversed view without copying data.
- **View Trap:** \`view = units[:3]\` points to the exact same bytes in RAM as \`units\`. Changing \`view[0] = 99\` also changes \`units[0]\` to \`99\`!`,
    codeLineByLine: [
      {
        line: "units = df['units'].to_numpy()",
        explanation:
          "Converts the pandas Series `df['units']` into a 1-D NumPy array of length 12.",
      },
      {
        line: "print(units)",
        explanation:
          "Displays all 12 integer unit counts in order so we can visually verify values before slicing or aggregating.",
      },
      {
        line: "print('shape:', units.shape, 'axis:', units.ndim)",
        explanation:
          "Confirms `(12,)` (1-D vector with 12 elements) and `ndim=1` (one axis).",
      },
      {
        line: "print('first 3:', units[:3])",
        explanation:
          "Slices positions `0, 1, 2` (stop index `3` is excluded). Returns a view of the first three orders.",
      },
      {
        line: "print('total:', units.sum(), 'mean:', units.mean())",
        explanation:
          "Calls NumPy's built-in C-level `.sum()` (`37`) and `.mean()` (`37/12 ≈ 3.083`) methods directly on the array.",
      },
    ],
    visualizationTips: [
      "Draw a 1-D array as a numbered shelf of 12 boxes `[0..11]`. `units[::2]` hops 2 boxes at a time; `units[::-1]` walks from box 11 down to box 0.",
    ],
    tipsAndTricks: [
      "Notice `np.median(units)` is a module function (`np.median`), whereas `.mean()`, `.sum()`, `.min()`, `.max()` exist both as `units.mean()` and `np.mean(units)`.",
      "Negative indices (`units[-1]`) always mean counting from the end—super clean for grabbing the latest order or timestep.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Easy",
        question: "What is the difference between shapes `(12,)`, `(12, 1)`, and `(1, 12)` in NumPy?",
        answer:
          "`(12,)` is a **1-D vector** (`ndim == 1`). `(12, 1)` is a **2-D column matrix** (`ndim == 2`, 12 rows, 1 column). `(1, 12)` is a **2-D row matrix** (`ndim == 2`, 1 row, 12 columns). Scikit-learn estimators require `X` to be 2-D like `(12, 1)` even for a single feature, whereas `y` is usually 1-D `(12,)`.",
        trap: "Candidates often call `(12,)` a 'row vector,' but it has no row/column orientation until a second axis is added.",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Write a one-line NumPy slice expression to compute the difference between each element and the previous element in a 1-D array (equivalent to `np.diff`).",
        answer: "Subtract `arr[:-1]` (all except last) from `arr[1:]` (all except first).",
        code: `import numpy as np

arr = np.array([10, 15, 12, 20])
diffs = arr[1:] - arr[:-1]
print(diffs)  # [ 5 -3  8]`,
        trap: "Mixing up slice endpoints so the two slices have unequal lengths causes a broadcasting error.",
      },
    ],
  },

  "numpy-two-dimensional-arrays": {
    whyItMatters: `### Why 2-D Tables (Rows & Columns) Matter
Think of almost every Excel sheet or database table: every **row** is one record (like one student or one order), and every **column** is one detail (like \`units\` or \`price\`).

In NumPy, a table like that is a **2-D array** with \`shape = (rows, columns)\`. Learning \`matrix[row, col]\` and \`axis=0\` vs \`axis=1\` lets you summarize columns or rows cleanly in one line.`,
    explanation: `### Simple Guide to 2-D Tables & \`axis=0\` vs \`axis=1\`
1. **Reading \`shape\`:** \`(12, 2)\` simply means **12 rows and 2 columns**.
2. **Picking Cells With One Comma \`matrix[row, col]\`:**
   - \`matrix[0]\` -> picks the entire 1st row.
   - \`matrix[:, 0]\` -> \`:\` means *"all rows"*, \`0\` means *"1st column"* (all units!).
   - \`matrix[:3, 1]\` -> first 3 rows of the 2nd column.
3. **Easy Trick for \`axis=0\` vs \`axis=1\`:**
   - Think of \`axis\` as **which direction gets squished together**!
   - \`matrix.sum(axis=0)\` squishes all 12 rows down -> leaves **1 total per column** (like summing down a spreadsheet column).
   - \`matrix.sum(axis=1)\` squishes the 2 columns across -> leaves **1 total per row**.
4. **Flipping Rows & Columns (\`matrix.T\`):** Turns a \`(12, 2)\` table sideways into \`(2, 12)\` without copying data.`,
    codeLineByLine: [
      {
        line: "matrix = df[['units','unit_price']].to_numpy()",
        explanation:
          "Selects two columns from the DataFrame (`[['units', 'unit_price']]` double brackets return a 2-D DataFrame) and converts them into a 2-D ndarray of shape `(12, 2)`.",
      },
      {
        line: "print(matrix.shape)",
        explanation:
          "Verifies the matrix has 12 rows (orders) and 2 columns (units and unit_price).",
      },
      {
        line: "print('row 0:', matrix[0])",
        explanation:
          "Selects the first order record `[2, 100]` (2 units at INR 100).",
      },
      {
        line: "print('units column:', matrix[:,0])",
        explanation:
          "The `:` before the comma means 'all rows'; `0` after the comma means 'column index 0' (the units column).",
      },
      {
        line: "print('column totals:', matrix.sum(axis=0))",
        explanation:
          "Collapses axis 0 (rows) to sum down each column: total units (`37`) and sum of unit prices (`3890`).",
      },
      {
        line: "print('revenue per row:', (matrix[:,0] * matrix[:,1]))",
        explanation:
          "Multiplies column 0 (`units`) by column 1 (`unit_price`) elementwise across all 12 rows to compute per-order gross revenue without a loop.",
      },
    ],
    visualizationTips: [
      "Remember the 'collapse rule': `arr.sum(axis=k)` deletes dimension `k` from `arr.shape`. `(12, 2).sum(axis=0)` deletes `12` -> `(2,)`. `(12, 2).sum(axis=1)` deletes `2` -> `(12,)`.",
      "Always slice with ONE bracket pair `matrix[r, c]` instead of `matrix[r][c]`—`matrix[r][c]` creates an intermediate view and breaks 2-D column slicing.",
    ],
    tipsAndTricks: [
      "Pass `keepdims=True` (e.g., `matrix.mean(axis=0, keepdims=True)`) when you want a `(1, 2)` result that immediately broadcasts back against `(12, 2)`.",
      "Use `matrix.T` to switch `(samples, features)` to `(features, samples)` in O(1) time without copying memory.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Easy",
        question: "If `A` has shape `(100, 5)`, what are the shapes of `A.mean(axis=0)`, `A.mean(axis=1)`, and `A.mean(axis=1, keepdims=True)`?",
        answer:
          "`A.mean(axis=0)` collapses the 100 rows -> shape **`(5,)`** (one mean per feature). `A.mean(axis=1)` collapses the 5 columns -> shape **`(100,)`** (one mean per row). `A.mean(axis=1, keepdims=True)` preserves rank -> shape **`(100, 1)`** (ready to subtract from `A`!).",
        trap: "Forgetting `keepdims=True` when subtracting row means (`A - A.mean(axis=1)`) fails because `(100, 5)` cannot broadcast with `(100,)`!",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Given a 2-D matrix `M`, normalize every **row** so that each row sums to `1.0` (e.g., turning raw counts into row probabilities).",
        answer:
          "Divide `M` by `M.sum(axis=1, keepdims=True)` so the `(n, 1)` row sums broadcast across columns.",
        code: `import numpy as np

M = np.array([[2, 2, 4], [1, 3, 0]], dtype=np.float64)
row_probs = M / M.sum(axis=1, keepdims=True)
print(row_probs)
assert np.allclose(row_probs.sum(axis=1), 1.0)`,
        trap: "Dividing `M / M.sum(axis=1)` without `keepdims=True` fails on non-square matrices and silently divides by columns on square matrices!",
      },
    ],
  },

  "numpy-three-dimensional-arrays": {
    whyItMatters: `### Why 3-D Arrays Matter (Images, Time Windows & Batches)
As soon as you move beyond flat tables into **computer vision, time-series sequences, or deep learning**, data becomes 3-D:
- **Color Image:** \`(height, width, 3_RGB_channels)\`
- **Time-Series Batches (LSTM/Transformer):** \`(batch_samples, timesteps, features)\`
- **Medical Scans / Video:** \`(depth_slices, height, width)\`

Understanding how 3 axes interact lets you slice batches, average across channels, or aggregate across \`axis=(1, 2)\` confidently.`,
    explanation: `### Navigating 3-D Shapes: \`(depth/batch, rows, cols)\`
1. **Axis Mapping:**
   - \`axis=0\` -> selects which 2-D slice/batch/block.
   - \`axis=1\` -> rows inside that slice.
   - \`axis=2\` -> columns inside that slice.
2. **Tuple Axes in Aggregations:** \`volume_3d.sum(axis=(1, 2))\` sums *both* rows and columns inside each block, leaving shape \`(3,)\` (one total per block).
3. **Important Domain Warning:** Reshaping 12 sales rows into \`(3, 1, 4)\` is a great exercise for learning shape mechanics, **not** a claim that the CSV actually has 3 equal calendar months of 4 orders each! Always preserve real data grain.`,
    codeLineByLine: [
      {
        line: "units = df['units'].to_numpy()",
        explanation:
          "Extracts the 12 sales unit counts as a 1-D vector of shape `(12,)`.",
      },
      {
        line: "volume = units.reshape(3,4)",
        explanation:
          "Reshapes the 12 contiguous numbers into a 2-D matrix of 3 blocks × 4 values per block (`3 * 4 == 12`).",
      },
      {
        line: "print('2-D teaching matrix:', volume.shape)",
        explanation: "Prints `(3, 4)` to verify the 2-D shape before adding a third dimension.",
      },
      {
        line: "volume_3d = units.reshape(3,1,4)",
        explanation:
          "Adds a middle axis of size `1`, turning `(12,)` into a 3-D array of shape `(3, 1, 4)` (`3 * 1 * 4 == 12` elements).",
      },
      {
        line: "print('3-D teaching volume:', volume_3d.shape)",
        explanation: "Prints `(3, 1, 4)` confirming `ndim == 3`.",
      },
      {
        line: "print('month block totals:', volume_3d.sum(axis=(1,2)))",
        explanation:
          "Collapses axes `1` and `2` simultaneously, summing each block of 4 orders into `[10, 15, 12]` (shape `(3,)`).",
      },
    ],
    visualizationTips: [
      "Picture a 3-D array `(3, 1, 4)` as a deck of 3 playing cards, where each card holds a tiny `1 × 4` table.",
      "Passing `axis=(1, 2)` collapses each card down to a single summary number.",
    ],
    tipsAndTricks: [
      "Whenever you reshape, multiply the new dimensions together in your head: `3 * 1 * 4 = 12`. If the product doesn't equal `arr.size`, `reshape` raises `ValueError`.",
      "In image processing, `img.mean(axis=2)` averages Red, Green, and Blue channels to produce a 2-D grayscale image.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Given a batch of RGB images with shape `(32, 224, 224, 3)`, what do `imgs.mean(axis=0)` and `imgs.mean(axis=(1, 2))` compute?",
        answer:
          "`imgs.mean(axis=0)` has shape `(224, 224, 3)` and computes the **average pixel image** across all 32 samples. `imgs.mean(axis=(1, 2))` has shape `(32, 3)` and computes the **average R, G, and B intensity per image** across all 32 images.",
        trap: "Mixing up channel-wise mean across the dataset (`axis=(0, 1, 2)`) with per-image channel mean (`axis=(1, 2)`).",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "You have a 3-D tensor `batch` of shape `(4, 3, 2)`. Write one line to compute the sum of each of the 4 items in the batch.",
        answer: "Reduce over axes `(1, 2)` so axis `0` (batch size 4) remains.",
        code: `import numpy as np

batch = np.arange(24).reshape(4, 3, 2)
item_sums = batch.sum(axis=(1, 2))
print(item_sums.shape, item_sums)  # (4,) [15 51 87 123]`,
        trap: "Calling `batch.sum(axis=0)` sums *across* the 4 batch items instead of *within* each item!",
      },
    ],
  },

  "numpy-n-dimension-concepts": {
    whyItMatters: `### Why N-Dimensional Reasoning & Singleton Axes Matter
Deep learning frameworks (PyTorch/TensorFlow) and scikit-learn constantly require adding or removing size-1 dimensions—for instance, turning a single \`(28, 28)\` image into a 1-item batch \`(1, 28, 28)\` for inference, or squeezing \`(100, 1)\` predictions down to \`(100,)\` for metric computation.`,
    explanation: `### Scalars (0-D) to N-D Tensors, \`expand_dims\` & \`squeeze\`
- **0-D Scalar:** \`np.array(37)\` -> \`shape == ()\`, \`ndim == 0\`.
- **Adding an Axis:** \`np.expand_dims(arr, axis=0)\` or \`arr[np.newaxis, :, :]\` inserts a size-1 axis at the chosen position without copying data.
- **Removing Size-1 Axes:** \`np.squeeze(arr)\` drops *all* size-1 axes (or only a specific one with \`axis=0\`).
- **\`reshape\` vs \`transpose\` (\`.T\`):**
  - \`reshape\` **keeps flat memory order** (row-major C order by default) and just re-wraps the grid dimensions.
  - \`transpose\` **reorders the axes themselves** (element \`(i, j)\` moves to \`(j, i)\`), changing which neighbors sit next to each other!`,
    codeLineByLine: [
      {
        line: "a = np.array(37)",
        explanation:
          "Creates a 0-dimensional NumPy scalar array (`shape=()`, `ndim=0`)—still an `ndarray` object, not a bare Python `int`.",
      },
      {
        line: "b = df['units'].to_numpy()",
        explanation: "Creates a 1-D array (`shape=(12,)`, `ndim=1`).",
      },
      {
        line: "c = b.reshape(3,4)",
        explanation: "Re-wraps the 12 elements into a 2-D matrix (`shape=(3, 4)`, `ndim=2`).",
      },
      {
        line: "d = c[np.newaxis,:,:]",
        explanation:
          "Inserts a new size-1 leading axis using `np.newaxis` (alias for `None`), promoting `(3, 4)` to 3-D `(1, 3, 4)`—just like wrapping 1 matrix into a batch of size 1.",
      },
      {
        line: "print(a.shape, b.shape, c.shape, d.shape)",
        explanation:
          "Prints `() (12,) (3, 4) (1, 3, 4)` side by side so you see how each dimension adds one entry to the `shape` tuple.",
      },
      {
        line: "print(a.ndim, b.ndim, c.ndim, d.ndim)",
        explanation: "Prints `0 1 2 3`, showing `ndim == len(shape)` always holds.",
      },
    ],
    visualizationTips: [
      "Remember the identity: `arr.ndim == len(arr.shape)` for every NumPy array from 0-D up to 32-D.",
      "Never use `reshape(4, 3)` when you meant `.T` (transpose)! Reshape reads row-by-row; transpose flips rows into columns.",
    ],
    tipsAndTricks: [
      "When calling `np.squeeze(arr)`, pass an explicit `axis=` (e.g., `np.squeeze(arr, axis=1)`) in production code—otherwise, if batch size happens to be `1`, bare `np.squeeze()` will accidentally delete your batch axis!",
      "Prefer `ravel()` over `flatten()` when you only need a read-only 1-D view; use `flatten()` only when you explicitly want an independent copy.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Explain the difference between `arr.reshape(4, 3)` and `arr.T` when `arr` has shape `(3, 4)`.",
        answer:
          "Although both produce shape `(4, 3)`, **`arr.T`** transposes axes so `out[j, i] == arr[i, j]` (columns become rows). **`arr.reshape(4, 3)`** reads elements sequentially in flat C-order (`[0,1,2,3,4,...]`) and slices them into groups of 3, completely scrambling the original columns!",
        trap: "Using `reshape` to 'rotate' or transpose a 2-D matrix is a classic bug in image and matrix math interviews.",
      },
      {
        type: "Practical",
        difficulty: "Easy",
        question: "Given a 1-D vector `v` of shape `(5,)`, convert it to `(1, 5)` and `(5, 1)` without hardcoding `5`, then squeeze `(1, 5, 1)` safely back to `(5,)`.",
        answer: "Use `np.newaxis` (`None`) or `reshape(1, -1)` / `reshape(-1, 1)` and `np.squeeze`.",
        code: `import numpy as np

v = np.arange(5)
row = v[None, :]          # (1, 5)
col = v[:, None]          # (5, 1)
t = v.reshape(1, 5, 1)
print(row.shape, col.shape, np.squeeze(t, axis=(0, 2)).shape)`,
        trap: "Calling `np.squeeze(t)` without `axis=` would collapse `(1, 1, 1)` down to a 0-D scalar `()` if `v` had length 1!",
      },
    ],
  },

  "numpy-reshaping-joins-splits": {
    whyItMatters: `### Why Reshaping, Stacking & Splitting Matter
Data pipelines constantly combine separate feature vectors into one training matrix (\`X\`), split datasets into train/validation chunks, or unroll grids into flat vectors with \`reshape(-1)\`.

Knowing the difference between \`np.concatenate\`, \`np.stack\`, \`np.vstack\`, and \`np.column_stack\` avoids subtle axis-mismatch bugs.`,
    explanation: `### Joining & Splitting Without Breaking Shapes
- **\`reshape(-1)\`:** \`-1\` lets NumPy calculate that single unknown dimension automatically (\`size / product_of_other_dims\`).
- **\`np.concatenate([a, b], axis=0)\`:** Joins along an **existing** axis. Two \`(12,)\` arrays become \`(24,)\`.
- **\`np.stack([a, b], axis=0)\`:** Creates a **brand-new** axis! Two \`(12,)\` arrays become \`(2, 12)\` (if \`axis=0\`) or \`(12, 2)\` (if \`axis=1\`).
- **Convenience Helpers:**
  - \`np.vstack([a, b])\` stacks vertically as rows -> \`(2, 12)\`.
  - \`np.column_stack([a, b])\` stacks 1-D vectors side-by-side as 2-D columns -> \`(12, 2)\` (perfect for building ML feature matrices!).
- **\`np.split\` vs \`np.array_split\`:** \`np.split(arr, 3)\` requires equal division; \`np.array_split(arr, 5)\` handles uneven sizes gracefully.`,
    codeLineByLine: [
      {
        line: "units=df['units'].to_numpy()",
        explanation: "Loads the 12 unit counts as a 1-D array of shape `(12,)`.",
      },
      {
        line: "units_3x4=units.reshape(3,4)",
        explanation: "Reshapes `units` into a `(3, 4)` 2-D matrix.",
      },
      {
        line: "prices=df['unit_price'].to_numpy().reshape(3,4)",
        explanation: "Extracts `unit_price` and reshapes it into an identical `(3, 4)` grid so both arrays align.",
      },
      {
        line: "blocks=np.stack([units_3x4,prices],axis=0)",
        explanation:
          "Creates a NEW axis at position `0` and stacks the two `(3, 4)` grids together into a 3-D array of shape `(2, 3, 4)` (layer 0 = units, layer 1 = prices).",
      },
      {
        line: "print(blocks.shape)",
        explanation: "Confirms the stacked result is `(2, 3, 4)` rather than `(6, 4)` (which `concatenate` would produce).",
      },
      {
        line: "print(np.split(units,3))",
        explanation:
          "Splits the 12-element `units` vector into 3 equal sub-arrays (views) of shape `(4,)` each.",
      },
    ],
    visualizationTips: [
      "Think of `np.concatenate` as gluing two trains end-to-end (still 1 track). Think of `np.stack` as placing two trains on parallel tracks (adds a new dimension).",
    ],
    tipsAndTricks: [
      "Use `np.column_stack([feat1, feat2, feat3])` to turn 1-D feature vectors into an `(n_samples, 3)` ML matrix cleanly.",
      "Prefer `np.array_split(arr, k)` over `np.split(arr, k)` when chunking datasets whose length isn't guaranteed to be divisible by `k`.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Easy",
        question: "What is the exact difference between `np.concatenate([a, b])` and `np.stack([a, b])` when `a` and `b` both have shape `(4,)`?",
        answer:
          "`np.concatenate([a, b])` joins along existing axis 0, producing shape **`(8,)`** (`ndim=1`). `np.stack([a, b])` inserts a new axis (axis 0 by default), producing shape **`(2, 4)`** (`ndim=2`).",
        trap: "Trying `np.concatenate([a, b], axis=1)` on 1-D `(4,)` arrays raises `AxisError` because axis 1 does not exist yet—you need `np.stack(..., axis=1)` or `np.column_stack`.",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Given two 1-D arrays `age` and `income` of length `N`, combine them into a 2-D `(N, 2)` ML feature matrix and split it into 3 unequal-safe chunks.",
        answer: "Use `np.column_stack([age, income])` and `np.array_split(X, 3)`.",
        code: `import numpy as np

age = np.array([22, 35, 29, 41, 30])
income = np.array([40, 85, 60, 110, 70])
X = np.column_stack([age, income])
chunks = np.array_split(X, 3)
print("X shape:", X.shape, "| chunk shapes:", [c.shape for c in chunks])`,
        trap: "Using `np.split(X, 3)` on 5 rows raises `ValueError: array split does not result in an equal division`.",
      },
    ],
  },

  "numpy-step-functions": {
    whyItMatters: `### Why Vectorized Grids, \`np.where\` & \`np.select\` Matter
When you plot mathematical functions, create simulation grids, engineer activation functions like ReLU, or assign business discount tiers across 1,000,000 rows, writing \`if/elif/else\` inside a Python loop is slow and verbose.

\`arange\`/\`linspace\` generate clean numeric grids, while \`np.where\` and \`np.select\` act as **vectorized if/else engines**.`,
    explanation: `### Grids (\`arange\` vs \`linspace\`) & Vectorized Branching
1. **\`np.arange(start, stop, step)\`:** You specify the **step size**; stop is **excluded**. Beware floating-point step rounding (e.g., \`np.arange(0, 1, 0.1)\` can unexpectedly include or omit the end).
2. **\`np.linspace(start, stop, num)\`:** You specify the **exact number of points**; both \`start\` and \`stop\` are **included** by default. Always prefer \`linspace\` for float intervals!
3. **\`np.where(cond, x, y)\`:** Vectorized ternary operator—picks from \`x\` where \`cond\` is True, otherwise from \`y\`.
4. **\`np.select(condlist, choicelist, default=...)\`:** Vectorized \`if / elif / else\` for 3+ categories. Evaluates conditions in order and uses the *first* match.`,
    codeLineByLine: [
      {
        line: "x=np.arange(-2,3,1)",
        explanation:
          "Generates integers starting at `-2` up to (but excluding) `3`, stepping by `1`: `[-2, -1, 0, 1, 2]`.",
      },
      {
        line: "y=np.where(x >= 0, x*x, 0)",
        explanation:
          "Vectorized if/else: wherever `x >= 0` is True, sets output to `x*x`; wherever False (`-2, -1`), sets output to `0` -> `[0, 0, 0, 1, 4]`.",
      },
      {
        line: "print(x)",
        explanation: "Prints the input grid `[-2 -1  0  1  2]`.",
      },
      {
        line: "print(y)",
        explanation: "Prints the piecewise-squared result `[0 0 0 1 4]`.",
      },
      {
        line: "print('diff:',np.diff(y))",
        explanation:
          "Computes `y[i+1] - y[i]` between adjacent elements (`[0, 0, 1, 3]`, length `n - 1`), measuring step-by-step rate of change.",
      },
    ],
    visualizationTips: [
      "Remember: `arange` = **A**djust by step (exclusive stop); `linspace` = **Lin**ear count of points (inclusive stop).",
      "Note `np.diff(y)` always shrinks length by 1 (`(5,) -> (4,)`). If you want the same length for a DataFrame column, prepend a value (`np.diff(y, prepend=y[0])`).",
    ],
    tipsAndTricks: [
      "For simple clamping/ReLU (`max(0, x)`), `np.maximum(x, 0)` or `np.clip(x, 0, None)` is even cleaner and avoids computing negative branches unnecessarily.",
      "Always pass `default=` explicitly to `np.select(...)`—by default it uses `0`, which fails if your choices are strings!",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Easy",
        question: "When should you use `np.linspace` instead of `np.arange`?",
        answer:
          "Use `np.arange` for **integer** step sequences (like `np.arange(0, 10, 2)`). Use `np.linspace` whenever you need **floating-point** grids or an exact endpoint and sample count—because binary floating-point rounding in `np.arange(0, 1.0, 0.1)` can produce unpredictable array lengths.",
        trap: "Assuming `np.arange(0, 0.3, 0.1)` and `np.arange(0, 0.4, 0.1)` behave identically around endpoints.",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Without any `for` loop, label an array of scores into `'Fail'` (<40), `'Pass'` (40–74), and `'Distinction'` (>=75).",
        answer: "Use `np.select` with ordered conditions and an explicit string `default`.",
        code: `import numpy as np

scores = np.array([25, 40, 68, 75, 92])
labels = np.select(
    [scores < 40, scores < 75],
    ["Fail", "Pass"],
    default="Distinction",
)
print(labels)  # ['Fail' 'Pass' 'Pass' 'Distinction' 'Distinction']`,
        trap: "Forgetting that `np.select` evaluates conditions in order (putting `scores < 75` before `scores < 40` would swallow `'Fail'`!).",
      },
    ],
  },

  "numpy-vectorization-visualization": {
    whyItMatters: `### Why Visualizing 1-D, 2-D & 3-D NumPy Arrays Matters
Numbers in a terminal hide patterns. Plotting your NumPy arrays reveals trends, outliers, matrix correlations, and surface geometry immediately—and teaches you how Matplotlib consumes 1-D vectors, 2-D images/heatmaps, and 2-D \`meshgrid\` grids.`,
    explanation: `### Mapping Array Dimensions to Visual Encodings
- **1-D Array \`(n,)\` -> Line or Histogram:** \`ax.plot(units)\` puts index \`0..n-1\` on the x-axis and array values on the y-axis.
- **2-D Array \`(rows, cols)\` -> Heatmap (\`ax.imshow\`):** Renders every matrix cell as a colored pixel. Use \`aspect='auto'\` when rows and columns have different counts/scales (like 2 features × 12 orders).
- **3-D Surface (\`np.meshgrid\`):** To plot \`z = f(x, y)\`, you expand 1-D \`x\` and \`y\` axes into two 2-D coordinate grids \`X, Y = np.meshgrid(x, y)\`, then compute \`Z = f(X, Y)\` vectorized.`,
    codeLineByLine: [
      {
        line: "import matplotlib.pyplot as plt",
        explanation: "Imports Matplotlib's plotting interface under the standard alias `plt`.",
      },
      {
        line: "units=df['units'].to_numpy()",
        explanation: "Extracts the 1-D `units` vector (12 points) for plotting.",
      },
      {
        line: "fig,ax=plt.subplots()",
        explanation: "Creates an explicit `Figure` (canvas) and `Axes` (plot area)—the recommended object-oriented API.",
      },
      {
        line: "ax.plot(units,marker='o')",
        explanation: "Draws a line connecting the 12 unit counts and places circular markers on each data point.",
      },
      {
        line: "ax.set(title='Units by order row',xlabel='Order row',ylabel='Units')",
        explanation: "Labels title and both axes in one call so the chart is self-explanatory.",
      },
      {
        line: "matrix=df[['units','unit_price']].to_numpy()",
        explanation: "Builds a `(12, 2)` 2-D numeric matrix of units and prices.",
      },
      {
        line: "image=ax.imshow(matrix.T,aspect='auto',cmap='viridis')",
        explanation:
          "Transposes to `(2, 12)` so each feature is a horizontal row, sets `aspect='auto'` so pixels stretch cleanly to fill the plot box, and applies the colorblind-friendly `'viridis'` palette.",
      },
      {
        line: "ax.set_yticks([0,1],['Units','Unit price'])",
        explanation: "Replaces numeric row indices `0` and `1` with human-readable feature names.",
      },
      {
        line: "fig.colorbar(image,ax=ax)",
        explanation: "Adds a numeric legend bar showing what values correspond to each color.",
      },
    ],
    visualizationTips: [
      "Think of `np.meshgrid(x, y)` as generating graph-paper coordinates: `X` stores every point's x-coordinate and `Y` stores every point's y-coordinate.",
      "Prefer perceptually uniform colormaps (`'viridis'`, `'cividis'`) instead of `'jet'`/`'rainbow'`, which create false visual edges.",
    ],
    tipsAndTricks: [
      "Always pair `imshow` with `fig.colorbar(...)`—a heatmap without a numeric scale is unreadable.",
      "Remember `imshow` puts row `0` at the **top** by default (`origin='upper'`), whereas mathematical plots put `0` at the bottom (`origin='lower'`).",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "What does `np.meshgrid(x, y)` return and why is it needed for 2-D contours or 3-D surfaces?",
        answer:
          "Given 1-D arrays `x` (length `nx`) and `y` (length `ny`), `np.meshgrid(x, y)` returns two 2-D arrays `X` and `Y` of shape `(ny, nx)`. Together, `(X[i, j], Y[i, j])` gives every `(x, y)` coordinate pair on the 2-D grid so you can compute `Z = f(X, Y)` vectorized without nested Python loops.",
        trap: "Forgetting that default `indexing='xy'` returns shape `(len(y), len(x))`, not `(len(x), len(y))`!",
      },
      {
        type: "Practical",
        difficulty: "Easy",
        question: "Compute the distance `r = sqrt(x^2 + y^2)` over a `5 x 5` grid from `-2` to `2` using `np.meshgrid` without any loop.",
        answer: "Build `x` and `y` with `np.linspace(-2, 2, 5)`, generate `X, Y = np.meshgrid(x, y)`, and compute `np.hypot(X, Y)`.",
        code: `import numpy as np

grid = np.linspace(-2, 2, 5)
X, Y = np.meshgrid(grid, grid)
R = np.sqrt(X**2 + Y**2)
print("Shape:", R.shape, "| Center value:", R[2, 2])`,
        trap: "Using a 1-D `grid` directly (`np.sqrt(grid**2 + grid**2)`) only evaluates the diagonal, not the 2-D grid!",
      },
    ],
  },

  "numpy-animation": {
    whyItMatters: `### Why Frame-by-Frame Vectorized Animation Matters
Simulations (gradient descent steps, wave propagation, sensor streams, Monte Carlo convergence) evolve over time. Pre-computing or updating frames with NumPy inside Matplotlib's \`FuncAnimation\` keeps rendering smooth and reproducible.`,
    explanation: `### How \`FuncAnimation\` + NumPy Works
1. **Setup Once:** Create the figure, axes, fixed axis limits (\`xlim\`, \`ylim\`), and an empty artist (e.g., \`line, = ax.plot([], [])\`).
2. **Update Per Frame:** \`update(frame)\` computes the new y-values vectorized with NumPy for step \`frame\`, calls \`line.set_data(x, y)\`, and returns the updated artist tuple \`(line,)\`.
3. **Blitting (\`blit=True\`):** Redraws *only* the changed line instead of the entire background axes, making animations much faster.
4. **Comma Unpacking (\`line, = ax.plot(...)\`):** \`ax.plot\` returns a list of Line2D objects; the trailing comma unpacks that 1-element list into \`line\`.`,
    codeLineByLine: [
      {
        line: "x=np.linspace(0,2*np.pi,200)",
        explanation:
          "Creates 200 evenly spaced angles from `0` to `2π` radians—computed once outside the animation loop for speed.",
      },
      {
        line: "fig,ax=plt.subplots()",
        explanation: "Creates the Figure and Axes container.",
      },
      {
        line: "line,=ax.plot([],[],lw=2)",
        explanation:
          "Creates an initially empty Line2D artist (`lw=2` line width); the comma unpacks the 1-element list returned by `ax.plot`.",
      },
      {
        line: "ax.set(xlim=(0,2*np.pi),ylim=(-1.1,1.1),...)",
        explanation:
          "Locks axis limits upfront so the axes don't jitter/rescale between frames, and adds clear axis labels.",
      },
      {
        line: "def update(frame): line.set_data(x,np.sin(x+frame/10)); return line,",
        explanation:
          "On each frame, shifts the sine wave phase by `frame/10` using vectorized `np.sin`, updates the line coordinates in place, and returns a tuple `(line,)` for `blit=True`.",
      },
      {
        line: "anim=FuncAnimation(fig,update,frames=100,interval=30,blit=True)",
        explanation:
          "Runs `update(0)` through `update(99)` every `30ms` (~33 fps), redrawing only the line artist.",
      },
    ],
    visualizationTips: [
      "Think of `FuncAnimation` as a flipbook: `fig, ax` is the fixed page border, and `update(frame)` only redraws the moving ink.",
    ],
    tipsAndTricks: [
      "Always keep a reference to `anim = FuncAnimation(...)`—if you don't assign it to a variable, Python's garbage collector immediately deletes the animation before it plays!",
      "Always fix `xlim` and `ylim` before starting `FuncAnimation` so `blit=True` works properly.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Easy",
        question: "Why do we write `line, = ax.plot([], [])` with a trailing comma, and why must `update(frame)` return `line,` when `blit=True`?",
        answer:
          "`ax.plot()` always returns a `list` of `Line2D` objects (even for a single line), so `line,` unpacks the single element. With `blit=True`, Matplotlib requires `update()` to return an **iterable** of modified artists so it knows which pixels to re-render.",
        trap: "Writing `return line` without the comma returns a single `Line2D` (not iterable) and crashes with `TypeError` when `blit=True`.",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Pre-compute a `(50, 100)` NumPy matrix representing 50 frames of a damped cosine wave `exp(-0.05*t) * cos(x - 0.2*t)` without looping over `x`.",
        answer: "Use broadcasting with `t[:, None]` of shape `(50, 1)` and `x[None, :]` of shape `(1, 100)`.",
        code: `import numpy as np

t = np.arange(50)[:, None]
x = np.linspace(0, 4 * np.pi, 100)[None, :]
frames = np.exp(-0.05 * t) * np.cos(x - 0.2 * t)
print(frames.shape)  # (50, 100)`,
        trap: "Looping over every `(t, x)` cell in Python instead of broadcasting `t[:, None]` against `x[None, :]`.",
      },
    ],
  },
};
