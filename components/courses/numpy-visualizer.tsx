"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { NUMPY_FUNCTION_PRACTICE } from "@/config/skill-labs";
import { cn } from "@/lib/utils";

type VisualKind =
  | "memory"
  | "creation"
  | "reshape"
  | "broadcast"
  | "join_split"
  | "mask_branch"
  | "sort_search"
  | "stats"
  | "linalg"
  | "ufunc_wave"
  | "nan_guard"
  | "random"
  | "io";

interface FunctionVisualSpec {
  name: string;
  purpose: string;
  example: string;
  kind: VisualKind;
  inputLabel: string;
  outputLabel: string;
  inputValues: string[];
  outputValues: string[];
  shapeFlow: string;
  visualNote: string;
}

const FUNCTION_VISUAL_MAP: Record<
  string,
  Partial<Omit<FunctionVisualSpec, "name" | "purpose" | "example">> & {
    kind: VisualKind;
  }
> = {
  // Creation
  array: { kind: "memory", inputLabel: "Python list [2, 5, 1, 2]", outputLabel: "ndarray int64 (4,)", inputValues: ["2", "5", "1", "2"], outputValues: ["2", "5", "1", "2"], shapeFlow: "list -> (4,) int64", visualNote: "Packs scattered Python object pointers into one contiguous 32-byte int64 buffer." },
  asarray: { kind: "memory", inputLabel: "Sequence / ndarray", outputLabel: "Zero-copy ndarray view", inputValues: ["2", "5", "1", "2"], outputValues: ["2", "5", "1", "2"], shapeFlow: "input -> ndarray", visualNote: "Reuses existing buffer without copying when input is already a matching ndarray." },
  arange: { kind: "creation", inputLabel: "start=0, stop=12, step=2", outputLabel: "6 evenly stepped ints", inputValues: ["0", "2", "4", "6", "8", "10"], outputValues: ["0", "2", "4", "6", "8", "10"], shapeFlow: "range -> (6,)", visualNote: "Generates values from start up to (excluding) stop by fixed step." },
  linspace: { kind: "creation", inputLabel: "start=-5, stop=5, num=5", outputLabel: "5 inclusive floats", inputValues: ["-5.0", "-2.5", "0.0", "2.5", "5.0"], outputValues: ["-5.0", "-2.5", "0.0", "2.5", "5.0"], shapeFlow: "interval -> (5,)", visualNote: "Divides [-5, 5] into exact equal spacing including both endpoints." },
  logspace: { kind: "creation", inputLabel: "10^0 to 10^3 (4 pts)", outputLabel: "Log-spaced powers", inputValues: ["10⁰", "10¹", "10²", "10³"], outputValues: ["1", "10", "100", "1000"], shapeFlow: "exponents -> (4,)", visualNote: "Spaces exponents linearly so values grow by ×10 each step." },
  geomspace: { kind: "creation", inputLabel: "1 to 100 (5 pts)", outputLabel: "Geometric progression", inputValues: ["×3.16", "×3.16", "×3.16", "×3.16"], outputValues: ["1", "3.16", "10", "31.6", "100"], shapeFlow: "bounds -> (5,)", visualNote: "Constant ratio between consecutive points with exact endpoints." },
  zeros: { kind: "creation", inputLabel: "shape=(2, 3), float64", outputLabel: "Zero-initialized matrix", inputValues: ["0.0", "0.0", "0.0", "0.0", "0.0", "0.0"], outputValues: ["0.0", "0.0", "0.0", "0.0", "0.0", "0.0"], shapeFlow: "() -> (2, 3)", visualNote: "Pre-allocates clean zero memory buffer before filling." },
  ones: { kind: "creation", inputLabel: "shape=(2, 3)", outputLabel: "All-ones matrix", inputValues: ["1", "1", "1", "1", "1", "1"], outputValues: ["1", "1", "1", "1", "1", "1"], shapeFlow: "() -> (2, 3)", visualNote: "Useful for bias columns, masks, and neutral multiplicative weights." },
  full: { kind: "creation", inputLabel: "shape=(2, 3), fill=-1", outputLabel: "Constant -1 matrix", inputValues: ["-1", "-1", "-1", "-1", "-1", "-1"], outputValues: ["-1", "-1", "-1", "-1", "-1", "-1"], shapeFlow: "() -> (2, 3)", visualNote: "Initializes every slot with your sentinel value instead of 0." },
  eye: { kind: "linalg", inputLabel: "N = 3", outputLabel: "3×3 Identity matrix", inputValues: ["1", "0", "0", "0", "1", "0", "0", "0", "1"], outputValues: ["1", "0", "0", "0", "1", "0", "0", "0", "1"], shapeFlow: "3 -> (3, 3)", visualNote: "Places 1s on the main diagonal and 0s everywhere else." },
  identity: { kind: "linalg", inputLabel: "n = 3", outputLabel: "Square 3×3 identity", inputValues: ["1", "0", "0", "0", "1", "0", "0", "0", "1"], outputValues: ["1", "0", "0", "0", "1", "0", "0", "0", "1"], shapeFlow: "3 -> (3, 3)", visualNote: "Square identity matrix satisfying A @ I == A." },
  diag: { kind: "linalg", inputLabel: "v = [1, 2, 3]", outputLabel: "Diagonal 3×3 matrix", inputValues: ["1", "2", "3"], outputValues: ["1", "0", "0", "0", "2", "0", "0", "0", "3"], shapeFlow: "(3,) -> (3, 3)", visualNote: "Builds a diagonal matrix from 1-D vector or extracts diagonal from 2-D." },
  // Reshape & axes
  reshape: { kind: "reshape", shapeFlow: "(6,) -> (2, 3)", visualNote: "Keeps exact data order in RAM and re-wraps row/column grid boundaries." },
  ravel: { kind: "reshape", shapeFlow: "(2, 3) -> (6,) view", visualNote: "Unrolls multi-D matrix into 1-D vector as a zero-copy view when contiguous." },
  flatten: { kind: "reshape", shapeFlow: "(2, 3) -> (6,) copy", visualNote: "Unrolls into 1-D vector and always allocates an independent copy." },
  transpose: { kind: "reshape", shapeFlow: "(2, 3) -> (3, 2)", visualNote: "Swaps axis 0 and axis 1 so element [r, c] moves to [c, r]." },
  swapaxes: { kind: "reshape", shapeFlow: "(3, 1, 4) -> (4, 1, 3)", visualNote: "Exchanges two selected axes in array metadata without copying." },
  moveaxis: { kind: "reshape", shapeFlow: "(3, 1, 4) -> (1, 4, 3)", visualNote: "Moves axis 0 (channels/batch) to the last axis." },
  expand_dims: { kind: "reshape", shapeFlow: "(6,) -> (6, 1)", visualNote: "Inserts a size-1 axis so a 1-D vector can broadcast as a column." },
  squeeze: { kind: "reshape", shapeFlow: "(1, 2, 3) -> (2, 3)", visualNote: "Drops size-1 singleton axes while keeping all elements intact." },
  // Join & Split
  concatenate: { kind: "join_split", shapeFlow: "(4,) + (4,) -> (8,)", visualNote: "Glues arrays end-to-end along an existing axis." },
  stack: { kind: "join_split", shapeFlow: "(4,) + (4,) -> (2, 4)", visualNote: "Creates a brand-new axis and places arrays on parallel tracks." },
  vstack: { kind: "join_split", shapeFlow: "(4,) + (4,) -> (2, 4)", visualNote: "Stacks arrays vertically as stacked rows (axis 0)." },
  hstack: { kind: "join_split", shapeFlow: "(4, 1) + (4, 1) -> (4, 2)", visualNote: "Stacks arrays horizontally side-by-side (axis 1)." },
  column_stack: { kind: "join_split", shapeFlow: "(4,) + (4,) -> (4, 2)", visualNote: "Turns 1-D feature vectors into 2-D matrix columns." },
  split: { kind: "join_split", shapeFlow: "(6,) -> 3 × (2,)", visualNote: "Divides an array into equal views without copying memory." },
  array_split: { kind: "join_split", shapeFlow: "(7,) -> (3,), (2,), (2,)", visualNote: "Splits into nearly equal chunks even when size isn't divisible." },
  tile: { kind: "join_split", shapeFlow: "[2, 5] -> [2, 5, 2, 5]", visualNote: "Repeats the entire array pattern N times." },
  repeat: { kind: "join_split", shapeFlow: "[2, 5] -> [2, 2, 5, 5]", visualNote: "Duplicates each individual element N times in place." },
  // Mask & Branch
  where: { kind: "mask_branch", shapeFlow: "mask + (6,) -> (6,)", visualNote: "Evaluates boolean stencil per element: True picks X, False picks Y." },
  select: { kind: "mask_branch", shapeFlow: "conds + choices -> (6,)", visualNote: "Vectorized if / elif / else across ordered condition masks." },
  clip: { kind: "mask_branch", shapeFlow: "[1, 12] -> [2, 10]", visualNote: "Clamps values below min up to min, and above max down to max." },
  take: { kind: "mask_branch", shapeFlow: "indices [0, 3, 5] -> (3,)", visualNote: "Extracts elements at explicit integer index positions." },
  argwhere: { kind: "mask_branch", shapeFlow: "mask -> (k, ndim) coords", visualNote: "Returns the exact coordinate indices where condition is True." },
  isin: { kind: "mask_branch", shapeFlow: "(6,) in {2, 5} -> bool (6,)", visualNote: "Produces a True/False membership mask against a target set." },
  // Sort & Search & Set
  sort: { kind: "sort_search", shapeFlow: "[5, 2, 9, 1] -> [1, 2, 5, 9]", visualNote: "Reorders values from smallest to largest along the target axis." },
  argsort: { kind: "sort_search", shapeFlow: "[5, 2, 9, 1] -> idx [3, 1, 0, 2]", visualNote: "Returns index positions that sort the array—ideal for sorting linked columns." },
  argmax: { kind: "sort_search", shapeFlow: "[5, 2, 9, 1] -> index 2", visualNote: "Finds the index position of the maximum value (used for class prediction)." },
  argmin: { kind: "sort_search", shapeFlow: "[5, 2, 9, 1] -> index 3", visualNote: "Finds the index position of the minimum value." },
  unique: { kind: "sort_search", shapeFlow: "[2, 5, 2, 1] -> [1, 2, 5]", visualNote: "Extracts sorted unique elements (and optional counts)." },
  bincount: { kind: "sort_search", shapeFlow: "[0, 1, 1, 3] -> [1, 2, 0, 1]", visualNote: "Counts how many times each non-negative integer appears." },
  intersect1d: { kind: "sort_search", shapeFlow: "{1,3,5} ∩ {3,5,9} -> [3, 5]", visualNote: "Finds sorted elements common to both arrays." },
  union1d: { kind: "sort_search", shapeFlow: "{1,2} ∪ {2,3} -> [1, 2, 3]", visualNote: "Combines both arrays into sorted unique values." },
  setdiff1d: { kind: "sort_search", shapeFlow: "{1,2,3} \\ {2} -> [1, 3]", visualNote: "Returns sorted values present in first array but missing from second." },
  // Stats & Cumulative
  sum: { kind: "stats", shapeFlow: "(6,) -> scalar 24", visualNote: "Reduces all elements (or one axis) by summing in compiled C." },
  prod: { kind: "stats", shapeFlow: "[2, 3, 4] -> 24", visualNote: "Multiplies all elements along the specified axis." },
  min: { kind: "stats", shapeFlow: "[5, 2, 9, 1] -> 1", visualNote: "Scans array in C to locate minimum value." },
  max: { kind: "stats", shapeFlow: "[5, 2, 9, 1] -> 9", visualNote: "Scans array in C to locate maximum value." },
  mean: { kind: "stats", shapeFlow: "[2, 4, 6, 8] -> 5.0", visualNote: "Arithmetic average: sum divided by element count." },
  median: { kind: "stats", shapeFlow: "[1, 2, 100] -> 2.0", visualNote: "50th percentile—stays robust against extreme outliers." },
  average: { kind: "stats", shapeFlow: "prices + weights -> 133.3", visualNote: "Weighted average accounting for quantity/importance per item." },
  var: { kind: "stats", shapeFlow: "ddof=1 -> sample variance", visualNote: "Average squared deviation from mean (pass ddof=1 for sample)." },
  std: { kind: "stats", shapeFlow: "ddof=1 -> sqrt(var)", visualNote: "Spread around the mean in original units." },
  ptp: { kind: "stats", shapeFlow: "max - min -> range", visualNote: "Peak-to-peak spread: maximum minus minimum." },
  percentile: { kind: "stats", shapeFlow: "75th pct -> Q3", visualNote: "Finds threshold below which P% of sorted observations fall." },
  quantile: { kind: "stats", shapeFlow: "[0.25, 0.5, 0.75] -> quartiles", visualNote: "Same as percentile using proportions [0..1]." },
  corrcoef: { kind: "stats", shapeFlow: "(N, 2) -> (2, 2) matrix", visualNote: "Measures linear association (-1 to +1) between variable pairs." },
  cov: { kind: "stats", shapeFlow: "(N, 2) -> (2, 2) cov", visualNote: "Unnormalized joint variability between features." },
  histogram: { kind: "stats", shapeFlow: "values -> counts + bin edges", visualNote: "Buckets continuous numbers into discrete frequency bars." },
  diff: { kind: "stats", shapeFlow: "(5,) -> (4,) steps", visualNote: "Computes adjacent change x[i+1] - x[i] (length shrinks by 1)." },
  gradient: { kind: "stats", shapeFlow: "(5,) -> (5,) slopes", visualNote: "Estimates central-difference slope while preserving array length." },
  cumsum: { kind: "stats", shapeFlow: "[2, 3, 5] -> [2, 5, 10]", visualNote: "Running cumulative total across elements." },
  cumprod: { kind: "stats", shapeFlow: "[2, 3, 4] -> [2, 6, 24]", visualNote: "Running cumulative product (e.g. compound growth factors)." },
  convolve: { kind: "stats", shapeFlow: "signal * kernel -> smoothed", visualNote: "Slides a weighted window across 1-D data (e.g. moving average)." },
  // Linear Algebra
  dot: { kind: "linalg", shapeFlow: "(4,) · (4,) -> scalar", visualNote: "Multiplies paired elements and sums into a single inner product." },
  matmul: { kind: "linalg", shapeFlow: "(2, 3) @ (3, 2) -> (2, 2)", visualNote: "Sweeps rows of A across columns of B to compute matrix product." },
  inner: { kind: "linalg", shapeFlow: "(4,) , (4,) -> scalar", visualNote: "Dot product along the last axes of both arrays." },
  outer: { kind: "linalg", shapeFlow: "(3,) ⊗ (3,) -> (3, 3)", visualNote: "All-pairs product grid A[i] * B[j]." },
  tensordot: { kind: "linalg", shapeFlow: "(2, 3) ⊗ (3, 2) -> (2, 2)", visualNote: "Contracts specified axes between higher-dimensional tensors." },
  vdot: { kind: "linalg", shapeFlow: "flatten & conjugate dot", visualNote: "Flattens inputs to 1-D and computes conjugated dot product." },
  "linalg.norm": { kind: "linalg", shapeFlow: "[3, 4] -> length 5.0", visualNote: "Computes Euclidean vector magnitude sqrt(sum(x^2))." },
  "linalg.solve": { kind: "linalg", shapeFlow: "Ax = b -> x (LU solve)", visualNote: "Solves linear system directly via LU factorization without inv(A)." },
  "linalg.inv": { kind: "linalg", shapeFlow: "A -> A⁻¹", visualNote: "Matrix inverse satisfying A @ A⁻¹ ≈ I." },
  "linalg.det": { kind: "linalg", shapeFlow: "(2, 2) -> scalar area/vol", visualNote: "Determinant measures scaling factor; 0 means singular matrix." },
  "linalg.eig": { kind: "linalg", shapeFlow: "A -> eigenvalues + vectors", visualNote: "Finds invariant directions that only stretch under A." },
  "linalg.eigh": { kind: "linalg", shapeFlow: "symmetric A -> real eig", visualNote: "Fast, guaranteed-real eigendecomposition for symmetric matrices." },
  "linalg.svd": { kind: "linalg", shapeFlow: "A -> U @ Σ @ Vᵀ", visualNote: "Factors any matrix into orthogonal rotations and singular values (PCA)." },
  "linalg.pinv": { kind: "linalg", shapeFlow: "(m, n) -> (n, m) A⁺", visualNote: "Moore-Penrose pseudoinverse via SVD for non-square matrices." },
  "linalg.matrix_rank": { kind: "linalg", shapeFlow: "A -> independent dims", visualNote: "Counts linearly independent rows/columns above numerical tolerance." },
  "linalg.cond": { kind: "linalg", shapeFlow: "A -> sensitivity ratio", visualNote: "Condition number: large values warn of unstable linear solves." },
  "linalg.qr": { kind: "linalg", shapeFlow: "A -> Q (ortho) @ R (upper)", visualNote: "Orthogonal-triangular factorization used in least squares." },
  // Math Ufuncs & Polynomials & FFT
  add: { kind: "ufunc_wave", inputValues: ["2", "5", "1", "7"], outputValues: ["12", "15", "11", "17"], shapeFlow: "(4,) + 10 -> (4,)", visualNote: "Adds 10 to every element simultaneously in C." },
  subtract: { kind: "ufunc_wave", inputValues: ["100", "200", "150", "90"], outputValues: ["0", "100", "50", "-10"], shapeFlow: "(4,) - 100 -> (4,)", visualNote: "Subtracts 100 elementwise without a loop." },
  multiply: { kind: "ufunc_wave", inputValues: ["2", "5", "1", "4"], outputValues: ["200", "250", "200", "600"], shapeFlow: "(4,) * (4,) -> (4,)", visualNote: "Computes revenue = units * unit_price elementwise." },
  divide: { kind: "ufunc_wave", inputValues: ["200", "250", "200", "600"], outputValues: ["100", "50", "200", "150"], shapeFlow: "(4,) / (4,) -> float64", visualNote: "Always returns float64 in Python 3 / NumPy true division." },
  power: { kind: "ufunc_wave", inputValues: ["1", "2", "3", "4"], outputValues: ["1", "4", "9", "16"], shapeFlow: "x ** 2 -> (4,)", visualNote: "Raises each array item to the specified exponent." },
  remainder: { kind: "ufunc_wave", inputValues: ["2", "5", "7", "10"], outputValues: ["2", "2", "1", "1"], shapeFlow: "x % 3 -> (4,)", visualNote: "Computes modulo remainder across every element." },
  absolute: { kind: "ufunc_wave", inputValues: ["-3", "-1", "0", "2"], outputValues: ["3", "1", "0", "2"], shapeFlow: "|x| -> (4,)", visualNote: "Maps negative residuals to non-negative magnitudes." },
  sqrt: { kind: "ufunc_wave", inputValues: ["1", "4", "9", "16"], outputValues: ["1.0", "2.0", "3.0", "4.0"], shapeFlow: "sqrt(x) -> float64", visualNote: "Vectorized square root across all elements." },
  exp: { kind: "ufunc_wave", inputValues: ["0", "0.5", "1.0", "2.0"], outputValues: ["1.0", "1.65", "2.72", "7.39"], shapeFlow: "e^x -> (4,)", visualNote: "Used inside softmax and sigmoid neural activations." },
  log: { kind: "ufunc_wave", inputValues: ["1", "2.72", "7.39", "20.1"], outputValues: ["0.0", "1.0", "2.0", "3.0"], shapeFlow: "ln(x) -> (4,)", visualNote: "Compresses right-skewed prices/revenues for modeling." },
  log10: { kind: "ufunc_wave", inputValues: ["1", "10", "100", "1000"], outputValues: ["0.0", "1.0", "2.0", "3.0"], shapeFlow: "log10(x) -> (4,)", visualNote: "Measures orders of magnitude cleanly." },
  sin: { kind: "ufunc_wave", inputValues: ["0", "π/2", "π", "3π/2"], outputValues: ["0.0", "1.0", "0.0", "-1.0"], shapeFlow: "radians -> [-1, 1]", visualNote: "Computes cyclic sine values (used in cyclic time features)." },
  cos: { kind: "ufunc_wave", inputValues: ["0", "π/2", "π", "2π"], outputValues: ["1.0", "0.0", "-1.0", "1.0"], shapeFlow: "radians -> [-1, 1]", visualNote: "Pairs with sin() to encode circular angles or hours." },
  tan: { kind: "ufunc_wave", inputValues: ["0", "π/6", "π/4"], outputValues: ["0.0", "0.58", "1.0"], shapeFlow: "radians -> tan(x)", visualNote: "Computes tangent ratio sin(x)/cos(x) vectorized." },
  round: { kind: "ufunc_wave", inputValues: ["0.6667", "1.3333", "2.6667"], outputValues: ["0.67", "1.33", "2.67"], shapeFlow: "decimals=2 -> rounded", visualNote: "Rounds array values to N decimal places." },
  floor: { kind: "ufunc_wave", inputValues: ["0.5", "1.5", "2.9"], outputValues: ["0.0", "1.0", "2.0"], shapeFlow: "floor(x) -> (3,)", visualNote: "Rounds every number down toward -infinity." },
  ceil: { kind: "ufunc_wave", inputValues: ["0.1", "1.5", "2.1"], outputValues: ["1.0", "2.0", "3.0"], shapeFlow: "ceil(x) -> (3,)", visualNote: "Rounds every number up toward +infinity." },
  polyval: { kind: "ufunc_wave", inputValues: ["0", "1", "2", "3"], outputValues: ["2", "0", "0", "2"], shapeFlow: "p(x) -> (4,)", visualNote: "Evaluates polynomial x² - 3x + 2 across grid x." },
  polyfit: { kind: "ufunc_wave", inputValues: ["x[0..4]", "y[0..4]"], outputValues: ["1.0", "-3.0", "2.0"], shapeFlow: "(x, y, deg=2) -> coeffs", visualNote: "Fits least-squares polynomial coefficients in descending power." },
  roots: { kind: "ufunc_wave", inputValues: ["[1, -3, 2]"], outputValues: ["2.0", "1.0"], shapeFlow: "coeffs -> roots", visualNote: "Finds x values where polynomial p(x) equals zero." },
  "fft.rfft": { kind: "ufunc_wave", inputValues: ["time signal (16,)"], outputValues: ["DC", "f1", "f2", "peak f3"], shapeFlow: "(16,) -> (9,) spectrum", visualNote: "Transforms time-domain signal into frequency amplitudes." },
  "fft.rfftfreq": { kind: "ufunc_wave", inputValues: ["n=16, d=1/16"], outputValues: ["0 Hz", "1 Hz", "2 Hz", "3 Hz"], shapeFlow: "(16,) -> (9,) Hz bins", visualNote: "Maps each rfft bin index to its real physical frequency." },
  // NaN / Inf Guards
  isfinite: { kind: "nan_guard", shapeFlow: "[10, nan, inf] -> [T, F, F]", visualNote: "True only for finite real numbers—catches BOTH NaN and ±inf." },
  isnan: { kind: "nan_guard", shapeFlow: "[10, nan, inf] -> [F, T, F]", visualNote: "Detects NaN safely because `nan == nan` is always False." },
  isinf: { kind: "nan_guard", shapeFlow: "[10, nan, inf] -> [F, F, T]", visualNote: "Detects positive or negative infinity overflow values." },
  nan_to_num: { kind: "nan_guard", shapeFlow: "nan/inf -> finite numbers", visualNote: "Replaces NaN and ±inf with safe documented defaults." },
  nanmean: { kind: "nan_guard", shapeFlow: "[10, nan, 30] -> 20.0", visualNote: "Computes arithmetic mean skipping NaN slots." },
  nansum: { kind: "nan_guard", shapeFlow: "[10, nan, 30] -> 40.0", visualNote: "Sums finite entries while ignoring NaN entries." },
  nanmedian: { kind: "nan_guard", shapeFlow: "[10, nan, 30] -> 20.0", visualNote: "Finds median ignoring NaN observations." },
  // Random
  "random.default_rng": { kind: "random", shapeFlow: "seed(42) -> isolated stream", visualNote: "Creates an independent PCG64 generator unaffected by global state." },
  "rng.integers": { kind: "random", shapeFlow: "rng -> uniform ints [low, high)", visualNote: "Draws reproducible random integers (upper bound excluded)." },
  "rng.random": { kind: "random", shapeFlow: "rng -> floats in [0, 1)", visualNote: "Draws uniform continuous samples for probabilities and Monte Carlo." },
  "rng.normal": { kind: "random", shapeFlow: "rng -> Gaussian bell curve", visualNote: "Draws values clustered around `loc` with spread `scale`." },
  "rng.choice": { kind: "random", shapeFlow: "arr -> random sample/bootstrap", visualNote: "Picks items with replacement (bootstrap) or without replacement." },
  "rng.permutation": { kind: "random", shapeFlow: "arr -> shuffled copy", visualNote: "Returns a randomly reordered copy leaving the original safe." },
  "rng.shuffle": { kind: "random", shapeFlow: "arr -> shuffled in-place", visualNote: "Reorders rows in place along axis 0 without allocating a copy." },
  // I/O
  save: { kind: "io", shapeFlow: "ndarray -> units.npy", visualNote: "Writes binary buffer + shape/dtype header for millisecond reload." },
  savez: { kind: "io", shapeFlow: "dict of arrays -> sales.npz", visualNote: "Bundles multiple named arrays into one zip archive." },
  load: { kind: "io", shapeFlow: "units.npy -> exact ndarray", visualNote: "Restores exact binary array, shape, and dtype losslessly." },
  loadtxt: { kind: "io", shapeFlow: "data.csv -> float ndarray", visualNote: "Parses clean numeric delimited text into an ndarray." },
  genfromtxt: { kind: "io", shapeFlow: "dirty CSV -> masked/typed", visualNote: "Handles missing cells and mixed columns when loading text." },
  savetxt: { kind: "io", shapeFlow: "ndarray -> delimited CSV", visualNote: "Exports numeric array as human-readable text." },
  memmap: { kind: "io", shapeFlow: "disk file <-> lazy slice view", visualNote: "Maps giant binary disk files as slices without loading all into RAM." },
};

