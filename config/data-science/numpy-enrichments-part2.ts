import type { LabEnrichment } from "./numpy-enrichments-part1";

export const NUMPY_ENRICHMENTS_PART_2: Record<string, LabEnrichment> = {
  "numpy-random-simulation": {
    whyItMatters: `### Why Reproducible Randomness & Simulation Matter
From shuffling train/test splits and initializing neural network weights to bootstrap confidence intervals and Monte Carlo risk modeling, Data Science depends on randomness—**but every experiment must be 100% reproducible**.

Modern NumPy uses isolated \`Generator\` objects (\`np.random.default_rng(seed)\`) instead of the legacy global \`np.random.seed()\`, so one function never accidentally breaks another module's random sequence.`,
    explanation: `### Modern \`default_rng\` vs Legacy \`np.random.seed\`
1. **Isolated Generator:** \`rng = np.random.default_rng(42)\` creates an independent PCG64 stream. Two runs with seed \`42\` generate identical arrays, even if third-party libraries call random functions elsewhere.
2. **Core Sampling Methods:**
   - \`rng.integers(low, high, size)\` -> discrete integers in \`[low, high)\` (stop excluded!).
   - \`rng.random(size)\` -> uniform floats in \`[0.0, 1.0)\`.
   - \`rng.normal(loc, scale, size)\` -> Gaussian distribution with mean \`loc\` and std \`scale\`.
   - \`rng.choice(arr, size, replace=True/False)\` -> bootstrap (\`replace=True\`) or sampling without replacement (\`replace=False\`).
3. **Monte Carlo Convergence:** Estimation error shrinks proportional to \`1 / sqrt(N)\`—to cut uncertainty in half, you need **4×** as many simulated draws.`,
    codeLineByLine: [
      {
        line: "rng=np.random.default_rng(42)",
        explanation:
          "Creates a dedicated, reproducible random `Generator` seeded with `42`. Unlike legacy `np.random.seed(42)`, this avoids mutating global state.",
      },
      {
        line: "values=rng.normal(loc=500,size=1000)",
        explanation:
          "Draws 1,000 samples from a Normal distribution centered at `loc=500` (with default standard deviation `scale=1.0`).",
      },
      {
        line: "print(values.shape, round(values.mean(),2), round(values.std(),2))",
        explanation:
          "Confirms shape `(1000,)` and checks that the empirical sample mean (~500) and std (~1.0) match the theoretical distribution parameters.",
      },
    ],
    visualizationTips: [
      "Picture `rng` as a deterministic deck-shuffler seeded by a PIN (`42`). Same PIN -> exact same card sequence every time, completely isolated from other shufflers.",
    ],
    tipsAndTricks: [
      "Always pass `replace=False` to `rng.choice` when drawing unique rows/IDs; default is `replace=True` (sampling *with* replacement, as used in bootstrapping).",
      "For shuffling rows of a 2-D matrix without mutating the original, use `rng.permutation(arr)` instead of in-place `rng.shuffle(arr)`.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Why does modern NumPy recommend `np.random.default_rng(seed)` over `np.random.seed(seed)`?",
        answer:
          "`np.random.seed()` sets a **global singleton state** (Mersenne Twister). If another library or helper calls `np.random.*`, it silently advances your stream and breaks reproducibility. `default_rng(seed)` creates an **isolated `Generator` instance** using the faster, statistically stronger PCG64 algorithm.",
        trap: "Saying `default_rng` is 'just newer syntax' without mentioning global state isolation and PCG64.",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Use NumPy to compute a reproducible 95% bootstrap confidence interval for the mean of `sample = [12, 15, 14, 10, 18, 22, 19, 13]` using 5,000 resamples without a Python loop.",
        answer: "Sample a `(5000, len(sample))` matrix with `replace=True`, compute `.mean(axis=1)`, and take `[0.025, 0.975]` quantiles.",
        code: `import numpy as np

sample = np.array([12, 15, 14, 10, 18, 22, 19, 13])
rng = np.random.default_rng(42)
boot = rng.choice(sample, size=(5000, len(sample)), replace=True)
boot_means = boot.mean(axis=1)
ci = np.quantile(boot_means, [0.025, 0.975])
print("95% CI:", np.round(ci, 2))`,
        trap: "Forgetting `replace=True` (sampling without replacement just permutes the exact same numbers, giving zero variance in every mean!).",
      },
    ],
  },

  "numpy-linear-algebra": {
    whyItMatters: `### Why Linear Algebra in NumPy Powers Machine Learning
Linear regression, PCA, cosine similarity in vector databases, neural network layers (\`Y = X @ W + b\`), and least-squares optimization are all **matrix multiplications and linear system solves**.

Using \`@\` and \`np.linalg.solve\` instead of nested Python loops or \`np.linalg.inv\` makes algorithms **orders of magnitude faster and numerically stable**.`,
    explanation: `### Dot Products, \`@\`, \`solve\` vs \`inv\` & Norms
1. **\`np.dot\` vs \`@\` (\`np.matmul\`):**
   - On 1-D vectors, both compute the scalar inner product \`sum(u_i * p_i)\`.
   - On 2-D+ arrays, **always prefer \`@\`**: \`(m, n) @ (n, k) -> (m, k)\`. (\`np.dot\` and \`@\` behave differently on 3-D+ tensors!).
2. **Never invert a matrix just to solve \`Ax = b\`:**
   - Computing \`np.linalg.inv(A) @ b\` is slower *and* suffers worse floating-point rounding error than **\`np.linalg.solve(A, b)\`** (which uses LU factorization directly).
3. **Norms & Decompositions:**
   - \`np.linalg.norm(v)\` -> L2 Euclidean length (add \`ord=1\` for L1 Manhattan norm).
   - \`np.linalg.svd(X, full_matrices=False)\` -> backbone of PCA and low-rank approximations.`,
    codeLineByLine: [
      {
        line: "units=df['units'].to_numpy()",
        explanation: "Extracts the 1-D `units` vector of length 12.",
      },
      {
        line: "prices=df['unit_price'].to_numpy()",
        explanation: "Extracts the 1-D `prices` vector of length 12.",
      },
      {
        line: "print('dot-like gross revenue:',np.dot(units,prices))",
        explanation:
          "Computes `sum(units[i] * prices[i])` in a single BLAS call -> `4950` gross revenue.",
      },
      {
        line: "A=np.array([[2,1],[1,3]],dtype=float)",
        explanation:
          "Defines the `2×2` coefficient matrix `A` of the linear system `2x + y = 5, x + 3y = 7` using float64 so division stays exact.",
      },
      {
        line: "b=np.array([5,7],dtype=float)",
        explanation: "Defines the right-hand target vector `b`.",
      },
      {
        line: "print('solution:',np.linalg.solve(A,b))",
        explanation:
          "Solves `Ax = b` directly via Gaussian elimination / LU decomposition, returning `[1.6, 1.8]` without explicitly inverting `A`.",
      },
    ],
    visualizationTips: [
      "Matrix multiplication shape check: write `(m, n) @ (n, k)`. The inner numbers `n` must match and disappear; the outer numbers `(m, k)` give the output shape.",
    ],
    tipsAndTricks: [
      "Verify any linear solve with residual error: `np.linalg.norm(A @ x - b)` should be close to machine epsilon (`~1e-15`).",
      "Use `np.linalg.lstsq(A, b, rcond=None)` when `A` is rectangular (more rows than columns, like OLS regression) or singular.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Why should you use `np.linalg.solve(A, b)` instead of `np.linalg.inv(A) @ b` to solve `Ax = b`?",
        answer:
          "`np.linalg.solve(A, b)` performs LU decomposition and back-substitution directly, which takes fewer floating-point operations (~2–3× faster) and is **much more numerically accurate**—especially when `A` is poorly conditioned (large `np.linalg.cond(A)`), where forming `inv(A)` amplifies rounding errors.",
        trap: "Saying 'they give the exact same result'—mathematically yes, numerically in float64 no!",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Compute the cosine similarity between two 1-D NumPy vectors `u` and `v` using NumPy linear algebra functions, handling a zero-norm vector safely.",
        answer: "Cosine similarity is `(u @ v) / (norm(u) * norm(v))`; return `0.0` if either norm is `0`.",
        code: `import numpy as np

def cosine_similarity(u, v):
    u, v = np.asarray(u, dtype=float), np.asarray(v, dtype=float)
    denom = np.linalg.norm(u) * np.linalg.norm(v)
    return float(np.dot(u, v) / denom) if denom != 0 else 0.0

print(round(cosine_similarity([1, 2, 3], [2, 4, 6]), 4))  # 1.0`,
        trap: "Forgetting the zero-vector check causes `ZeroDivisionError` or `nan` in embedding pipelines.",
      },
    ],
  },

  "numpy-statistical-tools": {
    whyItMatters: `### Why Averages, Spread & Careful Math Matter (In Simple Words)
Finding an average seems easy—until small traps sneak in: NumPy and pandas divide standard deviation slightly differently by default (\`n\` vs \`n - 1\`), a single huge outlier pulls a simple average way up, or dividing by zero creates \`NaN\` errors.`,
    explanation: `### \`mean\` vs \`average\`, \`ddof=0\` vs \`ddof=1\` & Correlation
1. **Why \`ddof=1\` Matters:**
   - \`arr.std()\` divides by \`n\` (used when you have the *entire* population).
   - \`arr.std(ddof=1)\` divides by \`n - 1\` (used when you have a *sample* of data—and matches \`pandas.Series.std()\`).
2. **Simple Average vs Weighted Average:** \`np.mean(prices)\` treats every price equally. \`np.average(prices, weights=units)\` gives bigger orders more weight so your average price matches \`total_revenue / total_units\`.
3. **Checking Column Correlation (\`rowvar=False\`):** By default, \`np.corrcoef\` thinks each *row* is a variable. When your variables are *columns* (standard tables), always pass **\`rowvar=False\`**!
4. **Warning:** Two columns moving together does **not** mean one causes the other (especially when \`revenue = units * price\` is built from \`units\`!).`,
    codeLineByLine: [
      {
        line: "units=df['units'].to_numpy()",
        explanation: "Extracts the 12 unit counts into a 1-D NumPy array.",
      },
      {
        line: "print('mean:',units.mean(),'median:',np.median(units),'std:',units.std(ddof=1))",
        explanation:
          "Computes arithmetic mean, robust 50th-percentile median (`np.median`), and **sample** standard deviation (`ddof=1`, dividing by `n - 1`).",
      },
      {
        line: "x=df[['units','revenue']].to_numpy()",
        explanation: "Builds a `(12, 2)` matrix with samples as rows and variables (`units`, `revenue`) as columns.",
      },
      {
        line: "print('correlation:',np.corrcoef(x,rowvar=False)[0,1])",
        explanation:
          "`rowvar=False` tells `corrcoef` that columns (not rows) are variables, returning a `2×2` matrix; `[0, 1]` extracts the Pearson correlation between `units` and `revenue`.",
      },
    ],
    visualizationTips: [
      "Think of `ddof=1` as adjusting for the fact that the sample mean was estimated from the same data—leaving `n - 1` independent degrees of freedom.",
    ],
    tipsAndTricks: [
      "When comparing NumPy `.std()` with pandas `.std()`, remember pandas uses `ddof=1` by default while NumPy uses `ddof=0`!",
      "Always check `np.corrcoef(X, rowvar=False).shape` matches `(n_features, n_features)`.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Easy",
        question: "Why do `df['col'].std()` in pandas and `df['col'].to_numpy().std()` in NumPy return slightly different numbers?",
        answer:
          "Pandas defaults to **`ddof=1`** (sample standard deviation, dividing by `n - 1` using Bessel's correction), whereas NumPy defaults to **`ddof=0`** (population standard deviation, dividing by `n`). Passing `ddof=1` in NumPy makes them identical.",
        trap: "Debugging for hours why two pipelines disagree by `sqrt(n / (n-1))` on small datasets!",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Given item prices `[100, 200, 50]` and quantities sold `[10, 1, 20]`, compute the true average selling price per unit sold (weighted average) and verify it equals total revenue / total units.",
        answer: "Use `np.average(prices, weights=units)` and assert against `(prices * units).sum() / units.sum()`.",
        code: `import numpy as np

prices = np.array([100, 200, 50], dtype=float)
units = np.array([10, 1, 20], dtype=float)
wavg = np.average(prices, weights=units)
assert np.isclose(wavg, (prices * units).sum() / units.sum())
print("Simple mean:", prices.mean(), "| True weighted mean:", round(wavg, 2))`,
        trap: "Reporting `prices.mean()` (`116.67`) instead of the quantity-weighted average (`70.97`) heavily overstates average selling price.",
      },
    ],
  },

  "numpy-dtypes-memory": {
    whyItMatters: `### Why \`dtype\`, Precision & Memory Layout Matter
In large datasets or deep learning, choosing \`float32\` vs \`float64\` cuts RAM usage in **half**—while accidentally storing counts in \`int8\` causes **silent integer overflow** (e.g., \`120 * 2\` wraps around to \`-16\`!). Knowing \`dtype\`, \`astype\`, \`itemsize\`, and \`nbytes\` prevents silent numeric corruption.`,
    explanation: `### Data Types, Casting & Overflow Guards
- **Common Dtypes:** \`int8\` (-128..127), \`int32\`, \`int64\`, \`float32\` (~7 decimal digits), \`float64\` (~15 decimal digits), \`bool\`.
- **\`itemsize\` vs \`nbytes\`:** \`itemsize\` is bytes per single element (e.g. \`4\` for \`int32\`, \`8\` for \`float64\`); \`nbytes = size * itemsize\`.
- **Safe Casting:** \`arr.astype(np.float64)\` returns a new converted array (use \`copy=True\` when you need guaranteed isolation).
- **Silent Overflow Warning:** Fixed-width NumPy integers wrap around modularly instead of growing arbitrarily like Python \`int\`!`,
    codeLineByLine: [
      {
        line: "a=np.array([1,2,3],dtype=np.int32)",
        explanation: "Creates a 3-element array explicitly stored as 32-bit integers (4 bytes each).",
      },
      {
        line: "b=a.astype(np.float64)",
        explanation:
          "Converts `a` to 64-bit floating-point (`8` bytes per element), allocating a new array `b` without altering `a`.",
      },
      {
        line: "print(a.dtype,a.itemsize,a.nbytes)",
        explanation: "Prints `int32 4 12` (4 bytes/element × 3 elements = 12 bytes).",
      },
      {
        line: "print(b.dtype,b.itemsize,b.nbytes)",
        explanation: "Prints `float64 8 24` (8 bytes/element × 3 elements = 24 bytes).",
      },
    ],
    visualizationTips: [
      "Imagine `int8` as an odometer with only values `-128` to `127`: pushing past `127` wraps straight back to `-128` without raising an error!",
    ],
    tipsAndTricks: [
      "Remember `a.astype(...)` *copies* by default (`copy=True`), which is safe—just watch memory on multi-GB arrays.",
      "Always inspect `arr.flags.c_contiguous` before passing arrays to C extensions or reshaping without copies.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "What happens when you compute `np.array([120], dtype=np.int8) * 2` vs `120 * 2` in pure Python, and why?",
        answer:
          "Pure Python `int` has **arbitrary precision** (expands dynamically), so `120 * 2 == 240`. NumPy `int8` uses a **fixed 8-bit signed two's-complement slot** (`-128` to `127`). Depending on NumPy 2.0 promotion rules vs explicit `int8 * int8`, fixed `int8` multiplication overflows modulo 256 (`240 -> -16`).",
        trap: "Assuming NumPy automatically upgrades `int8` to `int64` on every overflow—when both operands are `int8` arrays, it wraps silently!",
      },
      {
        type: "Practical",
        difficulty: "Easy",
        question: "You have a `(10000, 1000)` `float64` feature matrix. How many megabytes does its buffer occupy, and how do you downcast it to `float32` while confirming it is finite?",
        answer: "`10,000 * 1,000 * 8 = 80,000,000` bytes (~76.29 MiB). Downcast with `.astype(np.float32)` and check `np.isfinite(arr).all()`.",
        code: `import numpy as np

X64 = np.ones((1000, 500), dtype=np.float64)
X32 = X64.astype(np.float32)
assert np.isfinite(X32).all()
print("float64 bytes:", X64.nbytes, "| float32 bytes:", X32.nbytes)`,
        trap: "Downcasting very large values (`> 3.4e38`) to `float32` turns them into `inf`, which `np.isfinite` catches!",
      },
    ],
  },

  "numpy-broadcasting-ufunc": {
    whyItMatters: `### Why Ufuncs (Universal Functions) Matter
A **ufunc** (\`np.add\`, \`np.exp\`, \`np.log\`, \`np.sin\`, \`np.maximum\`) is a compiled C function that operates element-by-element across arrays of any shape while automatically supporting **broadcasting**, type casting, and output buffers (\`out=\`).

Understanding ufuncs lets you vectorize math formulas (log-transforms, sigmoid, softmax, Euclidean distances) in clean, readable C-speed expressions.`,
    explanation: `### Ufuncs, Operators & Avoid \`np.frompyfunc\`
- **Operators call Ufuncs:** \`x + y\` calls \`np.add(x, y)\`; \`x * y\` calls \`np.multiply(x, y)\`.
- **Why Ufuncs Beat \`np.vectorize\` / \`np.frompyfunc\`:** Beginners often think \`np.vectorize(my_py_func)\` makes a Python function fast—it does **not**! It is just a convenient Python \`for\` loop wrapper. True speed comes from composing built-in NumPy ufuncs.
- **Unbuffered In-Place Accumulation:** \`np.add.at(arr, indices, values)\` handles duplicate indices safely (unlike \`arr[indices] += values\`, which only adds once per duplicate index!).`,
    codeLineByLine: [
      {
        line: "x=np.array([[1],[2],[3]])",
        explanation: "Creates a column matrix of shape `(3, 1)` (3 rows, 1 column).",
      },
      {
        line: "y=np.array([10,20,30,40])",
        explanation: "Creates a 1-D vector of shape `(4,)`.",
      },
      {
        line: "print((x+y).shape)",
        explanation:
          "Broadcasts `(3, 1)` with `(4,)` -> `(3, 4)` without copying input arrays beforehand.",
      },
      {
        line: "print(np.add(x,y))",
        explanation:
          "Calls the `np.add` ufunc explicitly (identical to `x + y`), producing a `3×4` addition table `[[11,21,31,41], [12,22,32,42], [13,23,33,43]]`.",
      },
    ],
    visualizationTips: [
      "Pairwise operations like `x[:, None] - y[None, :]` turn two 1-D vectors into an all-pairs `n × m` difference matrix in one line!",
    ],
    tipsAndTricks: [
      "Don't use `np.vectorize` expecting C performance—the official NumPy docs warn it is a convenience wrapper around a Python loop.",
      "Every binary ufunc has `.reduce()`, `.accumulate()`, and `.outer()` methods (e.g. `np.multiply.outer(a, b)`).",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Does `np.vectorize(py_func)` make a Python function run at C speed? Why or why not?",
        answer:
          "**No.** `np.vectorize` (and `np.frompyfunc`) simply wraps a Python `for` loop for broadcasting convenience—the Python interpreter still executes `py_func` once per element. For C speed, rewrite the logic using NumPy's compiled **ufuncs** (`np.where`, `np.exp`, `np.maximum`, arithmetic operators).",
        trap: "Claiming `np.vectorize` compiles Python code to C—interviewers specifically ask this to spot surface-level knowledge.",
      },
      {
        type: "Practical",
        difficulty: "Hard",
        question: "Given a 2-D array `pts` of shape `(N, 2)` representing 2-D coordinates, compute the full `(N, N)` pairwise Euclidean distance matrix without any Python loop.",
        answer: "Use broadcasting `pts[:, None, :] - pts[None, :, :]` -> shape `(N, N, 2)`, square, sum over `axis=-1`, and take `np.sqrt`.",
        code: `import numpy as np

pts = np.array([[0.0, 0.0], [3.0, 0.0], [0.0, 4.0]])
diff = pts[:, None, :] - pts[None, :, :]
dists = np.sqrt((diff ** 2).sum(axis=-1))
print(dists)`,
        trap: "Computing distances with nested loops is `O(N^2)` in Python interpreter overhead and fails timed interviews.",
      },
    ],
  },

  "numpy-index-search-sort": {
    whyItMatters: `### Why Vectorized Search, Sorting & Set Ops Matter
Top-K recommendations, anomaly ranking, matching customer IDs between regions, and finding argmax class predictions in neural networks all rely on \`argsort\`, \`argmax\`, \`np.where\`, \`np.unique\`, and \`np.isin\`.`,
    explanation: `### Indices Over Values: \`argsort\`, \`argmax\`, \`where\` & Sets
- **\`np.where(cond)[0]\`:** Returns the exact integer indices where \`cond\` is True (returns a tuple of arrays—one per axis—so \`[0]\` unwraps 1-D indices).
- **\`arr.argmax()\` / \`arr.argmin()\`:** Returns the index of the maximum/minimum (use \`axis=\` on 2-D arrays, e.g., \`probs.argmax(axis=1)\` to pick predicted classes!).
- **\`np.argsort(arr)\`:** Returns indices that *would* sort \`arr\`. Append \`[::-1]\` for descending order!
- **Set Ops:** \`np.unique\`, \`np.intersect1d\`, \`np.setdiff1d\`, and \`np.isin(arr, allowed)\` perform fast sorted set logic.`,
    codeLineByLine: [
      {
        line: "u=df['units'].to_numpy()",
        explanation: "Loads the 12 unit counts as a 1-D NumPy array.",
      },
      {
        line: "print('positions >= 5:',np.where(u>=5)[0])",
        explanation:
          "`np.where(u >= 5)` returns a 1-tuple `(array([...]),)` because it supports N-D coordinates; `[0]` extracts the 1-D index array.",
      },
      {
        line: "print('maximum position:',u.argmax())",
        explanation: "Finds the zero-based index of the largest unit order (`10` units).",
      },
      {
        line: "print('sorted indices:',np.argsort(u))",
        explanation:
          "Returns the permutation of indices `[...]` that sorts `u` from smallest to largest, letting you reorder multiple aligned arrays (`prices[order]`, `dates[order]`) together.",
      },
    ],
    visualizationTips: [
      "Think of `order = np.argsort(u)` as sorting index cards `[0..n-1]` by `u`'s value—then `prices[order]` reorders `prices` in lockstep!",
    ],
    tipsAndTricks: [
      "For huge arrays where you only need the top `k` items, `np.argpartition(arr, -k)[-k:]` runs in `O(n)` instead of `O(n log n)` full `argsort`!",
      "Always pass `return_counts=True` to `np.unique(arr, return_counts=True)` when you need a quick frequency table.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "How can you find the top `k` largest elements in a 10-million-element array in `O(n)` time instead of `O(n log n)`?",
        answer:
          "Use **`np.partition(arr, -k)[-k:]`** (or **`np.argpartition(arr, -k)[-k:]`** for indices), which uses introselect to place the top `k` elements at the end in linear `O(n)` average time without sorting the entire array.",
        trap: "Sorting the entire array with `np.sort(arr)[-k:]` wastes `O(n log n)` work when `k` is small.",
      },
      {
        type: "Practical",
        difficulty: "Easy",
        question: "Given predicted class probabilities `probs` of shape `(4, 3)`, return the predicted class index (`0, 1, or 2`) for each row and sort rows by confidence descending.",
        answer: "Use `probs.argmax(axis=1)` for class indices and `np.argsort(probs.max(axis=1))[::-1]` for confidence order.",
        code: `import numpy as np

probs = np.array([
    [0.1, 0.7, 0.2],
    [0.8, 0.1, 0.1],
    [0.3, 0.3, 0.4],
    [0.05, 0.9, 0.05],
])
preds = probs.argmax(axis=1)
order = np.argsort(probs.max(axis=1))[::-1]
print("Preds:", preds, "| Most confident row order:", order)`,
        trap: "Calling `probs.argmax()` without `axis=1` flattens the 2-D matrix and returns a single scalar index!",
      },
    ],
  },

  "numpy-missing-masked": {
    whyItMatters: `### Why Missing Values (\`NaN\`) & \`Infinity\` Need Special Checks
Real-life data often has blank cells (\`NaN\`, meaning *"Not a Number"*) or accidental divide-by-zero values (\`inf\`, meaning *Infinity*).

Watch out for a classic beginner surprise: in Python and NumPy, **\`np.nan == np.nan\` is \`False\`!** So writing \`if x == np.nan\` never catches missing cells—and one \`NaN\` turns an entire \`.mean()\` or \`.sum()\` into \`NaN\`!`,
    explanation: `### How to Spot & Handle Missing or Broken Numbers Safely
1. **Use Built-In Checkers:** Never use \`== np.nan\`. Always use **\`np.isnan(x)\`** (finds missing values), **\`np.isinf(x)\`** (finds infinity), or **\`np.isfinite(x)\`** (returns \`True\` ONLY for normal safe numbers!).
2. **Skipping \`NaN\`s Safely:** \`np.mean([10, np.nan, 20])\` returns \`nan\`, while \`np.nanmean([10, np.nan, 20])\` skips the blank and gives \`15.0\`. (Tip: filter with \`np.isfinite\` if \`inf\` might also exist!)
3. **Hiding vs Replacing:** \`np.ma.masked_invalid(arr)\` temporarily hides broken cells without inventing fake numbers.`,
    codeLineByLine: [
      {
        line: "a=np.array([100,np.nan,200,np.inf])",
        explanation:
          "Creates a float64 array containing valid values (`100`, `200`), a missing value (`np.nan`), and positive infinity (`np.inf`).",
      },
      {
        line: "print(np.isnan(a),np.isfinite(a))",
        explanation:
          "`np.isnan(a)` flags only `np.nan` (`[False, True, False, False]`), while `np.isfinite(a)` flags finite real numbers (`[True, False, True, False]`), catching BOTH `nan` and `inf`.",
      },
      {
        line: "print(np.nanmean(a))",
        explanation:
          "Demonstrates `nanmean` ignoring `NaN`—and reminds you that `np.inf` still forces `nanmean(a)` to `inf` unless you filter with `a[np.isfinite(a)]` first!",
      },
    ],
    visualizationTips: [
      "Think of `NaN` as 'unknown': asking `unknown == unknown` is `False` because two unknown numbers aren't guaranteed equal.",
    ],
    tipsAndTricks: [
      "Always validate ML inputs with `assert np.isfinite(X).all()`—it catches both `NaN` and `±inf` in one check.",
      "Fit imputation values (mean/median) on **training data only** before filling validation/test arrays to avoid data leakage.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Easy",
        question: "Why does `arr == np.nan` return all `False` in NumPy, and how do you properly count missing or infinite values?",
        answer:
          "By the IEEE-754 floating-point standard, `NaN` is never equal to anything—including itself (`np.nan == np.nan` is `False`). Always use `np.isnan(arr).sum()` for NaNs and `(~np.isfinite(arr)).sum()` for both NaNs and `±inf`.",
        trap: "Writing `arr[arr != np.nan]` keeps every single element including the NaNs!",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Write a function `clean_mean_impute(arr)` that handles both `np.nan` and `±np.inf` by replacing non-finite entries with the finite mean (returning a copy, never mutating the input).",
        answer: "Compute the finite mask with `np.isfinite`, calculate the mean of finite elements, and return a copy with `~mask` replaced.",
        code: `import numpy as np

def clean_mean_impute(arr):
    out = np.asarray(arr, dtype=np.float64).copy()
    valid = np.isfinite(out)
    fill = out[valid].mean() if valid.any() else 0.0
    out[~valid] = fill
    return out

print(clean_mean_impute([100.0, np.nan, 200.0, np.inf]))  # [100. 150. 200. 150.]`,
        trap: "Using `np.nanmean` when `np.inf` is present gives `inf` as the fill value!",
      },
    ],
  },

  "numpy-polynomials-fft": {
    whyItMatters: `### Why Polynomials & FFT Matter in Data Science
Curve fitting (\`polyfit\` / \`polyval\`), trend estimation, root finding (\`roots\`), and **Fourier frequency analysis** (\`np.fft.rfft\`) are essential for sensor/IoT data, seasonality detection in time series, audio processing, and signal filtering.`,
    explanation: `### Polynomials & Real-Signal FFT Basics
- **Descending Power Order:** Coefficients \`[1, -3, 2]\` represent \`1*x^2 - 3*x + 2\`.
- **\`np.polyval(p, x)\`:** Evaluates polynomial \`p\` at every point in \`x\`.
- **\`np.roots(p)\`:** Finds \`x\` where \`p(x) == 0\` (returns \`[2., 1.]\` for \`x^2 - 3x + 2\`).
- **\`np.polyfit(x, y, deg)\`:** Fits a degree-\`deg\` polynomial by least squares (avoid high degrees like \`deg=10\` on noisy data—they overfit wildly!).
- **\`np.fft.rfft(signal)\`:** Converts a real-valued time-domain signal into positive frequency components; bin \`0\` is the DC (mean) component.`,
    codeLineByLine: [
      {
        line: "x=np.linspace(-2,2,9)",
        explanation: "Creates 9 evenly spaced evaluation points from `-2.0` to `2.0`.",
      },
      {
        line: "p=np.array([1,-1,0])",
        explanation: "Represents the quadratic `1*x^2 - 1*x + 0` (coefficients ordered highest power to constant).",
      },
      {
        line: "print(np.polyval(p,x))",
        explanation: "Evaluates `x^2 - x` at all 9 points in `x`.",
      },
      {
        line: "print(np.roots(p))",
        explanation: "Solves `x^2 - x = 0`, returning roots `[1., 0.]`.",
      },
    ],
    visualizationTips: [
      "Think of `rfft` as a prism splitting a combined time wave into the individual frequencies (like separating bass, mid, and treble notes in audio).",
    ],
    tipsAndTricks: [
      "Subtract the mean (`signal - signal.mean()`) before running `rfft` so the `0 Hz` DC spike doesn't dominate your spectrum.",
      "Always pair `np.fft.rfft(y)` with `np.fft.rfftfreq(len(y), d=dt)` to convert bin indices into real Hertz / cycles-per-unit.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Why use `np.fft.rfft` instead of `np.fft.fft` on real-valued time-series or audio signals?",
        answer:
          "For real inputs, the negative-frequency half of `np.fft.fft` is an exact complex-conjugate mirror of the positive half. `rfft` computes only the non-redundant `n//2 + 1` frequency bins, making it roughly **2× faster and half the memory**.",
        trap: "Forgetting to use `rfftfreq` (instead of `fftfreq`) when mapping `rfft` bins to frequencies.",
      },
      {
        type: "Practical",
        difficulty: "Medium",
        question: "Fit a degree-2 quadratic to noisy `(x, y)` points using `np.polyfit`, evaluate the fitted curve with `np.polyval`, and print the RMSE.",
        answer: "Fit coefficients with `np.polyfit(x, y, 2)`, predict with `np.polyval(coeffs, x)`, and compute `np.sqrt(np.mean((y - y_hat)**2))`.",
        code: `import numpy as np

x = np.linspace(-3, 3, 13)
y = 2 * x**2 - x + 1
coeffs = np.polyfit(x, y, deg=2)
y_hat = np.polyval(coeffs, x)
rmse = np.sqrt(np.mean((y - y_hat) ** 2))
print("Coeffs:", np.round(coeffs, 3), "| RMSE:", round(rmse, 6))`,
        trap: "Reading `polyfit` coefficients backwards—index `0` is the highest power (`x^2`), not the intercept!",
      },
    ],
  },

  "numpy-file-io-performance": {
    whyItMatters: `### Why Binary Array I/O (\`.npy\` / \`.npz\`) & Benchmarking Matter
Loading a 500 MB CSV takes seconds of text parsing every run. Saving preprocessed NumPy arrays to binary **\`.npy\`** or **\`.npz\`** preserves exact \`dtype\` and \`shape\` and loads directly into memory in milliseconds. And for arrays larger than RAM, **\`np.memmap\`** lets you slice gigabyte files lazily off disk.`,
    explanation: `### File Formats & Measuring Performance Honest Way
- **\`.npy\` (\`np.save\` / \`np.load\`):** Fast binary format for **one** ndarray—preserves exact shape and dtype.
- **\`.npz\` (\`np.savez\` / \`np.savez_compressed\`):** Zip archive bundling **multiple named** arrays (\`units=u, prices=p\`). Open with a \`with np.load(...) as z:\` context manager.
- **\`np.memmap\`:** Maps a binary file on disk as if it were an in-memory ndarray without loading the whole file into RAM.
- **Benchmarking Rule:** Never guess speed—measure with \`timeit\` or \`time.perf_counter()\`, and verify correctness first (\`assert np.array_equal(...)\`).`,
    codeLineByLine: [
      {
        line: "a=df['units'].to_numpy()",
        explanation: "Extracts the `units` array (`int64`, shape `(12,)`) to persist.",
      },
      {
        line: "np.save('units.npy',a)",
        explanation:
          "Writes `a` to binary `.npy` format on disk, embedding its exact `shape` and `dtype` header so no parsing ambiguity happens on reload.",
      },
      {
        line: "loaded=np.load('units.npy')",
        explanation: "Reads the binary `.npy` file back into an identical NumPy ndarray.",
      },
      {
        line: "print(np.array_equal(a,loaded))",
        explanation:
          "Verifies exact lossless round-trip equality (`True`—every shape and element matches).",
      },
    ],
    visualizationTips: [
      "Think of `.csv` as plain English text (human-readable, slow to parse, loses dtype), and `.npy` as a raw memory snapshot (instant reload, exact dtype).",
    ],
    tipsAndTricks: [
      "Always wrap `np.load('archive.npz')` in a `with` block so the underlying zip file handle closes cleanly.",
      "Use `np.savez_compressed` when storage/network size matters more than write speed.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "How would you process a 40 GB numerical array in NumPy on a laptop with 16 GB of RAM?",
        answer:
          "Use **`np.memmap`** (memory-mapped file) to map the binary array on disk and process it in smaller contiguous row chunks/batches, or process via chunked streaming—never calling `.copy()` or operations that materialize the full 40 GB array in RAM.",
        trap: "Suggesting `np.loadtxt` or reading the entire file into a list first—both crash with `MemoryError`.",
      },
      {
        type: "Practical",
        difficulty: "Easy",
        question: "Why is `np.array_equal(a, b)` safer than `(a == b).all()` when comparing two arrays that might have different shapes or NaNs?",
        answer:
          "`(a == b)` broadcasts shapes (so `[1, 1]` and `[[1, 1], [1, 1]]` would wrongly return `True`!) and raises errors on incompatible shapes. `np.array_equal(a, b)` checks **shape equality first** and returns `False` cleanly if shapes differ (and supports `equal_nan=True` for float NaNs).",
        code: `import numpy as np

a = np.array([1.0, np.nan])
b = np.array([1.0, np.nan])
print("array_equal default:", np.array_equal(a, b))
print("array_equal equal_nan:", np.array_equal(a, b, equal_nan=True))`,
        trap: "Using `bool(a == b)` raises `ValueError`; using `(a == b).all()` can silently pass via broadcasting!",
      },
    ],
  },

  "numpy-function-practice-bank": {
    whyItMatters: `### Why a Function-by-Function Practice Atlas Matters
Knowing concepts is half the job—interviews and daily data engineering demand **fluency** across NumPy's core API: creation, reshaping, broadcasting, set logic, statistics, linear algebra, ufuncs, random generators, and I/O.

Each entry below gives you **why the function exists**, **5 self-contained runnable demonstrations** (usage, shape/dtype check, memory check, edge case, assertion), and **5 targeted practice prompts**.`,
    explanation: `### How to Study This Atlas Effectively
1. **Don't just read—predict first:** Before running any snippet, predict its \`shape\`, \`dtype\`, and whether it returns a **view** or a **copy**.
2. **Focus by problem family:** Creation (\`arange\`, \`linspace\`, \`zeros\`), Shape (\`reshape\`, \`stack\`, \`squeeze\`), Logic (\`where\`, \`select\`, \`argsort\`), Math/Stats (\`mean\`, \`std(ddof=1)\`, \`corrcoef\`), Linear Algebra (\`@\`, \`solve\`, \`svd\`), Safety (\`isfinite\`, \`nan_to_num\`), and Random (\`default_rng\`).`,
    codeLineByLine: [
      {
        line: "units=df['units'].to_numpy()",
        explanation: "Extracts the 12 order unit counts as a 1-D NumPy array (`shape=(12,)`).",
      },
      {
        line: "print(units.shape)",
        explanation: "Prints `(12,)`—always inspect shape before applying transformations.",
      },
      {
        line: "print(units.sum())",
        explanation: "Sums all 12 unit counts (`37`) in compiled C code.",
      },
    ],
    visualizationTips: [
      "Group NumPy's 125+ functions into 7 mental buckets: Create -> Inspect -> Reshape -> Filter/Sort -> Aggregate/Stats -> Linear Algebra -> I/O.",
    ],
    tipsAndTricks: [
      "Whenever you forget a NumPy function's parameters in Jupyter or Python, run `help(np.where)` or `np.where?` instead of guessing.",
    ],
    interviewQuestions: [
      {
        type: "Theoretical",
        difficulty: "Medium",
        question: "Name 5 NumPy functions you use most in an end-to-end ML preprocessing pipeline and state what each returns.",
        answer:
          "1) `np.asarray` (ensures ndarray without unnecessary copy), 2) `np.isfinite` (boolean safety mask catching NaN and inf), 3) `np.where` / `np.clip` (vectorized outlier capping or branching), 4) `np.column_stack` (combines 1-D feature vectors into a 2-D `(N, F)` matrix), 5) `np.random.default_rng` (reproducible train/test shuffling and sampling).",
        trap: "Listing 5 obscure functions without explaining their return shape or role in a real pipeline.",
      },
      {
        type: "Practical",
        difficulty: "Hard",
        question: "Write a mini self-contained NumPy pipeline that takes raw scores `[45, np.nan, 105, -5, 78]`, replaces NaNs with the finite median, clips scores to `[0, 100]`, and returns integer grades plus their sorted descending indices.",
        answer: "Chain `np.isfinite`, `np.nanmedian`, `np.clip`, and `np.argsort(...)[::-1]`.",
        code: `import numpy as np

raw = np.array([45, np.nan, 105, -5, 78], dtype=float)
clean = raw.copy()
clean[~np.isfinite(clean)] = np.nanmedian(clean)
capped = np.clip(clean, 0, 100)
order = np.argsort(capped)[::-1]
print("Capped:", capped, "| Desc order indices:", order)`,
        trap: "Calling `np.clip` *before* replacing `NaN` leaves `NaN` untouched because `NaN` comparisons are always `False`!",
      },
    ],
  },
};
