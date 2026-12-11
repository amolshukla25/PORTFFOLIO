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
  plainStory: string;
  visualNote: string;
}

const FUNCTION_VISUAL_MAP: Record<
  string,
  Partial<Omit<FunctionVisualSpec, "name" | "purpose" | "example">> & {
    kind: VisualKind;
  }
> = {
  array: {
    kind: "memory",
    inputLabel: "Normal Python list [2, 5, 1, 2]",
    outputLabel: "NumPy array (4 items in one row)",
    inputValues: ["2", "5", "1", "2"],
    outputValues: ["2", "5", "1", "2"],
    shapeFlow: "List → 4-item NumPy array",
    plainStory: "Think of moving 4 loose apples from 4 separate bags into one neat 4-slot egg carton.",
    visualNote: "All 4 numbers sit side by side in memory so your computer can process them together fast.",
  },
  asarray: {
    kind: "memory",
    inputLabel: "Existing list or NumPy array",
    outputLabel: "NumPy array (no extra copy if already NumPy)",
    inputValues: ["2", "5", "1", "2"],
    outputValues: ["2", "5", "1", "2"],
    shapeFlow: "Input → Ready NumPy array",
    plainStory: "If the data is already in a NumPy carton, leave it as-is instead of buying a duplicate carton.",
    visualNote: "Saves memory by reusing the existing NumPy array whenever possible.",
  },
  arange: {
    kind: "creation",
    inputLabel: "Start at 0, stop before 12, jump by 2",
    outputLabel: "[0, 2, 4, 6, 8, 10]",
    inputValues: ["0", "2", "4", "6", "8", "10"],
    outputValues: ["0", "2", "4", "6", "8", "10"],
    shapeFlow: "Step count → 6 numbers",
    plainStory: "Like counting even house numbers on a street: 0, 2, 4, 6, 8, 10 (stops before 12).",
    visualNote: "You choose the step size (`2`), and NumPy builds the number sequence automatically.",
  },
  linspace: {
    kind: "creation",
    inputLabel: "From -5 to 5, split into 5 equal points",
    outputLabel: "[-5.0, -2.5, 0.0, 2.5, 5.0]",
    inputValues: ["-5.0", "-2.5", "0.0", "2.5", "5.0"],
    outputValues: ["-5.0", "-2.5", "0.0", "2.5", "5.0"],
    shapeFlow: "Exact 5 evenly spaced points",
    plainStory: "Like marking 5 evenly spaced ruler ticks from -5 cm to +5 cm (both ends included).",
    visualNote: "You choose how many total points you want (`5`), and NumPy calculates the exact spacing.",
  },
  logspace: {
    kind: "creation",
    inputLabel: "Powers from 10⁰ to 10³ (4 points)",
    outputLabel: "[1, 10, 100, 1000]",
    inputValues: ["10⁰", "10¹", "10²", "10³"],
    outputValues: ["1", "10", "100", "1000"],
    shapeFlow: "Multiplies by 10 each step",
    plainStory: "Great when values grow by 10x each step (like ₹1, ₹10, ₹100, ₹1000).",
    visualNote: "Spaces numbers evenly on a log (×10) scale.",
  },
  geomspace: {
    kind: "creation",
    inputLabel: "From 1 to 100 in 5 multiplicative steps",
    outputLabel: "[1, 3.16, 10, 31.6, 100]",
    inputValues: ["×3.16", "×3.16", "×3.16", "×3.16"],
    outputValues: ["1", "3.16", "10", "31.6", "100"],
    shapeFlow: "Start & end → 5 geometric steps",
    plainStory: "Each step multiplies by the same growth rate to reach 100 smoothly.",
    visualNote: "Maintains a constant multiplier between consecutive points.",
  },
  zeros: {
    kind: "creation",
    inputLabel: "Blank grid of 2 rows × 3 columns",
    outputLabel: "All filled with 0.0",
    inputValues: ["0.0", "0.0", "0.0", "0.0", "0.0", "0.0"],
    outputValues: ["0.0", "0.0", "0.0", "0.0", "0.0", "0.0"],
    shapeFlow: "Empty grid → (2 rows, 3 cols) of 0s",
    plainStory: "Like a fresh empty scoreboard where every player starts at 0.",
    visualNote: "Creates a placeholder array of zeros ready to fill later.",
  },
  ones: {
    kind: "creation",
    inputLabel: "Grid of 2 rows × 3 columns",
    outputLabel: "All filled with 1",
    inputValues: ["1", "1", "1", "1", "1", "1"],
    outputValues: ["1", "1", "1", "1", "1", "1"],
    shapeFlow: "(2 rows, 3 cols) of 1s",
    plainStory: "Like setting every item's starting quantity or weight to 1.",
    visualNote: "Quickly builds an array filled completely with 1s.",
  },
  full: {
    kind: "creation",
    inputLabel: "Grid of 2 rows × 3 columns filled with -1",
    outputLabel: "All filled with -1",
    inputValues: ["-1", "-1", "-1", "-1", "-1", "-1"],
    outputValues: ["-1", "-1", "-1", "-1", "-1", "-1"],
    shapeFlow: "(2 rows, 3 cols) of any number",
    plainStory: "Like printing 'Not Marked Yet (-1)' in every empty cell of an attendance sheet.",
    visualNote: "Fills a new array of any shape with your chosen starting value.",
  },
  eye: { kind: "linalg", shapeFlow: "3×3 Identity Grid (1s on diagonal)", plainStory: "Like a multiplier table where every number stays unchanged when multiplied by it.", visualNote: "Places 1 on the diagonal and 0 everywhere else." },
  identity: { kind: "linalg", shapeFlow: "Square 3×3 Identity Grid", plainStory: "Square version of `np.eye` used in linear equations.", visualNote: "Leaves any matching matrix unchanged when multiplied." },
  diag: { kind: "linalg", shapeFlow: "3 numbers → 3×3 diagonal table", plainStory: "Places `[1, 2, 3]` down the main diagonal, or reads the diagonal out of a table.", visualNote: "Extracts or builds a diagonal matrix." },
  // Reshape & axes
  reshape: { kind: "reshape", shapeFlow: "1 row of 6 → 2 rows × 3 columns", plainStory: "Think of folding a 6-seat bench into 2 rows of 3 seats—the same 6 people stay in order!", visualNote: "Changes the grid shape without copying or changing the numbers." },
  ravel: { kind: "reshape", shapeFlow: "2×3 table → 1 flat row (linked)", plainStory: "Unfolds a 2D table back into one flat line without making a separate copy.", visualNote: "Flattens an array into 1D; edits may affect the original table." },
  flatten: { kind: "reshape", shapeFlow: "2×3 table → 1 flat row (safe copy)", plainStory: "Unfolds a 2D table into one flat line AND makes a safe backup copy.", visualNote: "Flattens to 1D safely—changing the copy never alters the original." },
  transpose: { kind: "reshape", shapeFlow: "Rows ↔ Columns flip", plainStory: "Turns a table sideways: rows become columns and columns become rows.", visualNote: "Item at `(row, col)` moves to `(col, row)`." },
  swapaxes: { kind: "reshape", shapeFlow: "Swap any two directions", plainStory: "Swaps two chosen dimensions (for example, flipping depth and width).", visualNote: "Reorders axes without copying data." },
  moveaxis: { kind: "reshape", shapeFlow: "Move one axis to a new spot", plainStory: "Moves image color channels from front `(3, H, W)` to back `(H, W, 3)`.", visualNote: "Repositions a chosen axis cleanly." },
  expand_dims: { kind: "reshape", shapeFlow: "1D list (6,) → 2D column (6, 1)", plainStory: "Puts a flat list inside a 1-column table frame so machine learning models accept it.", visualNote: "Adds a dimension of size 1 at the position you choose." },
  squeeze: { kind: "reshape", shapeFlow: "(1, 2, 3) → (2, 3)", plainStory: "Removes extra empty wrapper layers of size 1 while keeping every number.", visualNote: "Drops size-1 axes so shapes stay clean." },
  // Join & Split
  concatenate: { kind: "join_split", shapeFlow: "Join two lists end-to-end", plainStory: "Like taping two train cars together into one longer train.", visualNote: "Joins arrays along an existing direction." },
  stack: { kind: "join_split", shapeFlow: "Place arrays as stacked rows", plainStory: "Like placing Monday's scores and Tuesday's scores on two separate rows of a new table.", visualNote: "Creates a brand-new dimension to stack matching arrays." },
  vstack: { kind: "join_split", shapeFlow: "Stack top-to-bottom (rows)", plainStory: "Stacks one table directly underneath another table.", visualNote: "Vertical row stacking (along axis 0)." },
  hstack: { kind: "join_split", shapeFlow: "Place side-by-side (columns)", plainStory: "Places two columns right next to each other horizontally.", visualNote: "Horizontal column stacking (along axis 1)." },
  column_stack: { kind: "join_split", shapeFlow: "Combine 1D lists into table columns", plainStory: "Puts `Units` in Column 1 and `Price` in Column 2 to make one clean table.", visualNote: "Turns separate 1D feature arrays into columns of a 2D table." },
  split: { kind: "join_split", shapeFlow: "Cut into equal pieces", plainStory: "Cuts a 12-item year into 3 equal 4-month quarters.", visualNote: "Divides an array into equal-sized parts." },
  array_split: { kind: "join_split", shapeFlow: "Cut into nearly equal pieces", plainStory: "Fairly splits 7 students into 3 groups (sizes 3, 2, 2) without crashing.", visualNote: "Works even when the array length does not divide evenly." },
  tile: { kind: "join_split", shapeFlow: "[2, 5] → [2, 5, 2, 5]", plainStory: "Like laying floor tiles: repeats the whole pattern side by side.", visualNote: "Repeats the entire array N times." },
  repeat: { kind: "join_split", shapeFlow: "[2, 5] → [2, 2, 5, 5]", plainStory: "Duplicates each individual number N times in place.", visualNote: "Repeats every element before moving to the next." },
  // Mask & Branch
  where: { kind: "mask_branch", shapeFlow: "If rule is True → keep, else → 0", plainStory: "Like checking every bill: 'If units ≥ 5, keep it; otherwise write 0.'", visualNote: "Applies a fast yes/no condition to every element at once." },
  select: { kind: "mask_branch", shapeFlow: "Multiple if / elif / else rules", plainStory: "Grades scores into Low (< 3), Medium (< 7), or High without writing loops.", visualNote: "Handles 3 or more conditions cleanly in order." },
  clip: { kind: "mask_branch", shapeFlow: "Limit values between min & max", plainStory: "Like setting a speed limiter: anything below 2 becomes 2; anything above 10 becomes 10.", visualNote: "Keeps extreme outliers inside safe boundaries." },
  take: { kind: "mask_branch", shapeFlow: "Pick items at positions [0, 3, 5]", plainStory: "Grabs only the 1st, 4th, and 6th items from a shelf.", visualNote: "Selects elements by integer index positions." },
  argwhere: { kind: "mask_branch", shapeFlow: "Find positions where rule is True", plainStory: "Tells you the exact seat numbers where condition is True.", visualNote: "Returns the coordinates of matching items." },
  isin: { kind: "mask_branch", shapeFlow: "Check if values belong to a set", plainStory: "Checks each item against a VIP list `[2, 5, 10]` -> Yes/No.", visualNote: "Returns True for elements found inside your target list." },
  // Sort & Search & Set
  sort: { kind: "sort_search", shapeFlow: "[5, 2, 9, 1] → [1, 2, 5, 9]", plainStory: "Lines up bars from shortest to tallest.", visualNote: "Returns a sorted copy without changing your original array." },
  argsort: { kind: "sort_search", shapeFlow: "Returns sorted index order [3, 1, 0, 2]", plainStory: "Instead of moving the bars, tells you which seat number comes 1st, 2nd, 3rd!", visualNote: "Lets you sort linked arrays (like product names) in the exact same order." },
  argmax: { kind: "sort_search", shapeFlow: "Position of highest value → index 2", plainStory: "Finds which bar is tallest (the index of `9` is `2`).", visualNote: "Used in AI to pick the winning predicted category." },
  argmin: { kind: "sort_search", shapeFlow: "Position of lowest value → index 3", plainStory: "Finds which bar is shortest (the index of `1` is `3`).", visualNote: "Returns the position of the smallest value." },
  unique: { kind: "sort_search", shapeFlow: "Remove duplicates & sort", plainStory: "Finds every distinct category once, sorted neatly.", visualNote: "Great for listing unique products or cities." },
  bincount: { kind: "sort_search", shapeFlow: "Count 0s, 1s, 2s, 3s…", plainStory: "Tallies how many times each whole number appeared.", visualNote: "Super-fast frequency counter for non-negative integers." },
  intersect1d: { kind: "sort_search", shapeFlow: "Items in BOTH lists", plainStory: "Finds customers who bought in both North AND West regions.", visualNote: "Returns sorted common elements." },
  union1d: { kind: "sort_search", shapeFlow: "All unique items combined", plainStory: "Combines two guest lists into one sorted list with no duplicates.", visualNote: "Returns sorted union of both arrays." },
  setdiff1d: { kind: "sort_search", shapeFlow: "In list A, NOT in list B", plainStory: "Finds students registered in Class A who missed Class B.", visualNote: "Returns elements unique to the first array." },
  // Stats & Cumulative
  sum: { kind: "stats", shapeFlow: "Add all numbers together", plainStory: "Adds all bar heights into one total.", visualNote: "Can sum the whole array, down columns (`axis=0`), or across rows (`axis=1`)." },
  prod: { kind: "stats", shapeFlow: "Multiply all numbers together", plainStory: "Multiplies growth factors `[1.1, 1.05, 1.2]` together.", visualNote: "Multiplies elements along an axis." },
  min: { kind: "stats", shapeFlow: "Find smallest number", plainStory: "Finds the lowest temperature or minimum price.", visualNote: "Fast minimum scan." },
  max: { kind: "stats", shapeFlow: "Find largest number", plainStory: "Finds the top score or highest order total.", visualNote: "Fast maximum scan." },
  mean: { kind: "stats", shapeFlow: "Simple average (sum ÷ count)", plainStory: "Adds all bars and divides evenly across the group.", visualNote: "Watch out: one giant outlier pulls the mean upward!" },
  median: { kind: "stats", shapeFlow: "Middle number when sorted", plainStory: "If scores are `[1, 2, 100]`, the middle score `2` stays realistic!", visualNote: "Stays stable even when extreme outliers exist." },
  average: { kind: "stats", shapeFlow: "Weighted average", plainStory: "Gives larger orders (more units) more say in the average price.", visualNote: "Accepts `weights=` unlike `np.mean`." },
  var: { kind: "stats", shapeFlow: "Average squared spread", plainStory: "Measures how spread out numbers are around the average.", visualNote: "Use `ddof=1` for sample data." },
  std: { kind: "stats", shapeFlow: "Typical distance from average", plainStory: "Square root of variance—easier to read because it uses original units (e.g. INR).", visualNote: "Pass `ddof=1` to match pandas sample standard deviation." },
  ptp: { kind: "stats", shapeFlow: "Highest minus Lowest", plainStory: "Peak-to-peak range: `max - min`.", visualNote: "Quick measure of total spread." },
  percentile: { kind: "stats", shapeFlow: "Value below P% of data", plainStory: "75th percentile means 75% of orders are at or below this number.", visualNote: "Useful for spotting top 10% or 25% thresholds." },
  quantile: { kind: "stats", shapeFlow: "Quartiles [0.25, 0.50, 0.75]", plainStory: "Same as percentile, written as decimals from `0.0` to `1.0`.", visualNote: "Splits sorted data into equal-sized quarters." },
  corrcoef: { kind: "stats", shapeFlow: "Strength of link (-1 to +1)", plainStory: "Checks if two columns move up together (+1) or opposite (-1).", visualNote: "Remember: correlation does NOT prove cause and effect." },
  cov: { kind: "stats", shapeFlow: "Joint spread matrix", plainStory: "Unscaled version of correlation showing how two columns vary together.", visualNote: "Used inside PCA and portfolio risk math." },
  histogram: { kind: "stats", shapeFlow: "Group values into buckets", plainStory: "Counts how many scores fall in 0–20, 20–40, 40–60, etc.", visualNote: "Returns bucket counts and bucket edges." },
  diff: { kind: "stats", shapeFlow: "Day-to-day change", plainStory: "Subtracts yesterday from today (`day[i+1] - day[i]`).", visualNote: "Output has 1 fewer item than input." },
  gradient: { kind: "stats", shapeFlow: "Smooth slope at each point", plainStory: "Measures how steep the curve is at every step while keeping the same length.", visualNote: "Used to compute rates of change." },
  cumsum: { kind: "stats", shapeFlow: "Running total [2, 5, 10]", plainStory: "Like a bank balance updating after each deposit.", visualNote: "Output keeps the exact same length." },
  cumprod: { kind: "stats", shapeFlow: "Running product [2, 6, 24]", plainStory: "Tracks compound growth step by step.", visualNote: "Multiplies running total at each position." },
  convolve: { kind: "stats", shapeFlow: "Sliding window smoother", plainStory: "Averages nearby days to smooth out noisy daily spikes.", visualNote: "Core operation behind moving averages and signal filters." },
  // Linear Algebra
  dot: { kind: "linalg", shapeFlow: "Multiply pairs & sum → 1 total", plainStory: "Multiplies `(units × price)` for every item and adds them into one grand bill.", visualNote: "Turns two aligned lists into one total number." },
  matmul: { kind: "linalg", shapeFlow: "Row × Column grid multiply (@)", plainStory: "Each output cell multiplies one row of Table A with one column of Table B.", visualNote: "Core engine of neural network layers and ML." },
  inner: { kind: "linalg", shapeFlow: "Inner product along last axis", plainStory: "Pairs matching entries and adds them up.", visualNote: "Matches `dot` for 1D vectors." },
  outer: { kind: "linalg", shapeFlow: "All pairs table (3,) × (3,) → 3×3", plainStory: "Builds a complete multiplication table combining every item of A with every item of B.", visualNote: "Creates a 2D grid of all pairwise products." },
  tensordot: { kind: "linalg", shapeFlow: "Multiply & sum chosen axes", plainStory: "Generalized dot product for 3D+ grids.", visualNote: "Contracts matching axes between tensors." },
  vdot: { kind: "linalg", shapeFlow: "Flatten & dot product", plainStory: "Flattens both grids into 1D lists and sums paired products.", visualNote: "Always returns a single scalar number." },
  "linalg.norm": { kind: "linalg", shapeFlow: "Arrow length √(x² + y²)", plainStory: "Measures the straight-line distance from `(0, 0)` to point `(x, y)`.", visualNote: "Used for distances and error magnitude." },
  "linalg.solve": { kind: "linalg", shapeFlow: "Solve equations Ax = b", plainStory: "Finds unknown values `[x, y]` that satisfy two equations like `2x + y = 5` and `x + 3y = 7`.", visualNote: "Faster and more accurate than inverting matrix A." },
  "linalg.inv": { kind: "linalg", shapeFlow: "Matrix inverse A⁻¹", plainStory: "Finds the 'undo' matrix so `A @ A⁻¹ = Identity`.", visualNote: "Prefer `linalg.solve` when solving equations." },
  "linalg.det": { kind: "linalg", shapeFlow: "Area/Volume scale factor", plainStory: "If `det == 0`, the matrix squashes space flat and has no inverse.", visualNote: "Checks if a matrix is invertible." },
  "linalg.eig": { kind: "linalg", shapeFlow: "Principal stretch directions", plainStory: "Finds special directions that only stretch (never rotate) when multiplied by A.", visualNote: "Returns eigenvalues and eigenvectors." },
  "linalg.eigh": { kind: "linalg", shapeFlow: "Fast eigens for symmetric grids", plainStory: "Faster, cleaner version of `eig` for symmetric matrices like correlation grids.", visualNote: "Guaranteed real eigenvalues." },
  "linalg.svd": { kind: "linalg", shapeFlow: "Split matrix into 3 simple pieces", plainStory: "Breaks a complex table into rotation + stretch + rotation (used in PCA & recommendations).", visualNote: "Works on any rectangular matrix." },
  "linalg.pinv": { kind: "linalg", shapeFlow: "Best-fit inverse for any shape", plainStory: "Like an inverse that still works even when a table isn't square.", visualNote: "Computes Moore-Penrose pseudoinverse." },
  "linalg.matrix_rank": { kind: "linalg", shapeFlow: "Count truly unique columns", plainStory: "Tells you how many columns carry genuinely new information (not duplicates).", visualNote: "Detects redundant columns." },
  "linalg.cond": { kind: "linalg", shapeFlow: "Numerical stability score", plainStory: "Low score = safe equations; huge score = tiny rounding errors could blow up.", visualNote: "Measures sensitivity of linear systems." },
  "linalg.qr": { kind: "linalg", shapeFlow: "Orthogonal Q × Triangular R", plainStory: "Splits a matrix into clean perpendicular columns `Q` and upper triangle `R`.", visualNote: "Used in stable least-squares regression." },
  // NaN / Inf Guards
  isfinite: { kind: "nan_guard", shapeFlow: "True ONLY for normal numbers", plainStory: "Inspector checking each slot: normal number gets ✓, `NaN` or `Infinity` gets flagged!", visualNote: "Catches both missing `NaN` and overflow `inf` in one check." },
  isnan: { kind: "nan_guard", shapeFlow: "True where value is missing (NaN)", plainStory: "Finds blank/broken `NaN` cells safely (since `NaN == NaN` is always False!).", visualNote: "Essential before calculating averages or training models." },
  isinf: { kind: "nan_guard", shapeFlow: "True where value is ±Infinity", plainStory: "Spots accidental divide-by-zero results (`inf`).", visualNote: "Catches positive and negative infinity." },
  nan_to_num: { kind: "nan_guard", shapeFlow: "Replace NaN/Inf with safe numbers", plainStory: "Swaps broken `NaN` and `∞` slots with safe clean numbers (like `0.0`).", visualNote: "Prevents models from crashing on missing values." },
  nanmean: { kind: "nan_guard", shapeFlow: "Average skipping missing NaNs", plainStory: "Calculates the average of `[10, NaN, 30]` by ignoring the blank slot (`20.0`).", visualNote: "Regular `mean()` would return `NaN` here." },
  nansum: { kind: "nan_guard", shapeFlow: "Total skipping missing NaNs", plainStory: "Adds `[10, NaN, 30]` safely to get `40.0`.", visualNote: "Ignores `NaN` cells while summing." },
  nanmedian: { kind: "nan_guard", shapeFlow: "Middle value skipping NaNs", plainStory: "Finds the median while ignoring missing entries.", visualNote: "Robust to both outliers and `NaN`." },
  // Random
  "random.default_rng": { kind: "random", shapeFlow: "Create personal random generator", plainStory: "Like having your own personal dice roller with a secret seed (`42`) so results repeat identically.", visualNote: "Keeps your experiments reproducible." },
  "rng.integers": { kind: "random", shapeFlow: "Pick random whole numbers", plainStory: "Like rolling a fair 6-sided die (`1` to `6`) 12 times.", visualNote: "Upper limit is excluded, so pass `(1, 7)` for 1–6." },
  "rng.random": { kind: "random", shapeFlow: "Random decimals between 0 and 1", plainStory: "Generates random percentages from `0.00` up to `0.999...`.", visualNote: "Useful for probabilities and coin-flip thresholds." },
  "rng.normal": { kind: "random", shapeFlow: "Bell-curve random samples", plainStory: "Draws realistic numbers clustered near an average (like heights or test scores).", visualNote: "`loc` sets the center; `scale` sets the spread." },
  "rng.choice": { kind: "random", shapeFlow: "Pick random items from an array", plainStory: "Draws raffle winners from a list (with or without putting tickets back).", visualNote: "Set `replace=False` so no item is picked twice." },
  "rng.permutation": { kind: "random", shapeFlow: "Shuffled copy of an array", plainStory: "Shuffles a deck of cards into a brand-new deck while keeping the original order safe.", visualNote: "Returns a new shuffled array." },
  "rng.shuffle": { kind: "random", shapeFlow: "Shuffle array rows in place", plainStory: "Shuffles the existing deck directly without making a second deck.", visualNote: "Modifies the original array in place." },
  // I/O
  save: { kind: "io", shapeFlow: "Save 1 array to .npy file", plainStory: "Freezes your NumPy array straight onto disk so it reloads in milliseconds next time.", visualNote: "Preserves exact shape and number type." },
  savez: { kind: "io", shapeFlow: "Bundle multiple arrays into .npz", plainStory: "Zips `units` and `prices` together into one neat `.npz` archive.", visualNote: "Load later with `with np.load('sales.npz') as z:`." },
  load: { kind: "io", shapeFlow: "Reload .npy or .npz file", plainStory: "Wakes up your saved binary array straight back into memory.", visualNote: "Much faster than re-parsing text CSV files." },
  loadtxt: { kind: "io", shapeFlow: "Read clean numeric CSV/text", plainStory: "Reads a pure-numbers text file into a NumPy grid.", visualNote: "Use `skiprows=1` to skip the header row." },
  genfromtxt: { kind: "io", shapeFlow: "Read messy text with blanks", plainStory: "Like `loadtxt`, but gracefully turns empty cells into `NaN` instead of crashing.", visualNote: "Safer when text files have missing values." },
  savetxt: { kind: "io", shapeFlow: "Export array as readable CSV", plainStory: "Writes your NumPy grid into plain text so Excel or humans can open it.", visualNote: "Use `delimiter=','` for CSV output." },
  memmap: { kind: "io", shapeFlow: "Read giant file in small slices", plainStory: "Like reading one chapter of a 40 GB encyclopedia at a time instead of loading the whole book onto your desk.", visualNote: "Lets 16 GB laptops work on 40+ GB datasets." },
  // Math Ufuncs
  add: { kind: "ufunc_wave", inputValues: ["2", "5", "1", "7"], outputValues: ["12", "15", "11", "17"], shapeFlow: "Add 10 to every number", plainStory: "Adds a ₹10 delivery fee to every single item in your cart at once.", visualNote: "Same as `units + 10`." },
  subtract: { kind: "ufunc_wave", inputValues: ["100", "200", "150", "90"], outputValues: ["0", "100", "50", "-10"], shapeFlow: "Subtract 100 from every item", plainStory: "Applies a flat ₹100 coupon off every price.", visualNote: "Same as `prices - 100`." },
  multiply: { kind: "ufunc_wave", inputValues: ["2", "5", "1", "4"], outputValues: ["200", "250", "200", "600"], shapeFlow: "units × price per row", plainStory: "Multiplies item count by price for every order simultaneously.", visualNote: "Same as `units * prices`." },
  divide: { kind: "ufunc_wave", inputValues: ["200", "250", "200", "600"], outputValues: ["100.0", "50.0", "200.0", "150.0"], shapeFlow: "revenue ÷ units", plainStory: "Splits each bill evenly across units.", visualNote: "Always returns decimals (`float64`)." },
  power: { kind: "ufunc_wave", inputValues: ["1", "2", "3", "4"], outputValues: ["1", "4", "9", "16"], shapeFlow: "Square each number (x²)", plainStory: "Raises every number to the power 2 (like area of squares).", visualNote: "Same as `x ** 2`." },
  remainder: { kind: "ufunc_wave", inputValues: ["2", "5", "7", "10"], outputValues: ["2", "2", "1", "1"], shapeFlow: "Leftover after ÷ 3", plainStory: "Finds the remainder after grouping items into packs of 3.", visualNote: "Same as `x % 3`." },
  absolute: { kind: "ufunc_wave", inputValues: ["-3", "-1", "0", "2"], outputValues: ["3", "1", "0", "2"], shapeFlow: "Turn negatives positive", plainStory: "Measures pure distance from zero, ignoring minus signs.", visualNote: "Great for measuring prediction error size." },
  sqrt: { kind: "ufunc_wave", inputValues: ["1", "4", "9", "16"], outputValues: ["1.0", "2.0", "3.0", "4.0"], shapeFlow: "Square root of each item", plainStory: "Finds the side length of squares with areas 1, 4, 9, 16.", visualNote: "Fast elementwise square root." },
  exp: { kind: "ufunc_wave", inputValues: ["0", "0.5", "1.0", "2.0"], outputValues: ["1.0", "1.65", "2.72", "7.39"], shapeFlow: "eˣ exponential growth", plainStory: "Computes continuous growth (used inside AI softmax probabilities).", visualNote: "Turns raw scores into positive weights." },
  log: { kind: "ufunc_wave", inputValues: ["1", "2.72", "7.39", "20.1"], outputValues: ["0.0", "1.0", "2.0", "3.0"], shapeFlow: "Natural log ln(x)", plainStory: "Compresses giant values (like ₹10 vs ₹10,00,000) onto a gentler scale.", visualNote: "Very common before fitting regression models on skewed prices." },
  log10: { kind: "ufunc_wave", inputValues: ["1", "10", "100", "1000"], outputValues: ["0.0", "1.0", "2.0", "3.0"], shapeFlow: "Count powers of 10", plainStory: "Counts zeros: `10 → 1`, `100 → 2`, `1000 → 3`.", visualNote: "Base-10 logarithm across every element." },
  sin: { kind: "ufunc_wave", inputValues: ["0", "π/2", "π", "3π/2"], outputValues: ["0.0", "1.0", "0.0", "-1.0"], shapeFlow: "Smooth wave [-1 to +1]", plainStory: "Draws a smooth repeating wave (great for cyclical hours/months).", visualNote: "Takes angles in radians." },
  cos: { kind: "ufunc_wave", inputValues: ["0", "π/2", "π", "2π"], outputValues: ["1.0", "0.0", "-1.0", "1.0"], shapeFlow: "Shifted wave [-1 to +1]", plainStory: "Partners with `sin` to represent circular clocks and seasons.", visualNote: "Takes angles in radians." },
  tan: { kind: "ufunc_wave", inputValues: ["0", "π/6", "π/4"], outputValues: ["0.0", "0.58", "1.0"], shapeFlow: "Slope ratio sin(x)/cos(x)", plainStory: "Measures the steepness angle slope.", visualNote: "Avoid odd multiples of `π/2` where `cos(x) == 0`." },
  round: { kind: "ufunc_wave", inputValues: ["0.6667", "1.3333", "2.6667"], outputValues: ["0.67", "1.33", "2.67"], shapeFlow: "Round to 2 decimals", plainStory: "Cleans messy decimals like `0.666666` into neat currency `0.67`.", visualNote: "Pass `decimals=2`." },
  floor: { kind: "ufunc_wave", inputValues: ["0.5", "1.5", "2.9"], outputValues: ["0.0", "1.0", "2.0"], shapeFlow: "Round DOWN to whole number", plainStory: "Always drops decimals down (`2.9 → 2.0`).", visualNote: "Counts full completed units." },
  ceil: { kind: "ufunc_wave", inputValues: ["0.1", "1.5", "2.1"], outputValues: ["1.0", "2.0", "3.0"], shapeFlow: "Round UP to whole number", plainStory: "Always rounds up (`2.1 → 3.0`, e.g. boxes needed to pack 2.1 loads).", visualNote: "Opposite of `floor`." },
  polyval: { kind: "ufunc_wave", inputValues: ["0", "1", "2", "3"], outputValues: ["2", "0", "0", "2"], shapeFlow: "Plug x into formula", plainStory: "Evaluates a curve formula like `x² - 3x + 2` for every number in `x`.", visualNote: "Coefficients go from highest power to constant." },
  polyfit: { kind: "ufunc_wave", inputValues: ["x[0..4]", "y[0..4]"], outputValues: ["1.0", "-3.0", "2.0"], shapeFlow: "Fit best curve to dots", plainStory: "Finds the straight line (`deg=1`) or smooth curve (`deg=2`) that best passes near your data points.", visualNote: "Returns the fitted formula coefficients." },
  roots: { kind: "ufunc_wave", inputValues: ["[1, -3, 2]"], outputValues: ["2.0", "1.0"], shapeFlow: "Where curve hits 0", plainStory: "Finds the x-values where the curve crosses the zero line (`y = 0`).", visualNote: "Solves `x² - 3x + 2 = 0` → `x = 1, 2`." },
  "fft.rfft": { kind: "ufunc_wave", inputValues: ["time wave"], outputValues: ["0 Hz", "1 Hz", "2 Hz", "peak 3 Hz"], shapeFlow: "Wave → Hidden Frequencies", plainStory: "Like a music equalizer splitting one combined wave into bass, mid, and treble frequencies.", visualNote: "Reveals hidden repeating cycles inside time data." },
  "fft.rfftfreq": { kind: "ufunc_wave", inputValues: ["n=16 samples"], outputValues: ["0 Hz", "1 Hz", "2 Hz", "3 Hz"], shapeFlow: "Bin number → Frequency (Hz)", plainStory: "Labels the horizontal axis of your equalizer chart in real cycles/second.", visualNote: "Always pair with `np.fft.rfft`." },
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
      purpose: "Stretch a smaller shape automatically so it matches a bigger table without wasting memory.",
      example: "x = np.array([[1], [2], [3]])\ny = np.array([10, 20, 30, 40])\nresult = x + y  # 3 rows × 4 columns",
      kind: "broadcast",
      inputLabel: "3-row column + 4-item row",
      outputLabel: "Combined 3×4 grid",
      inputValues: ["1", "2", "3"],
      outputValues: ["10", "20", "30", "40"],
      shapeFlow: "(3, 1) + (4,) → (3, 4)",
      plainStory: "Imagine adding 4 bonus fees `[10, 20, 30, 40]` onto 3 base scores `[1]`, `[2]`, `[3]` without writing nested loops.",
      visualNote: "NumPy stretches size-1 dimensions virtually to match the larger grid.",
    };
  }

  const base = NUMPY_FUNCTION_PRACTICE.find((f) => f.name === fnName) || NUMPY_FUNCTION_PRACTICE[0];
  const mapped = FUNCTION_VISUAL_MAP[base.name];

  return {
    name: base.name,
    purpose: base.purpose,
    example: base.example,
    kind: mapped?.kind ?? "ufunc_wave",
    inputLabel: mapped?.inputLabel ?? "Input numbers",
    outputLabel: mapped?.outputLabel ?? `Output of np.${base.name}`,
    inputValues: mapped?.inputValues ?? ["1", "2", "3", "4", "5", "6"],
    outputValues: mapped?.outputValues ?? ["f(1)", "f(2)", "f(3)", "f(4)", "f(5)", "f(6)"],
    shapeFlow: mapped?.shapeFlow ?? "Runs across every item",
    plainStory: mapped?.plainStory ?? `Applies np.${base.name} cleanly to every number at once.`,
    visualNote:
      mapped?.visualNote ??
      `Runs np.${base.name} on the whole array in one fast step instead of a slow Python loop.`,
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
    }, 2000);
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
    "Step 1 of 4 · Look at the Starting Input",
    "Step 2 of 4 · Check Size & Rule",
    "Step 3 of 4 · NumPy Runs the Operation",
    "Step 4 of 4 · Final Result Ready",
  ][step];

  return (
    <section
      aria-label="Interactive Beginner-Friendly NumPy Visualizer"
      className="my-8 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs no-print"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 bg-gradient-to-r from-accent/10 via-primary/5 to-transparent px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-bold text-foreground">
              Interactive Visual Simulator · Watch How It Works
            </h2>
            <p className="text-sm text-muted-foreground">
              Pick any of the {NUMPY_FUNCTION_PRACTICE.length} NumPy functions below to see step-by-step animation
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            title="Previous step"
            aria-label="Previous animation step"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:border-accent/50"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % 4);
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            title="Restart animation"
            aria-label="Restart animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Search & Function Selector Bar */}
      <div className="flex flex-col gap-3 border-b border-border/50 bg-muted/25 px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any NumPy function (e.g. reshape, where, sort, mean)…"
            aria-label="Filter NumPy functions"
            className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-accent/60"
          />
        </div>
        <select
          value={selectedFn}
          onChange={(e) => {
            setSelectedFn(e.target.value);
            setStep(0);
          }}
          aria-label="Select NumPy function to visualize"
          className="h-10 rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground outline-none focus:border-accent/60 sm:w-72"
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
            <span className="rounded-lg bg-accent/15 px-3 py-1 font-mono text-sm font-semibold text-accent">
              {spec.name === "broadcasting" ? "Broadcasting" : `np.${spec.name}`}
            </span>
            <span className="rounded-lg border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground">
              {spec.shapeFlow}
            </span>
          </div>
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-primary">
            <span className="h-2.5 w-2.5 rounded-full bg-accent animate-pulse" />
            {stageLabel}
          </span>
        </div>

        {/* Plain-English Real-Life Analogy */}
        <div className="rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm leading-relaxed text-foreground">
          <span className="font-semibold text-accent">In Simple Words: </span>
          {spec.plainStory}
        </div>

        {/* Visual Canvas */}
        <div className="rounded-xl border border-border/70 bg-muted/20 p-5 sm:p-6">
          <VisualStage spec={spec} step={step} />
        </div>

        {/* Explanation + Syntax */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border/60 bg-background/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Why This Helps You
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground">
              {spec.purpose} {spec.visualNote}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-code-bg p-4 text-code-fg">
            <p className="text-xs font-semibold uppercase tracking-wider text-code-fg/60">
              Code You Write
            </p>
            <pre className="mt-1.5 overflow-x-auto font-mono text-sm leading-relaxed text-code-accent">
              <code>{spec.example}</code>
            </pre>
          </div>
        </div>

        {/* Step Indicator Buttons */}
        <div className="grid grid-cols-4 gap-2">
          {["1. Input", "2. Check", "3. Run", "4. Result"].map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(idx);
              }}
              className={cn(
                "rounded-lg border py-1.5 text-xs font-medium transition-all",
                step === idx
                  ? "border-accent bg-accent text-accent-foreground font-semibold"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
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
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-border bg-card p-4">
            <p className="text-sm font-semibold text-foreground">
              Normal Python List (4 separate boxes)
            </p>
            <p className="text-xs text-muted-foreground">
              Python has to open each separate box one by one to check its type:
            </p>
            <div className="grid grid-cols-4 gap-2">
              {spec.inputValues.map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      "w-full rounded-lg border py-1.5 text-center font-mono text-xs transition-all duration-500",
                      step === i % 4
                        ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold scale-105"
                        : "border-border bg-muted/40 text-muted-foreground"
                    )}
                  >
                    Tag {i}
                  </div>
                  <span className="text-xs text-muted-foreground">↓</span>
                  <div className="w-full rounded-lg border border-dashed border-border bg-background py-2 text-center font-mono text-sm font-bold">
                    {v}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border-2 border-accent/50 bg-accent/5 p-4">
            <p className="text-sm font-semibold text-accent">
              NumPy Array (One Neat Packed Row)
            </p>
            <p className="text-xs text-muted-foreground">
              Every number is the exact same type (`int64`) packed side-by-side:
            </p>
            <div className="flex items-center overflow-hidden rounded-xl border-2 border-accent/50 shadow-xs">
              {spec.outputValues.map((v, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex-1 border-r last:border-r-0 border-accent/30 py-4 text-center font-mono text-base font-bold transition-all duration-500",
                    step >= 2
                      ? "bg-accent text-accent-foreground"
                      : step === 1
                        ? "bg-accent/25 text-foreground"
                        : "bg-card text-foreground"
                  )}
                >
                  {v}
                </div>
              ))}
            </div>
            <p className="text-xs font-medium text-foreground">
              {step >= 2
                ? "✓ Processed all 4 numbers together in one fast sweep!"
                : "All slots sit shoulder-to-shoulder in memory."}
            </p>
          </div>
        </div>
      );

    case "reshape": {
      const cells = ["0", "1", "2", "3", "4", "5"];
      const is2D = step >= 2;
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-foreground">
              {step < 2 ? "Before: 1 Long Row of 6 items" : `After ${spec.name}: 2 Rows × 3 Columns`}
            </span>
            <span className="rounded-md bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
              Same 6 items, new table shape
            </span>
          </div>
          <div
            className={cn(
              "grid gap-2.5 transition-all duration-700",
              is2D ? "grid-cols-3 max-w-sm mx-auto" : "grid-cols-6 max-w-lg mx-auto"
            )}
          >
            {cells.map((c, idx) => (
              <div
                key={c}
                className={cn(
                  "flex h-12 items-center justify-center rounded-xl border-2 font-mono text-base font-bold transition-all duration-500",
                  is2D
                    ? idx < 3
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-foreground"
                )}
              >
                {c}
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {is2D ? "Top row (teal) = [0, 1, 2] · Bottom row (blue) = [3, 4, 5]" : "Flat 1D list: [0, 1, 2, 3, 4, 5]"}
          </p>
        </div>
      );
    }

    case "broadcast": {
      const rows = [1, 2, 3];
      const cols = [10, 20, 30, 40];
      return (
        <div className="space-y-4">
          <p className="text-center text-sm font-medium text-foreground">
            {step === 0 && "Start: 3 row numbers (1, 2, 3) and 4 column numbers (10, 20, 30, 40)"}
            {step === 1 && "Step 2: Each row number reaches across all 4 columns"}
            {step === 2 && "Step 3: Each column number reaches down all 3 rows"}
            {step === 3 && "Done! Every cell adds its Row + Column automatically"}
          </p>
          <div className="grid grid-cols-5 gap-2 max-w-lg mx-auto font-mono text-sm">
            <div className="flex items-center justify-center font-bold text-accent">+</div>
            {cols.map((c) => (
              <div
                key={c}
                className={cn(
                  "rounded-lg border-2 py-2 text-center font-bold transition-all duration-500",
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
                    "rounded-lg border-2 py-2 text-center font-bold transition-all duration-500",
                    step >= 1 ? "border-accent bg-accent/15 text-accent" : "border-border bg-card"
                  )}
                >
                  {r}
                </div>
                {cols.map((c) => (
                  <div
                    key={`${r}-${c}`}
                    className={cn(
                      "rounded-lg border py-2 text-center transition-all duration-500",
                      step === 3
                        ? "border-emerald-500 bg-emerald-500/15 font-bold text-foreground"
                        : step >= 1
                          ? "border-dashed border-accent/50 bg-accent/5 text-foreground"
                          : "border-border/30 bg-muted/20 text-muted-foreground"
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
        <div className="flex flex-col items-center gap-4 font-mono text-sm">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div
              className={cn(
                "flex gap-1.5 rounded-xl border-2 border-accent/60 bg-accent/10 p-2 transition-all duration-500",
                step >= 2 && !isSplit && "translate-x-1",
                step >= 2 && isSplit && "-translate-x-2"
              )}
            >
              {["2", "5", "1"].map((v, i) => (
                <span key={i} className="rounded-lg bg-card px-3 py-1.5 font-bold shadow-xs">{v}</span>
              ))}
            </div>
            <span className="text-base font-bold text-accent">
              {isSplit ? (step >= 2 ? "Split ✂️" : "→") : step >= 2 ? "Joined +" : "+"}
            </span>
            <div
              className={cn(
                "flex gap-1.5 rounded-xl border-2 border-primary/60 bg-primary/10 p-2 transition-all duration-500",
                step >= 2 && !isSplit && "-translate-x-1",
                step >= 2 && isSplit && "translate-x-2"
              )}
            >
              {["10", "20", "30"].map((v, i) => (
                <span key={i} className="rounded-lg bg-card px-3 py-1.5 font-bold shadow-xs">{v}</span>
              ))}
            </div>
          </div>
          <p className="text-xs font-medium text-foreground">
            {step >= 2 ? `Result: ${spec.shapeFlow}` : "Aligning both groups before joining or splitting…"}
          </p>
        </div>
      );
    }

    case "mask_branch": {
      const vals = [2, 8, 1, 5, 10, 3];
      return (
        <div className="space-y-3 max-w-lg mx-auto">
          <p className="text-center text-xs font-medium text-muted-foreground">
            Rule checked on every number: <span className="font-mono font-bold text-foreground">value &gt;= 5 ?</span>
          </p>
          <div className="grid grid-cols-6 gap-2 font-mono text-sm">
            {vals.map((v, i) => {
              const pass = v >= 5;
              return (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div className="w-full rounded-lg border border-border bg-card py-2 text-center font-bold">
                    {v}
                  </div>
                  <div
                    className={cn(
                      "w-full rounded-md py-1 text-center text-xs font-bold transition-all duration-500",
                      step >= 1
                        ? pass
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {step >= 1 ? (pass ? "YES" : "NO") : "?"}
                  </div>
                  <div
                    className={cn(
                      "w-full rounded-lg border-2 py-2 text-center font-bold transition-all duration-500",
                      step >= 2 && pass
                        ? "border-accent bg-accent text-accent-foreground"
                        : step >= 2
                          ? "border-border bg-muted/60 text-muted-foreground"
                          : "border-dashed border-border text-muted-foreground/40"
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
          <p className="text-center text-xs font-medium text-muted-foreground">
            {step < 2 ? "Before sorting: [5, 2, 9, 1, 7]" : "Sorted smallest → largest: [1, 2, 5, 7, 9]"}
          </p>
          <div className="flex items-end justify-center gap-4 h-32 pt-3">
            {shown.map((val, idx) => {
              const isPeak = val === 9;
              return (
                <div key={idx} className="flex flex-col items-center gap-1.5 w-12">
                  <span className="font-mono text-sm font-bold">{val}</span>
                  <div
                    className={cn(
                      "w-full rounded-t-lg transition-all duration-700",
                      isPeak && step >= 2 ? "bg-accent" : "bg-primary/70"
                    )}
                    style={{ height: `${val * 10}px` }}
                  />
                  <span className="font-mono text-xs text-muted-foreground">pos {idx}</span>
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
          <div className="relative flex items-end justify-center gap-3 h-28 pt-3">
            {bars.map((val, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5 w-11">
                <div
                  className={cn(
                    "w-full rounded-t-lg transition-all duration-500",
                    step >= 2 ? "bg-accent/85" : "bg-primary/60"
                  )}
                  style={{ height: `${val * 10}px` }}
                />
                <span className="font-mono text-xs font-bold">{val}</span>
              </div>
            ))}
            {step >= 2 && (
              <div
                className="absolute inset-x-0 border-t-2 border-dashed border-amber-500 transition-opacity duration-500"
                style={{ bottom: "64px" }}
              >
                <span className="absolute right-0 -top-6 rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                  Average = 4.67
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
        <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-sm">
          <div className="space-y-1 text-center">
            <span className="text-xs font-sans font-semibold text-muted-foreground">Table A</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-card p-2.5">
              {[2, 1, 1, 3].map((n, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg border font-bold transition-colors duration-300",
                    Math.floor(i / 2) === activeRow
                      ? "border-accent bg-accent/20 text-accent"
                      : "border-border/50"
                  )}
                >
                  {n}
                </div>
              ))}
            </div>
          </div>
          <span className="text-lg font-bold text-accent">@</span>
          <div className="space-y-1 text-center">
            <span className="text-xs font-sans font-semibold text-muted-foreground">Weights x</span>
            <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-border bg-card p-2.5">
              {[1.6, 1.8].map((n, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-10 w-14 items-center justify-center rounded-lg border font-bold transition-colors duration-300",
                    step >= 1 ? "border-primary bg-primary/15 text-primary" : "border-border/50"
                  )}
                >
                  {n}
                </div>
              ))}
            </div>
          </div>
          <span className="text-lg font-bold">=</span>
          <div className="space-y-1 text-center">
            <span className="text-xs font-sans font-semibold text-muted-foreground">Totals b</span>
            <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-2.5">
              {[5, 7].map((n, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg border font-bold transition-all duration-300",
                    i === activeRow ? "border-emerald-500 bg-emerald-500 text-white" : "border-border/50"
                  )}
                >
                  {n}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case "nan_guard": {
      const items = ["100", "NaN", "200", "∞", "300"];
      return (
        <div className="grid grid-cols-5 gap-2.5 max-w-lg mx-auto font-mono text-sm">
          {items.map((val, idx) => {
            const bad = val === "NaN" || val === "∞";
            return (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "w-full rounded-xl border-2 py-2.5 text-center font-bold transition-all duration-500",
                    bad && step >= 1
                      ? "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  {step >= 3 && bad && spec.name === "nan_to_num" ? "0.0" : val}
                </div>
                <span className="font-sans text-xs font-medium text-muted-foreground">
                  {step >= 1 ? (bad ? "Missing/Broken" : "Safe ✓") : "Input"}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    case "random": {
      const bins = [14, 28, 48, 66, 46, 26, 12];
      return (
        <div className="space-y-3 max-w-md mx-auto">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Seed = 42 (gives same random numbers every time)</span>
            <span className="text-accent font-semibold">{(step + 1) * 250} draws</span>
          </div>
          <div className="flex items-end justify-center gap-2.5 h-24">
            {bins.map((h, i) => (
              <div
                key={i}
                className="w-9 rounded-t-md bg-accent/80 transition-all duration-700"
                style={{ height: `${Math.round(h * (0.45 + step * 0.18))}px` }}
              />
            ))}
          </div>
        </div>
      );
    }

    case "io":
      return (
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
          <div
            className={cn(
              "rounded-xl border-2 px-5 py-3.5 font-semibold transition-all duration-500",
              step <= 1 ? "border-accent bg-accent/15 text-accent" : "border-border bg-card"
            )}
          >
            In RAM (While Python Runs)
          </div>
          <span className="text-xl font-bold text-accent animate-pulse">
            {step >= 2 ? "⟵ Load" : "Save ⟶"}
          </span>
          <div
            className={cn(
              "rounded-xl border-2 px-5 py-3.5 font-semibold transition-all duration-500",
              step >= 2 ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "border-border bg-card"
            )}
          >
            Saved .npy File on Disk
          </div>
        </div>
      );

    case "creation":
      return (
        <div className="space-y-3 max-w-lg mx-auto font-mono text-sm">
          <div className="flex flex-wrap justify-between gap-2 font-sans text-xs font-medium text-muted-foreground">
            <span>Rule: {spec.inputLabel}</span>
            <span className="text-accent font-semibold">{spec.outputLabel}</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {spec.outputValues.map((v, i) => (
              <div
                key={i}
                className={cn(
                  "rounded-xl border-2 py-3 text-center font-bold transition-all duration-500",
                  i <= step + 2
                    ? "border-accent bg-accent/15 text-accent"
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
        <div className="space-y-4">
          {isWave ? (
            <svg viewBox="0 0 380 96" className="w-full max-w-md mx-auto h-28">
              <line x1="12" y1="48" x2="368" y2="48" className="stroke-border" strokeDasharray="4 4" />
              <path d={d} fill="none" className="stroke-accent transition-all duration-500" strokeWidth="3.5" strokeLinecap="round" />
              {Array.from({ length: pts }, (_, i) => {
                const x = 16 + i * 20;
                const y = 48 - Math.sin(i * 0.55 + phase) * 28;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="4"
                    className="fill-primary transition-all duration-500"
                  />
                );
              })}
            </svg>
          ) : (
            <div className="grid grid-cols-4 gap-2.5 max-w-lg mx-auto font-mono text-sm">
              {spec.inputValues.slice(0, 4).map((inp, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div className="w-full rounded-lg border border-border bg-card py-2 text-center font-semibold">{inp}</div>
                  <span className="font-sans text-xs text-accent font-semibold">↓ {spec.name}</span>
                  <div
                    className={cn(
                      "w-full rounded-lg border-2 py-2 text-center font-bold transition-all duration-500",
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
        </div>
      );
    }
  }
}