const LESSON_DEFAULT_FUNCTION: Record<string, string> = {
  "numpy-what-why-purpose": "array",
  "numpy-arrays-indexing": "array",
  "numpy-broadcasting-statistics": "broadcasting-demo",
  "numpy-dimensional-data": "arange",
  "numpy-two-dimensional-arrays": "transpose",
  "numpy-three-dimensional-arrays": "reshape",
  "numpy-n-dimension-concepts": "expand_dims",
  "numpy-reshaping-joins-splits": "stack",
  "numpy-step-functions": "where",
  "numpy-vectorization-visualization": "linspace",
  "numpy-animation": "sin",
  "numpy-random-simulation": "rng.normal",
  "numpy-linear-algebra": "matmul",
  "numpy-statistical-tools": "mean",
  "numpy-dtypes-memory": "asarray",
  "numpy-broadcasting-ufunc": "broadcasting-demo",
  "numpy-index-search-sort": "argsort",
  "numpy-missing-masked": "isfinite",
  "numpy-polynomials-fft": "fft.rfft",
  "numpy-file-io-performance": "save",
  "numpy-function-practice-bank": "reshape",
};

function getSpecForFunction(fnName: string): FunctionVisualSpec {
  if (fnName === "broadcasting-demo") {
    return {
      name: "broadcasting",
      purpose: "Pair arrays of compatible shapes (e.g. (3, 1) + (4,)) without copying memory.",
      example: "x = np.array([[1], [2], [3]])\ny = np.array([10, 20, 30, 40])\nresult = x + y  # shape (3, 4)",
      kind: "broadcast",
      inputLabel: "(3, 1) + (4,)",
      outputLabel: "Broadcasted (3, 4)",
      inputValues: ["1", "2", "3"],
      outputValues: ["10", "20", "30", "40"],
      shapeFlow: "(3, 1) + (4,) -> (3, 4)",
      visualNote: "Trailing axes align right-to-left: size 1 stretches across 4 columns, and missing row axis stretches across 3 rows.",
    };
  }

  const base = NUMPY_FUNCTION_PRACTICE.find((f) => f.name === fnName) || NUMPY_FUNCTION_PRACTICE[0];
  const mapped = FUNCTION_VISUAL_MAP[base.name];

  return {
    name: base.name,
    purpose: base.purpose,
    example: base.example,
    kind: mapped?.kind ?? "ufunc_wave",
    inputLabel: mapped?.inputLabel ?? "Input array x",
    outputLabel: mapped?.outputLabel ?? `np.${base.name}(x)`,
    inputValues: mapped?.inputValues ?? ["1", "2", "3", "4", "5", "6"],
    outputValues: mapped?.outputValues ?? ["f(1)", "f(2)", "f(3)", "f(4)", "f(5)", "f(6)"],
    shapeFlow: mapped?.shapeFlow ?? "elementwise ufunc -> same shape",
    visualNote:
      mapped?.visualNote ??
      `Applies compiled C kernel np.${base.name} across every element simultaneously without a Python loop.`,
  };
}

