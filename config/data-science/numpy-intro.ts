import type { SkillLab } from "../skill-labs";

/**
 * Beginner-friendly opening lesson for the NumPy module:
 * explains What NumPy is, Why we need it, Everyday analogies,
 * and a scientifically scaffolded Easy -> Pro practice ladder.
 */
export const NUMPY_INTRO_LAB: SkillLab = {
  id: "numpy-what-why-purpose",
  title: "What is NumPy? Purpose, Memory Model & Why Data Scientists Use It",
  summary:
    "Learn what NumPy is in simple words, why normal Python lists become slow on big numbers, and how NumPy packs numbers neatly so math runs fast.",
  duration: "75 mins",
  readingTime: "14 mins read",
  customSetup: `You do not need any CSV file for this first lesson. Just install NumPy once in your Python environment:

\`\`\`bash
python -m venv .venv
# Activate your environment, then install NumPy:
python -m pip install numpy
\`\`\`

You can also scroll to the **Interactive Practice** box at the bottom of this page to write and test NumPy code right inside your browser.`,
  whyItMatters: `### What Is NumPy? (In Plain English)
**NumPy** stands for **Numerical Python**. It is a free Python library created in **2005 by Travis Oliphant** to make working with lists and tables of numbers **simple, clean, and super fast**.

Instead of a normal Python \`list\`, NumPy gives you a special container called an **\`ndarray\`** (which simply means **N-dimensional array** — a neat 1-D list, 2-D table, or 3-D grid of numbers).

### Why Do We Need NumPy? (The Grocery Bag vs. Egg Carton Analogy)
Imagine you bought **1,000,000 eggs**:
- **A normal Python \`list\`** is like putting every single egg inside its own separate plastic bag, writing a name tag on it, and tossing the bags all over a huge room. Even to add \`+1\` to every price, Python has to walk to each bag, open it, check *"Is this a number or a word?"*, do the math, and pack it again. That takes a lot of memory and time!
- **A NumPy \`ndarray\`** is like a **neat egg carton**: every slot holds the **exact same kind of number** (for example, all whole numbers or all decimals), sitting **right next to each other in one row**. Because NumPy already knows every slot is a number, it hands the whole carton to super-fast C code behind the scenes and updates all 1,000,000 numbers in one quick sweep!

Even simpler: in normal Python, \`[10, 20, 30] * 2\` gives \`[10, 20, 30, 10, 20, 30]\` (it just repeats the list!). In NumPy, \`np.array([10, 20, 30]) * 2\` gives \`[20, 40, 60]\` — actual math!

### What Is the Purpose of NumPy in Data Science & AI?
Almost every major Python Data Science and AI tool is built **on top of NumPy**:
- **pandas** uses NumPy arrays under the hood to store table columns.
- **Matplotlib & Seaborn** plot numbers stored in NumPy arrays.
- **scikit-learn** (Machine Learning) expects your training data as a 2-D NumPy table \`X\` and 1-D answers \`y\`.
- **PyTorch & TensorFlow** (Deep Learning) copy NumPy's exact design (\`shape\`, \`dtype\`, slicing) for GPU tensors.

### Real-Life Examples of NumPy Grids
| Real-World Data | How NumPy Stores It | Dimensions |
|---|---|---|
| **Daily temperatures or item prices** | One flat row of numbers | 1-D (like \`[30, 32, 31]\`) |
| **Student marks table (rows = students, cols = subjects)** | A table with rows and columns | 2-D (rows × columns) |
| **Color photo (height × width × Red/Green/Blue)** | Stacked layers of color grids | 3-D |`,

  explanation: `### Python \`list\` vs NumPy \`ndarray\` vs pandas \`DataFrame\`
Beginners often ask: *"When should I use which one?"* Here is the simple rule:

| Tool | Best Analogy | What It Holds | When to Use It |
|---|---|---|---|
| **Python \`list\`** | A flexible backpack | Anything mixed together (\`[1, "apple", True]\`) | Small general lists or collecting items one by one |
| **NumPy \`ndarray\`** | An egg carton | **One type of number** packed tightly together | Fast math, averages, filtering, tables of numbers, ML |
| **pandas \`DataFrame\`** | An Excel spreadsheet | Named columns with mixed types (dates, names, prices) | Reading CSV files, cleaning messy data, grouping by city |

### The 4 Simple Checks You Should Always Run on an Array
Every NumPy array carries 4 helpful labels you can print anytime:
1. **\`arr.shape\`** — Tells you the size of the grid (for example, \`(4,)\` means 4 items in a row; \`(3, 4)\` means 3 rows and 4 columns).
2. **\`arr.ndim\`** — Counts how many directions it has (\`1\` for a flat list, \`2\` for a table, \`3\` for a 3-D stack).
3. **\`arr.size\`** — Total count of numbers inside the array.
4. **\`arr.dtype\`** — Tells you the exact number type stored inside (like \`int64\` for whole numbers or \`float64\` for decimals).

### What Does "Vectorization" Mean?
Don't let the big word scare you! **Vectorization** simply means **doing math on the whole array at once without writing a \`for\` loop**:
- With a loop: *"Take price 1, multiply by 1.18. Take price 2, multiply by 1.18..."*
- Vectorized: \`prices * 1.18\` — clean, shorter, easier to read, and dramatically faster!`,

  language: "python",
  example: `import sys
import numpy as np

# 1. Normal Python list: we need a loop to add 18% tax to each price
py_prices = [100, 200, 300, 400]
taxed_list = [p * 1.18 for p in py_prices]

# 2. NumPy array: all prices sit together, so we multiply all of them in 1 line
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
        "Loads Python's built-in `sys` helper so we can check how many bytes of memory the Python list uses.",
    },
    {
      line: "import numpy as np",
      explanation:
        "Loads NumPy and gives it the short nickname `np` so we can write `np.array(...)` instead of `numpy.array(...)` every time.",
    },
    {
      line: "py_prices = [100, 200, 300, 400]",
      explanation:
        "Creates a normal Python list holding 4 prices.",
    },
    {
      line: "taxed_list = [p * 1.18 for p in py_prices]",
      explanation:
        "In normal Python, writing `py_prices * 1.18` causes an error, so we have to loop through every price one by one.",
    },
    {
      line: "np_prices = np.array([100, 200, 300, 400], dtype=np.float64)",
      explanation:
        "Turns the list into a NumPy array and tells NumPy to store decimal numbers (`float64`) because tax calculations create decimals.",
    },
    {
      line: "taxed_array = np_prices * 1.18",
      explanation:
        "Multiplies EVERY price by `1.18` at the exact same time—no `for` loop needed!",
    },
    {
      line: "print('Shape / ndim / size / dtype:', np_prices.shape, ...)",
      explanation:
        "Checks the 4 basic labels: `(4,)` means 4 numbers in 1 row, `ndim=1` means 1 direction, `size=4` total items, `dtype=float64`.",
    },
    {
      line: "print('Python list container bytes:', sys.getsizeof(py_prices), '| NumPy buffer bytes:', np_prices.nbytes)",
      explanation:
        "Shows memory savings: the NumPy array holds all 4 numbers neatly inside just 32 bytes, while the Python list needs 88 bytes just for the outer list (plus extra memory for each number box).",
    },
  ],

  visualizationTips: [
    "Picture a Python list like 4 separate gift boxes tied with string, and a NumPy array like a single 4-slot ice tray where every cube is the same size.",
    "Remember: `shape` tells you rows and columns (like `(3, 4)`), while `size` is simply the total count (`3 × 4 = 12`).",
  ],

  tipsAndTricks: [
    "Always write `import numpy as np` at the top of your file—every Python data scientist uses `np`.",
    "If your numbers will have decimals (like prices or averages), pass `dtype=float` when creating the array.",
    "Do not call `np.append()` inside a `for` loop—it rebuilds the whole carton from scratch every time! Build a normal Python list first, then convert once with `np.array(my_list)`.",
  ],

  tasks: [
    {
      level: "Easy",
      task: "Step 1 (Warm-Up): Put 5 student marks `[60, 75, 80, 90, 95]` into a NumPy array and print the array along with its `size` and `shape`.",
      check: "Prints `[60 75 80 90 95]`, size `5`, and shape `(5,)`.",
      hint: "Use `marks = np.array([60, 75, 80, 90, 95])` and print `marks`, `marks.size`, `marks.shape`.",
      solution: `import numpy as np
marks = np.array([60, 75, 80, 90, 95])
print("Marks:", marks)
print("Total students:", marks.size, "| Shape:", marks.shape)`,
    },
    {
      level: "Medium",
      task: "Step 2 (No-Loop Math): Give every student 5 bonus marks at once without writing a `for` loop.",
      check: "Prints `[65 80 85 95 100]`.",
      hint: "Just add `+ 5` directly to your NumPy array: `marks + 5`.",
      solution: `import numpy as np
marks = np.array([60, 75, 80, 90, 95])
updated = marks + 5
print("With bonus:", updated)`,
    },
    {
      level: "Hard",
      task: "Step 3 (Spot the Difference): Try `[1, 2, 3] * 2` (Python list) vs `np.array([1, 2, 3]) * 2` (NumPy array) and observe what changes when you mix `[1, 2.5, 3]`.",
      check: "List repeats `[1, 2, 3, 1, 2, 3]`; NumPy multiplies `[2 4 6]`. Mixed `[1, 2.5, 3]` becomes all `float64` decimals.",
      hint: "Print `a.dtype` for `np.array([1, 2.5, 3])`.",
      solution: `import numpy as np
lst = [1, 2, 3]
arr = np.array(lst)
mixed = np.array([1, 2.5, 3])
print("List * 2:", lst * 2)
print("NumPy * 2:", arr * 2)
print("Mixed becomes:", mixed, "| dtype:", mixed.dtype)`,
    },
    {
      level: "Professional",
      task: "Step 4 (Real-Life Bill): Create an array of 4 product prices `[100, 250, 80, 400]`, apply an 18% GST (`* 1.18`), and print the grand total bill.",
      check: "Total bill equals `979.4`.",
      hint: "Multiply the float array by `1.18`, then call `.sum()`.",
      solution: `import numpy as np
prices = np.array([100, 250, 80, 400], dtype=np.float64)
with_gst = prices * 1.18
print("Prices with GST:", with_gst)
print("Grand total:", round(with_gst.sum(), 2))`,
    },
  ],

  interviewQuestions: [
    {
      type: "Theoretical",
      difficulty: "Easy",
      question: "What is NumPy, and why is a NumPy array faster and smaller than a normal Python list?",
      answer:
        "NumPy (Numerical Python) gives us the `ndarray`—a grid where every value has the exact same data type and sits side-by-side in memory. A normal Python list stores separate wrapper objects scattered in memory and checks each item's type on every loop step. NumPy skips those per-item checks and runs math directly inside fast compiled C code.",
      trap: "Don't say 'NumPy is always faster even for 3 numbers.' For tiny lists of 3–5 items, Python can be just as quick—NumPy shines as data grows into thousands or millions of numbers.",
    },
    {
      type: "Theoretical",
      difficulty: "Medium",
      question: "When should you use a Python `list`, a NumPy `ndarray`, or a pandas `DataFrame`?",
      answer:
        "Use a **Python `list`** for small general collections or mixed data types (like names + numbers). Use a **NumPy `ndarray`** when doing math on grids of numbers (prices, sensor data, images, ML features). Use a **pandas `DataFrame`** when working with spreadsheet-style tables that have column names, dates, text categories, and missing cells.",
      trap: "Don't say 'always use pandas for everything.' Inside machine learning and matrix math, NumPy is lighter and faster because it has no row/column label overhead.",
    },
    {
      type: "Theoretical",
      difficulty: "Medium",
      question: "What happens if you put both numbers and text like `[1, 2.5, 'hello']` inside `np.array()`?",
      answer:
        "Because every slot in a NumPy array must share ONE single type, NumPy automatically converts (`upcasts`) all items to the most flexible type—here, **text strings** (`'1'`, `'2.5'`, `'hello'`). Once they become strings, math like `+ 1` will fail!",
      trap: "Always check `.dtype` after loading messy data so you catch accidental string conversion early.",
    },
    {
      type: "Practical",
      difficulty: "Easy",
      question: "Write a clean NumPy function `apply_discount(prices, pct)` that takes a list of prices like `[100, 200, 300]` and returns a new `float64` array with `pct`% subtracted, with zero Python loops.",
      answer: "Convert the input to a `float64` NumPy array and multiply by `(1 - pct / 100)`.",
      code: `import numpy as np

def apply_discount(prices, pct):
    arr = np.asarray(prices, dtype=np.float64)
    return arr * (1.0 - pct / 100.0)

print(apply_discount([100, 200, 300], 10))  # [ 90. 180. 270.]`,
      trap: "Using `dtype=np.float64` guarantees decimal accuracy even if the discount is `0`.",
    },
  ],
};
