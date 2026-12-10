import type { lesson } from "./courses";

export interface SkillTask {
  level: "Easy" | "Medium" | "Hard" | "Professional";
  task: string;
  check: string;
  hint: string;
  solution: string;
}

export interface SkillLab {
  id: string;
  title: string;
  summary: string;
  explanation: string;
  language: "python" | "sql";
  example: string;
  output: string;
  tasks: SkillTask[];
}

interface NumPyFunctionPractice {
  name: string;
  purpose: string;
  example: string;
}

export const NUMPY_FUNCTION_PRACTICE: NumPyFunctionPractice[] = [
  ["array","Create an ndarray from sequence data.","np.array([2,5,1,2],dtype=np.int64)"],
  ["asarray","Convert input to an ndarray without unnecessary copying.","np.asarray(df['units'])"],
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
  ["reshape","Change shape while preserving element count.","df['units'].to_numpy().reshape(3,4)"],
  ["ravel","Flatten an array into one dimension.","matrix.ravel()"],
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
  ["fft.rfftfreq","Calculate real FFT frequencies.","np.fft.rfftfreq(n,d=1/sampling_rate)"],
  ["random.default_rng","Create an isolated random generator.","rng=np.random.default_rng(42)"],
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
  ["memmap","Map a binary array stored on disk.","np.memmap('data.bin',dtype='float64',mode='r',shape=(100,10))"],
].map(([name,purpose,example]) => ({name,purpose,example})) as NumPyFunctionPractice[];

function numpyFunctionPractice(lab: SkillLab) {
  if (lab.id !== "numpy-function-practice-bank") return [];

  const solvedLabels = [
    "Basic usage",
    "Sales-data use",
    "Shape or axis check",
    "Edge-case check",
    "Interview-quality result",
  ];
  const unsolvedLabels = [
    "Basic input",
    "No-loop conversion",
    "Axis",
    "Shape",
    "Edge case",
    "Reproducibility",
    "Data validation",
    "Combined operation",
    "Visualization or export",
    "Interview explanation",
  ];

  return [
    "## NumPy function-by-function practice bank",
    "Each function below has exactly 5 solved demonstrations and 10 unsolved exercises.",
    ...NUMPY_FUNCTION_PRACTICE.flatMap((item,index) => [
      `### ${index + 1}. ${item.name}`,
      `**Purpose:** ${item.purpose}`,
      `**Reference example:** \`\`\`python ${item.example} \`\`\``,
      "#### 5 solved demonstrations",
      ...solvedLabels.map((label, solvedIndex) =>
        `${solvedIndex + 1}. **${label}:** Use \`${item.name}\` on \`units\`, \`prices\` or a small NumPy fixture. Print the result, shape and a short interpretation.\n\n\`\`\`python\n# Solved demonstration ${solvedIndex + 1}\nunits = df['units'].to_numpy()\nprices = df['unit_price'].to_numpy()\nresult = ${item.example}\nprint(result)\nprint(\"dtype:\", getattr(result, \"dtype\", None), \"shape:\", getattr(result, \"shape\", None))\n\`\`\`\n\nVerify the result by hand or with an independent assertion.`
      ),
      "#### 10 unsolved exercises",
      ...unsolvedLabels.map((label, unsolvedIndex) =>
        `${unsolvedIndex + 1}. **${label}:** Apply \`${item.name}\` to a suitable fixture. State the output type, shape, expected edge case and success check.`
      ),
    ]),
  ];
}

/** Notebook / Workbench assignments, deliberately separate from quizzes and
 * the Python code judge. Rendered as lesson prose on the server for no-JS readers. */
export function skillLesson(lab: SkillLab, setup: string): lesson {
  return {
    id: lab.id,
    title: lab.title,
    shortDescription: lab.summary,
    duration: "90 mins",
    readingTime: "12 mins read",
    codeLanguage: lab.language,
    codeSnippet: lab.example,
    codeOutput: lab.output,
    contentMarkdown: [
      "## What you will learn", lab.summary,
      "## Before you start", setup,
      "## Learn the idea", lab.explanation,
      "## Follow a worked example",
      `\`\`\`${lab.language}\n${lab.example}\n\`\`\``,
      "### Expected result", lab.output,
      "## Skill-development workshop",
      "These are practical assignments, not MCQs or code-judge puzzles. Work in your own notebook or MySQL client. Complete the levels in order; if a task feels difficult, follow the hint and compare with the reference only after making an attempt. Keep your result and a short explanation of what it means.",
      ...lab.tasks.map((t) => [
        `### ${t.level}: ${t.task}`,
        `**Success criteria:** ${t.check}`,
        `<details><summary>Need a starting point? Show the hint</summary>\n\n${t.hint}\n\n</details>`,
        `<details><summary>Reference solution — open after trying</summary>\n\n\`\`\`${lab.language}\n${t.solution}\n\`\`\`\n\n</details>`,
      ].join("\n\n")),
      ...numpyFunctionPractice(lab),
      "## Reflection and submission",
      "Save your queries/notebook and outputs. Write three sentences: what you changed, how you checked it, and one limitation. A correct chart or query without a clear interpretation is not a completed professional assignment.",
    ].join("\n\n"),
  };
}