interface NumPyVisualizerProps {
  lessonId: string;
}

export default function NumPyVisualizer({ lessonId }: NumPyVisualizerProps) {
  const defaultFn = LESSON_DEFAULT_FUNCTION[lessonId] || "array";
  const [selectedFn, setSelectedFn] = useState<string>(defaultFn);
  const [search, setSearch] = useState("");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    setSelectedFn(LESSON_DEFAULT_FUNCTION[lessonId] || "array");
    setStep(0);
  }, [lessonId]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing]);

  const spec = useMemo(() => getSpecForFunction(selectedFn), [selectedFn]);

  const filteredFunctions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = [
      { name: "broadcasting-demo", label: "broadcasting (shape stretch)" },
      ...NUMPY_FUNCTION_PRACTICE.map((f) => ({ name: f.name, label: `np.${f.name}` })),
    ];
    if (!q) return list;
    return list.filter((item) => item.label.toLowerCase().includes(q));
  }, [search]);

  const stageLabel = [
    "1. Allocate / Read Input",
    "2. Check Shape & Dtype Contract",
    "3. Execute Vectorized Operation",
    "4. Produce Output Buffer",
  ][step];

  return (
    <section
      aria-label="Interactive Animated NumPy Function Visualizer"
      className="my-8 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs no-print"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 bg-gradient-to-r from-accent/10 via-primary/5 to-transparent px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Interactive Function Visualizer · Animated Execution
            </h2>
            <p className="text-xs text-muted-foreground">
              Explore all {NUMPY_FUNCTION_PRACTICE.length} NumPy functions with live step-by-step animation
            </p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 3) % 4);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            title="Previous step"
            aria-label="Previous animation step"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-accent/50"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Animate"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % 4);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            title="Next step"
            aria-label="Next animation step"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setPlaying(true);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            title="Reset animation"
            aria-label="Reset animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Search & Function Selector Bar */}
      <div className="flex flex-col gap-3 border-b border-border/50 bg-muted/25 px-5 py-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter any of 124 NumPy functions (e.g. reshape, where, argsort, svd)…"
            aria-label="Filter NumPy functions"
            className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs outline-none focus:border-accent/60"
          />
        </div>
        <select
          value={selectedFn}
          onChange={(e) => {
            setSelectedFn(e.target.value);
            setStep(0);
          }}
          aria-label="Select NumPy function to visualize"
          className="h-9 rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground outline-none focus:border-accent/60 sm:w-64"
        >
          {filteredFunctions.map((item) => (
            <option key={item.name} value={item.name}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {/* Live Visual Stage */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-accent/15 px-2.5 py-1 font-mono text-xs font-semibold text-accent">
              {spec.name === "broadcasting" ? "Broadcasting" : `np.${spec.name}`}
            </span>
            <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
              {spec.shapeFlow}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            {stageLabel}
          </span>
        </div>

        {/* Visual Canvas */}
        <div className="rounded-xl border border-border/70 bg-muted/20 p-4 sm:p-5">
          <VisualStage spec={spec} step={step} />
        </div>

        {/* Explanation + Syntax */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              What happens visually
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground">
              {spec.purpose} {spec.visualNote}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-code-bg p-3.5 text-code-fg">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-code-fg/50">
              Syntax
            </p>
            <pre className="mt-1 overflow-x-auto font-mono text-xs leading-relaxed text-code-accent">
              <code>{spec.example}</code>
            </pre>
          </div>
        </div>

        {/* Step Indicator Pills */}
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 1, 2, 3].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(idx);
              }}
              className={cn(
                "h-1.5 rounded-full transition-all",
                step === idx ? "bg-accent" : step > idx ? "bg-accent/40" : "bg-border"
              )}
              aria-label={`Jump to step ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function VisualStage({ spec, step }: { spec: FunctionVisualSpec; step: number }) {
  switch (spec.kind) {
    case "memory":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-border/60 bg-card p-3">
            <p className="font-mono text-[11px] font-semibold text-muted-foreground">
              Python list (Pointer Indirection)
            </p>
            <div className="flex items-center gap-1.5">
              {spec.inputValues.map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={cn(
                      "rounded border px-2 py-1 font-mono text-[11px] transition-all duration-500",
                      step === i % 4
                        ? "border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-400 scale-105"
                        : "border-border bg-muted/40 text-muted-foreground"
                    )}
                  >
                    ptr→
                  </div>
                  <div className="h-3 w-px bg-border" />
                  <div className="rounded border border-dashed border-border px-2 py-1 font-mono text-[10px]">
                    PyObj({v})
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-accent/40 bg-accent/5 p-3">
            <p className="font-mono text-[11px] font-semibold text-accent">
              NumPy ndarray (Contiguous C Buffer)
            </p>
            <div className="flex items-center overflow-hidden rounded-lg border border-accent/40">
              {spec.outputValues.map((v, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex-1 border-r last:border-r-0 border-accent/25 py-3 text-center font-mono text-xs font-bold transition-all duration-500",
                    step >= 2
                      ? "bg-accent text-accent-foreground"
                      : step === 1
                        ? "bg-accent/20 text-foreground"
                        : "bg-card text-foreground"
                  )}
                >
                  {v}
                </div>
              ))}
            </div>
            <p className="font-mono text-[10px] text-muted-foreground">
              Single SIMD/C pass · 8 bytes × {spec.outputValues.length} = {spec.outputValues.length * 8} bytes
            </p>
          </div>
        </div>
      );

    case "reshape": {
      const cells = ["0", "1", "2", "3", "4", "5"];
      const is2D = step >= 2;
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span>{step < 2 ? "Before: 1-D Vector (6,)" : `After ${spec.name}: ${spec.shapeFlow}`}</span>
            <span className="text-accent font-semibold">Zero-copy layout morph</span>
          </div>
          <div
            className={cn(
              "grid gap-2 transition-all duration-700",
              is2D ? "grid-cols-3 max-w-xs mx-auto" : "grid-cols-6"
            )}
          >
            {cells.map((c, idx) => (
              <div
                key={c}
                className={cn(
                  "flex h-11 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-all duration-500",
                  is2D
                    ? idx < 3
                      ? "border-accent/60 bg-accent/15 text-accent"
                      : "border-primary/60 bg-primary/15 text-primary"
                    : "border-border bg-card text-foreground"
                )}
              >
                [{c}]
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "broadcast": {
      const rows = [1, 2, 3];
      const cols = [10, 20, 30, 40];
      return (
        <div className="space-y-3">
          <p className="font-mono text-xs text-muted-foreground">
            {step === 0 && "Step 1: Column (3, 1) and Row (4,) start separate"}
            {step === 1 && "Step 2: Column stretches right across 4 columns"}
            {step === 2 && "Step 3: Row stretches down across 3 rows"}
            {step === 3 && "Step 4: Elementwise addition produces (3, 4) matrix"}
          </p>
          <div className="grid grid-cols-5 gap-1.5 max-w-md mx-auto font-mono text-xs">
            <div className="flex items-center justify-center text-[10px] text-muted-foreground">+</div>
            {cols.map((c) => (
              <div
                key={c}
                className={cn(
                  "rounded-md border py-2 text-center font-semibold transition-all duration-500",
                  step >= 2 ? "border-primary bg-primary/15 text-primary" : "border-border bg-card"
                )}
              >
                {c}
              </div>
            ))}
            {rows.map((r) => (
              <React.Fragment key={r}>
                <div
                  className={cn(
                    "rounded-md border py-2 text-center font-semibold transition-all duration-500",
                    step >= 1 ? "border-accent bg-accent/15 text-accent" : "border-border bg-card"
                  )}
                >
                  {r}
                </div>
                {cols.map((c) => (
                  <div
                    key={`${r}-${c}`}
                    className={cn(
                      "rounded-md border py-2 text-center transition-all duration-500",
                      step === 3
                        ? "border-emerald-500/60 bg-emerald-500/15 font-bold text-foreground scale-100"
                        : step >= 1
                          ? "border-dashed border-accent/40 bg-accent/5 text-muted-foreground"
                          : "border-transparent bg-transparent text-transparent"
                    )}
                  >
                    {step === 3 ? r + c : step >= 1 ? `${r}+${c}` : "·"}
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      );
    }

    case "join_split": {
      const isSplit = ["split", "array_split"].includes(spec.name);
      return (
        <div className="flex flex-col items-center gap-3 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div
              className={cn(
                "flex gap-1 rounded-lg border border-accent/50 bg-accent/10 p-1.5 transition-all duration-500",
                step >= 2 && !isSplit && "translate-x-1",
                step >= 2 && isSplit && "-translate-x-2"
              )}
            >
              {["2", "5", "1"].map((v, i) => (
                <span key={i} className="rounded bg-card px-2.5 py-1 font-bold">{v}</span>
              ))}
            </div>
            <span className="text-muted-foreground font-bold">
              {isSplit ? (step >= 2 ? "✂️" : "->") : step >= 2 ? "⇄" : "+"}
            </span>
            <div
              className={cn(
                "flex gap-1 rounded-lg border border-primary/50 bg-primary/10 p-1.5 transition-all duration-500",
                step >= 2 && !isSplit && "-translate-x-1",
                step >= 2 && isSplit && "translate-x-2"
              )}
            >
              {["100", "200", "50"].map((v, i) => (
                <span key={i} className="rounded bg-card px-2.5 py-1 font-bold">{v}</span>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {step >= 2 ? `Output: ${spec.shapeFlow}` : "Preparing array axis alignment…"}
          </p>
        </div>
      );
    }

    case "mask_branch": {
      const vals = [2, 8, 1, 5, 10, 3];
      return (
        <div className="space-y-2.5 font-mono text-xs max-w-md mx-auto">
          <div className="grid grid-cols-6 gap-1.5">
            {vals.map((v, i) => {
              const pass = v >= 5;
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-full rounded border border-border bg-card py-1.5 text-center font-semibold">
                    {v}
                  </div>
                  <div
                    className={cn(
                      "w-full rounded py-0.5 text-center text-[10px] font-bold transition-all duration-500",
                      step >= 1
                        ? pass
                          ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                          : "bg-rose-500/15 text-rose-500"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {step >= 1 ? (pass ? "T" : "F") : "?"}
                  </div>
                  <div
                    className={cn(
                      "w-full rounded border py-1.5 text-center font-bold transition-all duration-500",
                      step >= 2 && pass
                        ? "border-accent bg-accent text-accent-foreground"
                        : step >= 2
                          ? "border-border bg-muted/50 text-muted-foreground"
                          : "border-dashed border-border text-transparent"
                    )}
                  >
                    {step >= 2 ? (pass ? v : 0) : "·"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case "sort_search": {
      const unsorted = [5, 2, 9, 1, 7];
      const sorted = [1, 2, 5, 7, 9];
      const shown = step >= 2 ? sorted : unsorted;
      return (
        <div className="space-y-3 max-w-md mx-auto">
          <div className="flex items-end justify-center gap-3 h-28 pt-2">
            {shown.map((val, idx) => {
              const isPeak = val === 9;
              return (
                <div key={idx} className="flex flex-col items-center gap-1 w-10">
                  <span className="font-mono text-[10px] font-bold">{val}</span>
                  <div
                    className={cn(
                      "w-full rounded-t-md transition-all duration-700",
                      isPeak && step >= 2 ? "bg-accent" : "bg-primary/65"
                    )}
                    style={{ height: `${val * 9}px` }}
                  />
                  <span className="font-mono text-[10px] text-muted-foreground">[{idx}]</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case "stats": {
      const bars = [2, 5, 3, 8, 4, 6];
      return (
        <div className="space-y-3 max-w-md mx-auto">
          <div className="relative flex items-end justify-center gap-2.5 h-24 pt-2">
            {bars.map((val, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1 w-9">
                <div
                  className={cn(
                    "w-full rounded-t-md transition-all duration-500",
                    step >= 2 ? "bg-accent/80" : "bg-primary/50"
                  )}
                  style={{ height: `${val * 9}px` }}
                />
                <span className="font-mono text-[10px]">{val}</span>
              </div>
            ))}
            {step >= 2 && (
              <div
                className="absolute inset-x-0 border-t-2 border-dashed border-amber-500 transition-opacity duration-500"
                style={{ bottom: "56px" }}
              >
                <span className="absolute right-0 -top-4 rounded bg-amber-500/20 px-1.5 font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  mean ≈ 4.67
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }

    case "linalg": {
      const activeRow = step % 2;
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs">
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-card p-2">
            {[2, 1, 1, 3].map((n, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded border font-bold transition-colors duration-300",
                  Math.floor(i / 2) === activeRow
                    ? "border-accent bg-accent/20 text-accent"
                    : "border-border/50"
                )}
              >
                {n}
              </div>
            ))}
          </div>
          <span className="font-bold text-accent">@</span>
          <div className="grid grid-cols-1 gap-1 rounded-lg border border-border bg-card p-2">
            {[1.6, 1.8].map((n, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-9 w-11 items-center justify-center rounded border font-bold transition-colors duration-300",
                  step >= 1 ? "border-primary bg-primary/15 text-primary" : "border-border/50"
                )}
              >
                {n}
              </div>
            ))}
          </div>
          <span className="font-bold">=</span>
          <div className="grid grid-cols-1 gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2">
            {[5, 7].map((n, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded border font-bold transition-all duration-300",
                  i === activeRow ? "border-emerald-500 bg-emerald-500 text-white" : "border-border/50"
                )}
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "nan_guard": {
      const items = ["100", "NaN", "200", "∞", "300"];
      return (
        <div className="grid grid-cols-5 gap-2 max-w-md mx-auto font-mono text-xs">
          {items.map((val, idx) => {
            const bad = val === "NaN" || val === "∞";
            return (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "w-full rounded-lg border py-2 text-center font-bold transition-all duration-500",
                    bad && step >= 1
                      ? "border-rose-500 bg-rose-500/15 text-rose-500"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  {step >= 3 && bad && spec.name === "nan_to_num" ? "0.0" : val}
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {step >= 1 ? (bad ? "non-finite" : "finite ✓") : "raw"}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    case "random": {
      const bins = [12, 26, 48, 64, 46, 24, 10];
      return (
        <div className="space-y-2 max-w-md mx-auto">
          <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
            <span>Seed = 42 (PCG64)</span>
            <span className="text-accent">Sample n = {(step + 1) * 250}</span>
          </div>
          <div className="flex items-end justify-center gap-2 h-24">
            {bins.map((h, i) => (
              <div
                key={i}
                className="w-8 rounded-t bg-accent/80 transition-all duration-700"
                style={{ height: `${Math.round(h * (0.4 + step * 0.2))}px` }}
              />
            ))}
          </div>
        </div>
      );
    }

    case "io":
      return (
        <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-xs">
          <div
            className={cn(
              "rounded-xl border px-4 py-3 transition-all duration-500",
              step <= 1 ? "border-accent bg-accent/15 text-accent" : "border-border bg-card"
            )}
          >
            RAM ndarray (int64)
          </div>
          <span className="text-lg font-bold text-accent animate-pulse">
            {step >= 2 ? "⟵" : "⟶"}
          </span>
          <div
            className={cn(
              "rounded-xl border px-4 py-3 transition-all duration-500",
              step >= 2 ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "border-border bg-card"
            )}
          >
            Binary .npy / .npz Disk
          </div>
        </div>
      );

    case "creation":
      return (
        <div className="space-y-3 max-w-md mx-auto font-mono text-xs">
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>Allocating: {spec.inputLabel}</span>
            <span className="text-accent font-semibold">{spec.outputLabel}</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {spec.outputValues.map((v, i) => (
              <div
                key={i}
                className={cn(
                  "rounded-lg border py-2.5 text-center font-bold transition-all duration-500",
                  i <= step + 2
                    ? "border-accent bg-accent/15 text-accent scale-100"
                    : "border-dashed border-border bg-muted/30 text-muted-foreground opacity-60"
                )}
              >
                {v}
              </div>
            ))}
          </div>
        </div>
      );

    case "ufunc_wave":
    default: {
      const isWave = ["sin", "cos", "tan", "polyval", "polyfit", "roots", "fft.rfft", "fft.rfftfreq"].includes(spec.name);
      const pts = 18;
      const phase = step * 0.8;
      const d = Array.from({ length: pts }, (_, i) => {
        const x = 16 + i * 20;
        const y = 48 - Math.sin(i * 0.55 + phase) * 28;
        return `${i === 0 ? "M" : "L"} ${x} ${y.toFixed(1)}`;
      }).join(" ");
      return (
        <div className="space-y-3">
          {isWave ? (
            <svg viewBox="0 0 380 96" className="w-full max-w-md mx-auto h-24">
              <line x1="12" y1="48" x2="368" y2="48" className="stroke-border" strokeDasharray="4 4" />
              <path d={d} fill="none" className="stroke-accent transition-all duration-500" strokeWidth="3" strokeLinecap="round" />
              {Array.from({ length: pts }, (_, i) => {
                const x = 16 + i * 20;
                const y = 48 - Math.sin(i * 0.55 + phase) * 28;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="3.5"
                    className="fill-primary transition-all duration-500"
                  />
                );
              })}
            </svg>
          ) : (
            <div className="grid grid-cols-4 gap-2 max-w-md mx-auto font-mono text-xs">
              {spec.inputValues.slice(0, 4).map((inp, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-full rounded border border-border bg-card py-1.5 text-center">{inp}</div>
                  <span className="text-[10px] text-accent font-bold">↓ {spec.name}</span>
                  <div
                    className={cn(
                      "w-full rounded border py-1.5 text-center font-bold transition-all duration-500",
                      step >= 2 || step === i % 4
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border/60 bg-muted/40 text-muted-foreground"
                    )}
                  >
                    {spec.outputValues[i] ?? "·"}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-1.5 font-mono text-[11px]">
            {spec.outputValues.slice(0, 6).map((v, i) => (
              <span
                key={i}
                className={cn(
                  "rounded border px-2 py-0.5 transition-colors",
                  step === i % 4 ? "border-accent bg-accent/15 text-accent font-bold" : "border-border bg-card"
                )}
              >
                {v}
              </span>
            ))}
          </div>
        </div>
      );
    }
  }
}
