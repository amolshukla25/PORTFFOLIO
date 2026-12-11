import type { Module } from "./courses";
import { NUMPY_CHALLENGES } from "./data-science/numpy-challenges";
import { NUMPY_LAB_ENRICHMENTS } from "./data-science/numpy-enrichments";
import { NUMPY_INTRO_LAB } from "./data-science/numpy-intro";
import { skillLesson, type SkillLab } from "./skill-labs";

const setup = `You need basic variables, lists and function calls, not advanced Python algorithms. If these are new, visit [Python foundations](/courses/python-basics) first.

1. Create a local environment: \`python -m venv .venv\`. Activate it for your OS and install \`python -m pip install jupyterlab numpy pandas matplotlib seaborn plotly\`.
2. [Download the 12-row sales CSV](/downloads/data-science-sales.csv) into your notebook folder. Keep its filename unchanged.
3. Start Jupyter with \`jupyter lab\`. Run the setup below in a fresh notebook before every workshop.

\`\`\`python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import plotly.express as px
raw = pd.read_csv('data-science-sales.csv', parse_dates=['date'])
df = raw.copy()
df['revenue'] = df['units'] * df['unit_price']
net = df.loc[df['returned'].eq(0)].copy()
\`\`\`

**Data dictionary:** each row is one order for one product; units is a positive count; unit_price is INR per unit; returned is 0 or 1. Revenue is units × unit_price. For this workshop, net sales **exclude the entire returned order** (not partial returns). The CSV has 12 rows, 4950 gross revenue, 4450 net revenue and 35 net units. This small fictional sample teaches technique; it does not justify population or causal claims.

Save your notebook and written interpretation. There is no browser code judge and no automatic grading of visual design.`;

const labs: SkillLab[] = [
  NUMPY_INTRO_LAB,
  {
    id: "numpy-arrays-indexing", title: "NumPy foundations: arrays, shapes and indexing",
    summary: "Move from a Python list to a typed array, inspect shape and select rows with slices and boolean masks.",
    explanation: "An ndarray stores one dtype across its elements. shape describes axis lengths; ndim counts axes; size counts elements. Indexing starts at zero and slice stops are exclusive. Boolean masks must align with the axis being selected. A basic slice can share memory with its source, so use copy() before a change you want to keep isolated. Vectorisation removes Python-loop overhead but does not make every operation a single CPU instruction.",
    language: "python", example: "a = np.array([2, 5, 1, 2], dtype=np.int64)\nprint(a.shape, a.ndim, a.size)\nprint(a[a >= 2])", output: "(4,) 1 4, followed by [2 5 2].",
    tasks: [
      { level: "Easy", task: "Build an array from all sales unit counts.", check: "Shape (12,), ndim 1, sum 37.", hint: "Select the units Series and call to_numpy().", solution: "units = df['units'].to_numpy()\nprint(units.shape, units.ndim, units.sum())" },
      { level: "Medium", task: "Select orders with five or more units using a boolean mask.", check: "[5, 10, 5], sum 20.", hint: "Reuse the same units array; compare it with 5.", solution: "units = df['units'].to_numpy()\nprint(units[units >= 5])\nassert units[units >= 5].sum() == 20" },
      { level: "Hard", task: "Create a 3×4 monthly units matrix.", check: "Row sums [10,15,12]; grand total 37. Reconcile the matrix with the original Series.", hint: "Reshape the 12 ordered values to (3,4), then sum axis=1.", solution: "matrix = df['units'].to_numpy().reshape(3,4)\nprint(matrix.sum(axis=1))\nassert matrix.sum(axis=1).tolist() == [10,15,12]\nassert matrix.sum() == 37" },
      { level: "Professional", task: "Prove a derived array cannot accidentally mutate the source.", check: "The edited copy begins with 999; the original units still begins with 2. Document copy versus view.", hint: "Use .copy() when extracting the first three elements.", solution: "units = df['units'].to_numpy(copy=True)\npreview = units[:3].copy()\npreview[0] = 999\nassert units[0] == 2\nprint(preview, units[:3])" },
    ],
  },
  {
    id: "numpy-broadcasting-statistics", title: "NumPy applied: broadcasting, statistics and safe division",
    summary: "Calculate revenue, weighted prices and normalized features with explicit axis and zero-division checks.",
    explanation: "Broadcasting compares shapes from the trailing axis: dimensions must match or one must be 1. Multiply aligned units and prices elementwise, not with a dot product unless you want a scalar. A simple average of product prices ignores quantities; weighted average selling price is revenue divided by units. Standardisation divides by a feature's standard deviation; constant features need a zero guard. Check vectorised results with a small hand calculation.",
    language: "python", example: "units = net['units'].to_numpy()\nprices = net['unit_price'].to_numpy()\nrevenue = units * prices\nprint(revenue.sum())", output: "4450. All examples use non-returned rows.",
    tasks: [
      { level: "Easy", task: "Calculate a 10% revenue reduction without a loop.", check: "4005 total, using net sales only.", hint: "Multiply each element by 0.9.", solution: "revenue = net['units'].to_numpy() * net['unit_price'].to_numpy()\nassert np.isclose((revenue * 0.9).sum(),4005)" },
      { level: "Medium", task: "Evaluate 5%, 10% and 15% discounts in one matrix.", check: "Shape (11,3); totals [4227.5,4005,3782.5].", hint: "Reshape revenue to a column with [:,None].", solution: "revenue = net['revenue'].to_numpy()\nscenarios = revenue[:,None] * (1-np.array([0.05,0.10,0.15]))\nprint(scenarios.shape, scenarios.sum(axis=0))" },
      { level: "Hard", task: "Compute the quantity-weighted selling price.", check: "Net revenue divided by net units; reconcile both denominators to the data rather than averaging price rows.", hint: "np.average accepts weights; use units.", solution: "weighted = np.average(net['unit_price'], weights=net['units'])\nassert np.isclose(weighted, net['revenue'].sum()/net['units'].sum())\nprint(weighted)" },
      { level: "Professional", task: "Standardise units and prices without NaNs for constant columns.", check: "Shape (11,2), both means approximately 0 and std 1 (ddof=0). Explain ddof and avoid an unmeasured speed claim.", hint: "np.divide with out and where guards zero standard deviations.", solution: "x=net[['units','unit_price']].to_numpy(dtype=float)\nmean=x.mean(axis=0); std=x.std(axis=0)\nz=np.divide(x-mean,std,out=np.zeros_like(x),where=std!=0)\nassert np.allclose(z.mean(axis=0),0)\nassert np.allclose(z.std(axis=0),1)" },
    ],
  },
  {
    id: "numpy-dimensional-data", title: "NumPy: one-dimensional arrays, records and axes",
    summary: "Understand 1-D arrays as ordered collections and practise indexing, slicing and descriptive functions.",
    explanation: "A one-dimensional ndarray has one axis. shape=(n,) means n indexed positions. ndim is 1, size is n, and dtype controls stored values. A vector is usually not a row or column matrix unless an extra axis is deliberately added. Use slices for ranges, integer arrays for reordered selection and boolean masks for conditions. NumPy arrays start at index 0 and stop indices are exclusive.",
    language: "python",
    example: "units = df['units'].to_numpy()\nprint(units)\nprint('shape:', units.shape, 'axis:', units.ndim)\nprint('first 3:', units[:3])\nprint('total:', units.sum(), 'mean:', units.mean())",
    output: "A 1-D integer array of length 12. The displayed values are the units column. Total: 37.",
    tasks: [
      { level: "Easy", task: "Create a 1-D array and print shape, ndim, size and dtype.", check: "The result is shape (12,), ndim 1 and size 12.", hint: "Use df['units'].to_numpy().", solution: "units=df['units'].to_numpy()\nprint(units.shape, units.ndim, units.size, units.dtype)" },
      { level: "Medium", task: "Use slicing to obtain every alternate position.", check: "The result begins with unit values in positions 0,2,4.", hint: "Use units[::2].", solution: "units=df['units'].to_numpy()\nprint(units[::2])" },
      { level: "Medium", task: "Create a Sales 1-D vector and calculate the minimum, median and maximum.", check: "The calculation uses values and reports no Python loop.", hint: "NumPy methods can call min(), median() and max().", solution: "units=df['units'].to_numpy()\nprint(units.min(), np.median(units), units.max())" },
      { level: "Professional", task: "Explain and demonstrate that slicing shares memory, while copy creates independent storage.", check: "A change to the copied slice does not change units.", hint: "Compare base flags or mutate two isolated arrays.", solution: "units=df['units'].to_numpy(copy=True)\nview=units[:3]\ncopy=units[:3].copy()\nview[0]=99\nprint('units after view change:', units[:3])\ncopy[0]=500\nassert copy[0] == 500\nassert units[0] == 99" },
    ],
  },
  {
    id: "numpy-two-dimensional-arrays", title: "NumPy: two-dimensional arrays, rows and columns",
    summary: "Build matrices, inspect rows and columns, and calculate statistics over explicit axes.",
    explanation: "A 2-D ndarray has shape=(rows, columns), with axis 0 running down rows and axis 1 across columns. Use integer indexing as [row, column]. df.to_numpy() creates a 2-D matrix only when multiple columns are selected. sum(axis=0) produces one value per column; sum(axis=1) produces one value per row. Axis 0 never means 'row' in every NumPy function, so read the shape after each operation.",
    language: "python",
    example: "matrix = df[['units','unit_price']].to_numpy()\nprint(matrix.shape)\nprint('row 0:', matrix[0])\nprint('units column:', matrix[:,0])\nprint('column totals:', matrix.sum(axis=0))\nprint('revenue per row:', (matrix[:,0] * matrix[:,1]))",
    output: "(12, 2). The first row is [2, 100]. Column totals are units 37 and gross price-column total 3890.",
    tasks: [
      { level: "Easy", task: "Create a 12x2 units-and-price matrix.", check: "Shape is (12,2); row 0 is [2,100].", hint: "Select the two named columns before to_numpy().", solution: "matrix=df[['units','unit_price']].to_numpy()\nassert matrix.shape==(12,2)\nprint(matrix[0])" },
      { level: "Medium", task: "Calculate gross revenue for every row in the matrix.", check: "Elementwise units x price; 12 values.", hint: "Multiply matrix[:,0] and matrix[:,1].", solution: "matrix=df[['units','unit_price']].to_numpy()\nrevenue=matrix[:,0]*matrix[:,1]\nprint(revenue, revenue.sum())" },
      { level: "Hard", task: "Calculate column totals and per-row totals.", check: "Shape (12,) row totals and shape (2,) column totals.", hint: "Use sum(axis=1) and sum(axis=0).", solution: "matrix=df[['units','unit_price']].to_numpy()\nprint('row totals:',matrix.sum(axis=1))\nprint('column totals:',matrix.sum(axis=0))" },
      { level: "Professional", task: "Transpose the matrix and explain row/column axes.", check: "The shape changes from (12,2) to (2,12).", hint: "Use matrix.T and print shape.", solution: "matrix=df[['units','unit_price']].to_numpy()\nprint(matrix.shape, matrix.T.shape)\nassert matrix.T.shape==(2,12)" },
    ],
  },
  {
    id: "numpy-three-dimensional-arrays", title: "NumPy: three-dimensional arrays and 3-D data",
    summary: "Understand stacks, volume shapes and axes with batch, row and column terminology.",
    explanation: "A 3-D ndarray has shape=(depth, rows, columns) or (batch, height, width). Axis 0 selects the depth/batch, axis 1 selects rows and axis 2 selects columns. The sales data can be reshaped into three month blocks, four order columns, but reshaping does not create real calendar meaning. It is a teaching exercise for shape and axis skills.",
    language: "python",
    example: "units = df['units'].to_numpy()\nvolume = units.reshape(3,4)\nprint('2-D teaching matrix:', volume.shape)\nvolume_3d = units.reshape(3,1,4)\nprint('3-D teaching volume:', volume_3d.shape)\nprint('month block totals:', volume_3d.sum(axis=(1,2)))",
    output: "The 3-D volume shape is (3,1,4). Month-block totals are [10,15,12].",
    tasks: [
      { level: "Easy", task: "Reshape 12 unit values into shape (3,1,4).", check: "Shape is (3,1,4) and size remains 12.", hint: "Use units.reshape(3,1,4).", solution: "units=df['units'].to_numpy()\nvolume=units.reshape(3,1,4)\nprint(volume.shape, volume.size)" },
      { level: "Medium", task: "Return three first-axis blocks using volume[:,0,:].", check: "The result shape is (3,4).", hint: "volume[:,0,:] removes the size-1 axis.", solution: "volume=df['units'].to_numpy().reshape(3,1,4)\nprint(volume[:,0,:].shape)" },
      { level: "Hard", task: "Sum all axes and each axis independently.", check: "Grand total 37 and month totals [10,15,12].", hint: "Use sum() and sum(axis=(1,2)).", solution: "volume=df['units'].to_numpy().reshape(3,1,4)\nprint(volume.sum())\nprint(volume.sum(axis=(1,2)))" },
      { level: "Professional", task: "Explain why shape (3,1,4) differs from shape (3,4).", check: "The student says the extra axis is meaningful in indexing even though total size is equal.", hint: "Compare ndim and reshape semantics.", solution: "a=df['units'].to_numpy().reshape(3,4)\nb=a.reshape(3,1,4)\nprint(a.shape, b.shape, a.ndim, b.ndim)\nassert a.size==b.size==12 and a.sum()==b.sum()==37" },
    ],
  },
  {
    id: "numpy-n-dimension-concepts", title: "NumPy: beyond 3-D and general N-D axis reasoning",
    summary: "Use ndim, shape and axis consistently in arrays of any dimension.",
    explanation: "N-D arrays generalise the same rules. Scalar shape is (), a vector shape is (n,), a matrix shape is (m,n), and higher arrays add axes. reshape and ravel change metadata and may change memory layout; they do not add information to the data. squeeze removes size-1 axes; expand_dims adds an axis. Flatten means ravel().reshape(-1) for many workflows; flatten() always copies.",
    language: "python",
    example: "a = np.array(37)\nb = df['units'].to_numpy()\nc = b.reshape(3,4)\nd = c[np.newaxis,:,:]\nprint(a.shape, b.shape, c.shape, d.shape)\nprint(a.ndim, b.ndim, c.ndim, d.ndim)",
    output: "Shapes: (), (12,), (3,4) and (1,3,4).",
    tasks: [
      { level: "Easy", task: "Identify scalar, 1-D, 2-D and 3-D examples.", check: "Shape output is (), (12,), (3,4), (1,3,4).", hint: "Use np.array and reshape.", solution: "a=np.array(37)\nb=df['units'].to_numpy()\nc=b.reshape(3,4)\nd=c[np.newaxis,:,:]\nprint(a.shape,b.shape,c.shape,d.shape)" },
      { level: "Medium", task: "Add a trailing size-1 axis to a vector.", check: "Shape changes from (12,) to (12,1).", hint: "Use np.expand_dims(units,axis=1).", solution: "units=df['units'].to_numpy()\nprint(np.expand_dims(units,axis=1).shape)" },
      { level: "Hard", task: "Remove a singleton axis and restore shape.", check: "Squeeze changes (1,3,4) to (3,4).", hint: "Use np.squeeze.", solution: "volume=df['units'].to_numpy().reshape(1,3,4)\nprint(np.squeeze(volume).shape)" },
      { level: "Professional", task: "Explain which data changes occur under transpose versus reshape.", check: "The student distinguishes metadata/layout changes from value reinterpretation.", hint: "Compare values and shape, not only shape.", solution: "a=df['units'].to_numpy().reshape(3,4)\nprint('reshape:',a.reshape(-1))\nprint('transpose:',a.T)\nprint('original after transpose:',a)" },
    ],
  },
  {
    id: "numpy-reshaping-joins-splits", title: "NumPy: reshape, stacking, splitting and stacking records",
    summary: "Change shape safely, join arrays and split datasets without losing the record contract.",
    explanation: "reshape(-1) flattens unknown trailing sizes. np.concatenate joins matching non-joined axes, np.vstack stacks rows and np.hstack stacks columns. np.split divides an array into equal sections. np.stack creates a new axis, while np.concatenate does not. Keep order and a documented grain because reshape can transpose row-major data silently.",
    language: "python",
    example: "units=df['units'].to_numpy()\nunits_3x4=units.reshape(3,4)\nprices=df['unit_price'].to_numpy().reshape(3,4)\nblocks=np.stack([units_3x4,prices],axis=0)\nprint(blocks.shape)\nprint(np.split(units,3))",
    output: "blocks shape (2,3,4): feature blocks are units and price, not a date table.",
    tasks: [
      { level: "Easy", task: "Flatten a 3x4 matrix back to 12 values.", check: "Shape is (12,) and all 12 original values remain.", hint: "Use ravel() or reshape(-1).", solution: "m=df['units'].to_numpy().reshape(3,4)\nprint(m.reshape(-1).shape)" },
      { level: "Medium", task: "Stack units and prices into a new feature axis.", check: "Shape is (2,12) or (12,2), depending on explicit axis.", hint: "np.vstack([units,prices]) is (2,12); np.column_stack is (12,2).", solution: "units=df['units'].to_numpy(); prices=df['unit_price'].to_numpy()\nprint(np.vstack([units,prices]).shape)\nprint(np.column_stack([units,prices]).shape)" },
      { level: "Hard", task: "Split units into three groups of four.", check: "Three arrays of shape (4,), sums [10,15,12].", hint: "np.array_split(units,3) also works for uneven arrays.", solution: "parts=np.split(df['units'].to_numpy(),3)\nprint([p.shape for p in parts])\nprint([p.sum() for p in parts])" },
      { level: "Professional", task: "Concatenate versus stack a pair of vectors.", check: "Explain why vstack is (2,n), column_stack is (n,2), and concatenate is (2n,) on axis 0.", hint: "Print shapes from all three operations.", solution: "u=df['units'].to_numpy(); p=df['unit_price'].to_numpy()\nprint(np.vstack([u,p]).shape)\nprint(np.column_stack([u,p]).shape)\nprint(np.concatenate([u,p]).shape)" },
    ],
  },
  {
    id: "numpy-step-functions", title: "NumPy: steps, ranges and signal-like arrays",
    summary: "Build evenly spaced grids with arange and linspace, and use steps for real-world intervals.",
    explanation: "np.arange(start, stop, step) follows half-open stop rules and works with integer or float steps. np.linspace(start, stop, num) includes both endpoints by default. np.geomspace covers logarithmic spacing. np.diff calculates differences between adjacent values. np.where is a vectorized if/else branch; np.piecewise handles piecewise functions. Replacing np.where with a loop is only a style change if the condition and output are not updated.",
    language: "python",
    example: "x=np.arange(-2,3,1)\ny=np.where(x >= 0, x*x, 0)\nprint(x)\nprint(y)\nprint('diff:',np.diff(y))",
    output: "x [-2,-1,0,1,2], y [0,0,0,1,4], diff [0,0,1,3].",
    tasks: [
      { level: "Easy", task: "Create integers from -5 through 5 and a smooth 100-point interval.", check: "arange has 11 values; linspace has 100 values and same endpoints.", hint: "arange(-5,6,1), linspace(-5,5,100).", solution: "print(np.arange(-5,6,1))\nx=np.linspace(-5,5,100)\nprint(x.shape,x[0],x[-1])" },
      { level: "Medium", task: "Implement a ReLU step-like function with np.where.", check: "Negative inputs become 0 and positive inputs remain unchanged.", hint: "np.maximum(x,0) is another valid form.", solution: "x=np.linspace(-2,2,9)\ny=np.where(x>=0,x,0)\nprint(y)" },
      { level: "Hard", task: "Classify revenue into Low, Medium and High using vectorized conditions.", check: "All 12 orders receive one category and no category is silently missing.", hint: "Use np.select with a final default.", solution: "revenue=(df['units']*df['unit_price']).to_numpy()\ncategories=np.select([revenue<100,revenue<=500,revenue>500],['Low','Medium','High'],default='Unknown')\nprint(categories)\nassert len(categories)==12" },
      { level: "Professional", task: "Create a piecewise discount by revenue tiers.", check: "Below 100 is 0%, 100-500 is 5%, above 500 is 10%; outputs sum is traceable.", hint: "Use np.select and print the source revenue beside the discount.", solution: "revenue=(df['units']*df['unit_price']).to_numpy()\ndiscount=np.select([revenue<100,revenue<=500,revenue>500],[0,0.05,0.10],default=0)\nprint(np.column_stack([revenue,discount]))" },
    ],
  },
  {
    id: "numpy-vectorization-visualization", title: "NumPy visualization: 1-D, 2-D and 3-D plots",
    summary: "Visualize vectors, matrices and volume-like arrays with Matplotlib while making every axis explicit.",
    explanation: "A 1-D array can become a line or histogram. A 2-D array can become a heatmap or contour grid. A 3-D array can become 3-D scatter points or a surface on (x,y) grid coordinates. Use imshow for matrix samples and aspect='auto' if row and column are different scales. Never imply 3-D shape exists in the sales model unless a real depth or batch dimension was defined.",
    language: "python",
    example: "import matplotlib.pyplot as plt\nunits=df['units'].to_numpy()\nfig,ax=plt.subplots()\nax.plot(units,marker='o')\nax.set(title='Units by order row',xlabel='Order row',ylabel='Units')\nplt.show()\n\nmatrix=df[['units','unit_price']].to_numpy()\nfig,ax=plt.subplots()\nimage=ax.imshow(matrix.T,aspect='auto',cmap='viridis')\nax.set_yticks([0,1],['Units','Unit price'])\nfig.colorbar(image,ax=ax)\nplt.show()",
    output: "A line chart for a vector and a heatmap for the 12x2 matrix.",
    tasks: [
      { level: "Easy", task: "Plot the units vector as a labelled line chart.", check: "12 points, title and both axes labelled.", hint: "Use ax.plot(units, marker='o').", solution: "import matplotlib.pyplot as plt\nunits=df['units'].to_numpy()\nfig,ax=plt.subplots(); ax.plot(units,marker='o'); ax.set(xlabel='Order row',ylabel='Units',title='Sales units'); plt.show()" },
      { level: "Medium", task: "Plot a 3x4 reshaped matrix as a heatmap.", check: "Matrix shape (3,4), axes and colorbar are labelled.", hint: "Use imshow(matrix, cmap='viridis').", solution: "matrix=df['units'].to_numpy().reshape(3,4)\nfig,ax=plt.subplots(); image=ax.imshow(matrix,cmap='viridis',aspect='auto')\nax.set(xlabel='Column',ylabel='Month block',title='Units matrix'); fig.colorbar(image,ax=ax,label='Units'); plt.show()" },
      { level: "Hard", task: "Create a 3-D scatter of units, price and row index.", check: "All 12 points are visible; three axes are named.", hint: "Use projection='3d' and ax.scatter(row, units, price).", solution: "row=np.arange(len(df)); units=df['units'].to_numpy(); price=df['unit_price'].to_numpy()\nfig=plt.figure(); ax=fig.add_subplot(111,projection='3d')\nax.scatter(row,units,price); ax.set(xlabel='Order index',ylabel='Units',zlabel='Unit price INR'); plt.show()" },
      { level: "Professional", task: "Create a surface plot from a mathematical 2-D grid.", check: "A z=(x*x-y*y) mesh is displayed with labelled axes.", hint: "Use np.meshgrid, ax.plot_surface.", solution: "x=np.linspace(-3,3,31); y=np.linspace(-3,3,31); X,Y=np.meshgrid(x,y)\nZ=X**2-Y**2\nfig=plt.figure(); ax=fig.add_subplot(111,projection='3d'); surf=ax.plot_surface(X,Y,Z,cmap='viridis')\nax.set(xlabel='x',ylabel='y',zlabel='x squared minus y squared'); fig.colorbar(surf,ax=ax,shrink=0.6); plt.show()" },
    ],
  },
  {
    id: "numpy-animation", title: "NumPy animation: animate vectors, matrices and 3-D surfaces",
    summary: "Create repeatable mathematical animations using NumPy frames and Matplotlib FuncAnimation.",
    explanation: "An animation is a sequence of frames. FuncAnimation calls update(i) for a frame index. Return artists that Matplotlib should redraw. Use numpys for deterministic values, use blit=True where available and cap FPS for a shareable notebook. Save GIF or MP4 only after confirming ffmpeg or Pillow support. A local animation is not a static chart and should include a pause/step control in a professional handoff.",
    language: "python",
    example: "import matplotlib.pyplot as plt\nfrom matplotlib.animation import FuncAnimation\nx=np.linspace(0,2*np.pi,200)\nfig,ax=plt.subplots()\nline,=ax.plot([],[],lw=2)\nax.set(xlim=(0,2*np.pi),ylim=(-1.1,1.1),xlabel='radians',ylabel='sin(x + phase)',title='Animated sine wave')\ndef update(frame):\n    line.set_data(x,np.sin(x+frame/10))\n    return line,\nanim=FuncAnimation(fig,update,frames=100,interval=30,blit=True)\nplt.show()\n# anim.save('numpy-sine.gif',writer='pillow',fps=30)",
    output: "A 100-frame sine wave animation. The optional saved GIF is numpy-sine.gif.",
    tasks: [
      { level: "Easy", task: "Animate a vector moving horizontally.", check: "One line changes position without changing x range.", hint: "Update y values such as np.sin(x+phase).", solution: "import matplotlib.pyplot as plt\nfrom matplotlib.animation import FuncAnimation\nx=np.arange(12); fig,ax=plt.subplots(); line,=ax.plot([],[],marker='o')\nax.set(xlim=(0,11),ylim=(-1.5,1.5))\ndef update(i): line.set_data(x,np.sin(x+i/5)); return line,\nanim=FuncAnimation(fig,update,frames=30,interval=50,blit=True); plt.show()" },
      { level: "Medium", task: "Animate a 2-D heatmap over changing monthly values.", check: "The matrix remains shape (3,4) and pixels update.", hint: "Initialize imshow(matrix), then set_data in update.", solution: "import matplotlib.pyplot as plt\nfrom matplotlib.animation import FuncAnimation\nbase=df['units'].to_numpy().reshape(3,4)\nfig,ax=plt.subplots(); image=ax.imshow(base,cmap='viridis',vmin=0,vmax=10)\ndef update(i): image.set_data(base*np.cos(i/10)); return image,\nanim=FuncAnimation(fig,update,frames=30,interval=80,blit=False); plt.show()" },
      { level: "Hard", task: "Animate a rotating point of view for a 3-D surface.", check: "Three-dimension surface redraws with changing elevation or azimuth.", hint: "Use ax.view_init(elev=25, azim=i) inside update.", solution: "import matplotlib.pyplot as plt\nfrom matplotlib.animation import FuncAnimation\nx=np.linspace(-3,3,31); y=np.linspace(-3,3,31); X,Y=np.meshgrid(x,y); Z=np.sin(np.sqrt(X**2+Y**2))\nfig=plt.figure(); ax=fig.add_subplot(111,projection='3d'); ax.plot_surface(X,Y,Z,cmap='viridis')\ndef update(i): ax.view_init(elev=25,azim=i*3); return ax,\nanim=FuncAnimation(fig,update,frames=60,interval=50,blit=False); plt.show()" },
      { level: "Professional", task: "Save a vectorized NumPy animation and add a static fallback.", check: "Frame count is declared, duration is documented and static image accompanies the animation.", hint: "Save an MP4 or GIF and save the final static PNG.", solution: "import matplotlib.pyplot as plt\nfrom matplotlib.animation import FuncAnimation\nx=np.linspace(0,2*np.pi,200); fig,ax=plt.subplots(); line,=ax.plot([],[])\nax.set(xlim=(0,2*np.pi),ylim=(-1,1))\ndef update(i): line.set_data(x,np.sin(x+i/10)); return line,\nanim=FuncAnimation(fig,update,frames=60,interval=30,blit=True)\nanim.save('numpy-sine.gif',writer='pillow',fps=30)\nax.plot(x,np.sin(x),alpha=.2); fig.savefig('numpy-sine-static.png'); plt.close(fig)\nprint('Saved 60 frames at 30 fps.')" },
    ],
  },
  {
    id: "numpy-random-simulation", title: "NumPy: reproducible random data and simulation",
    summary: "Create reproducible random arrays and calculate Monte Carlo estimates with seeded generators.",
    explanation: "Use np.random.default_rng(seed) for new work. It creates a Generator and avoids the unpredictable state of np.random.seed followed by global functions. draw distributions with normal(), uniform(), integers(), choice() and permutation(). Random simulation is still a deterministic pipeline when the seed is recorded. Monte Carlo estimates improve more slowly than intuition suggests.",
    language: "python",
    example: "rng=np.random.default_rng(42)\nvalues=rng.normal(loc=500,size=1000)\nprint(values.shape, round(values.mean(),2), round(values.std(),2))",
    output: "1000 values with mean near 500 and standard deviation near 1.",
    tasks: [
      { level: "Easy", task: "Generate 12 units with a reproducible seed.", check: "Two runs with the same seed give equal arrays.", hint: "Create separate generators with identical seed values.", solution: "a=np.random.default_rng(42).integers(1,11,size=12)\nb=np.random.default_rng(42).integers(1,11,size=12)\nassert np.array_equal(a,b)\nprint(a)" },
      { level: "Medium", task: "Estimate gross revenue from 1000 simulated order sets.", check: "Shape (1000,12), every row has 12 values and totals are calculable.", hint: "Draw normal or integer units and combine with a constant price.", solution: "rng=np.random.default_rng(7)\nunits=rng.integers(1,11,size=(1000,12))\nrevenues=units*100\nprint(units.shape, revenues.mean())" },
      { level: "Hard", task: "Simulate 10000 random points in a square and estimate pi.", check: "Estimate converges approximately to 3.1416.", hint: "A point is inside x^2+y^2<=1.", solution: "rng=np.random.default_rng(123)\nx=rng.random(100000); y=rng.random(100000)\ninside=(x*x+y*y)<=1\nprint(4*inside.mean())" },
      { level: "Professional", task: "Bootstrap a 95% confidence interval for mean net revenue.", check: "One bootstrap result is reproducible and mean CI is reported.", hint: "Sample order revenues with replacement and calculate 10000 means.", solution: "rng=np.random.default_rng(42)\nrevenue=df.loc[df['returned'].eq(0),'revenue'].to_numpy()\nmeans=rng.choice(revenue,size=(10000,len(revenue)),replace=True).mean(axis=1)\nprint(np.quantile(means,[0.025,0.975]))" },
    ],
  },
  {
    id: "numpy-linear-algebra", title: "NumPy: dot products, matrix multiplication and inverse concepts",
    summary: "Use vector products, matrix multiplication and norms for linear algebra interview work.",
    explanation: "np.dot has special behavior for vectors and 2-D arrays. The @ operator is more explicit for matrix multiplication. (m,n) @ (n,k) produces (m,k). np.linalg.norm calculates vector/matrix magnitude. np.linalg.solve solves Ax=b. np.linalg.inv is usually less numerically stable and slower than solve for actual linear systems.",
    language: "python",
    example: "units=df['units'].to_numpy()\nprices=df['unit_price'].to_numpy()\nprint('dot-like gross revenue:',np.dot(units,prices))\nA=np.array([[2,1],[1,3]],dtype=float)\nb=np.array([5,7],dtype=float)\nprint('solution:',np.linalg.solve(A,b))",
    output: "dot-like gross revenue 4950 for the entire gross dataset. The example 2x2 system has solution [1.6,1.8].",
    tasks: [
      { level: "Easy", task: "Calculate a vector dot product of units and prices.", check: "The result is gross revenue 4950.", hint: "np.dot(units,prices).", solution: "print(np.dot(df['units'],df['unit_price']))" },
      { level: "Medium", task: "Multiply a 2x3 feature matrix by a 3x2 weight matrix.", check: "Shape is (2,2).", hint: "Use @ and inspect shapes.", solution: "X=np.array([[1,2,3],[4,5,6]])\nW=np.array([[1,0],[0,1],[1,1]])\nprint((X@W).shape)\nprint(X@W)" },
      { level: "Hard", task: "Solve a 2x2 linear system with np.linalg.solve.", check: "A @ x approximately equals b.", hint: "Use np.linalg.solve(A,b), not inv.", solution: "A=np.array([[2,1],[1,3]],dtype=float); b=np.array([5,7],dtype=float)\nx=np.linalg.solve(A,b)\nassert np.allclose(A@x,b)\nprint(x)" },
      { level: "Professional", task: "Explain the residual and why solve is preferred over inverse.", check: "Residual norm is printed and near zero; use solve for Ax=b.", hint: "Compute np.linalg.norm(A@x-b).", solution: "A=np.array([[2,1],[1,3]],dtype=float); b=np.array([5,7],dtype=float)\nx=np.linalg.solve(A,b)\nprint('residual:',np.linalg.norm(A@x-b))\nprint('solution:',x)" },
    ],
  },
  {
    id: "numpy-statistical-tools", title: "NumPy: statistics, correlation and numerical edge cases",
    summary: "Calculate statistical summaries and avoid NaN or division mistakes.",
    explanation: "np.mean and np.average differ: average can accept weights, while mean cannot. nanmean ignores NaNs in simple statistics. Percentiles and quantiles use ordered values and do not correct for outliers. np.corrcoef reports Pearson correlation; it does not prove causality. Zero standard deviation makes z-score undefined; np.divide(...,where=...) with an out array must be used to return a documented safe value.",
    language: "python",
    example: "units=df['units'].to_numpy()\nprint('mean:',units.mean(),'median:',np.median(units),'std:',units.std(ddof=1))\nx=df[['units','revenue']].to_numpy()\nprint('correlation:',np.corrcoef(x,rowvar=False)[0,1])",
    output: "The unit/revenue correlation is positive but revenue is a derived quantity.",
    tasks: [
      { level: "Easy", task: "Calculate mean, median and sample standard deviation.", check: "ddof=1 is explicitly used for the sample standard deviation.", hint: "Use std(ddof=1).", solution: "u=df['units'].to_numpy()\nprint(u.mean(),np.median(u),u.std(ddof=1))" },
      { level: "Medium", task: "Calculate weighted average unit price.", check: "The numerator is net revenue and denominator is net units.", hint: "Use np.average(net['unit_price'],weights=net['units']).", solution: "w=np.average(net['unit_price'],weights=net['units'])\nprint(w)\nassert np.isclose(w,net['revenue'].sum()/net['units'].sum())" },
      { level: "Hard", task: "Standardize units and identify a constant column.", check: "Each nonconstant feature has mean 0 and std 1; constant becomes 0 safely.", hint: "Use std(ddof=0) and np.divide.", solution: "x=df[['units','units']].to_numpy(dtype=float)\nmean=x.mean(axis=0); std=x.std(axis=0)\nz=np.divide(x-mean,std,out=np.zeros_like(x),where=std!=0)\nprint(z)" },
      { level: "Professional", task: "Explain and calculate correlation safely for derived data.", check: "Correlation matrix is numeric and conclusion mentions derived revenue.", hint: "Use np.corrcoef on selected explicit columns.", solution: "x=df[['units','unit_price','revenue']].to_numpy()\nprint(np.corrcoef(x,rowvar=False))\nprint('Do not infer causation; revenue is units multiplied by price.')" },
    ],
  },
  {
    id: "numpy-dtypes-memory", title: "NumPy: dtypes, casting, memory and machine representation",
    summary: "Choose storage types safely, inspect byte layout and avoid silent numeric loss.",
    explanation: "dtype defines element type and byte width. np.float64, np.float32 and integers differ in range and precision. astype changes storage and may truncate values. itemsize reports bytes per element; nbytes reports bytes in the array. isfinite detects NaN and infinity. Use dtype='float64' for a calculation that needs a decimal value and copy explicitly when casting.",
    language: "python",
    example: "a=np.array([1,2,3],dtype=np.int32)\nb=a.astype(np.float64)\nprint(a.dtype,a.itemsize,a.nbytes)\nprint(b.dtype,b.itemsize,b.nbytes)",
    output: "a uses 4 bytes per element; b uses 8 bytes per element.",
    tasks: [
      { level: "Easy", task: "Inspect dtype and nbytes for a units array.", check: "Shape and storage remain visible.", hint: "Print dtype, itemsize and nbytes.", solution: "u=df['units'].to_numpy()\nprint(u.dtype,u.itemsize,u.nbytes)" },
      { level: "Medium", task: "Cast units to float32 and float64.", check: "Float arrays have dtype float32 and float64.", hint: "Use astype with copy=True.", solution: "u=df['units'].to_numpy()\nf32=u.astype(np.float32); f64=u.astype(np.float64)\nprint(f32.dtype,f64.dtype)" },
      { level: "Hard", task: "Demonstrate integer overflow and avoid using it in prices.", check: "A small dtype overflow differs from float64.", hint: "Compare int8 120*2 with int64.", solution: "bad=np.array([120],dtype=np.int8)*np.array([2],dtype=np.int8)\ngood=np.array([120],dtype=np.int64)*np.array([2],dtype=np.int64)\nprint(bad,good)" },
      { level: "Professional", task: "Build a numeric safety check for an array.", check: "Reject non-finite values and demonstrate float precision.", hint: "Use np.isfinite and astype(float64).", solution: "a=df[['units','unit_price']].to_numpy(dtype=np.float64)\nassert np.isfinite(a).all()\nprint(a.dtype,a.nbytes)" },
    ],
  },
  {
    id: "numpy-broadcasting-ufunc", title: "NumPy: broadcasting, ufuncs and vectorized mathematical functions",
    summary: "Apply elementwise mathematical operations and understand shapes used for broadcasting.",
    explanation: "A ufunc applies an operation elementwise and supports vectors, matrices and higher arrays. Broadcasting compares shape axes from the right. np.add, np.multiply and operators call ufuncs. np.add.at and np.maximum.at provide in-place unbuffered special behavior. np.frompyfunc is slow and should not replace compiled ufuncs in numeric analysis.",
    language: "python",
    example: "x=np.array([[1],[2],[3]])\ny=np.array([10,20,30,40])\nprint((x+y).shape)\nprint(np.add(x,y))",
    output: "A (3,4) matrix. Trailing dimensions 1 and 4 broadcast.",
    tasks: [
      { level: "Easy", task: "Compare a scalar ufunc and operator.", check: "np.multiply(units,10) equals units*10.", hint: "Both produce the same shape.", solution: "u=df['units'].to_numpy()\nassert np.array_equal(np.multiply(u,10),u*10)\nprint(u*10)" },
      { level: "Medium", task: "Create a (12,1) units matrix and 3 discount factors.", check: "Output shape is (12,3).", hint: "np.array(...)[None] or reshape.", solution: "u=df['units'].to_numpy()[:,None]\nd=np.array([0.05,0.10,0.15])\nprint((u*d).shape)" },
      { level: "Hard", task: "Apply sin, exp and log to a 1-D grid.", check: "Arrays share shape and no Python loop is used.", hint: "Use np.sin, np.exp and np.log.", solution: "x=np.linspace(1,10,10)\nprint(np.sin(x).shape,np.exp(x).shape,np.log(x).shape)" },
      { level: "Professional", task: "Explain a broadcasting error by contrasting (3,4) and (3,).", check: "The explanation uses trailing shape dimensions.", hint: "Try reshape(3,1) if the intent is a column.", solution: "a=np.ones((3,4)); b=np.ones((3,))\nprint('b trailing shape 3 cannot broadcast against 4:',b.shape)\nprint('column shape:',b.reshape(3,1).shape)\nprint((a+b.reshape(3,1)).shape)" },
    ],
  },
  {
    id: "numpy-index-search-sort", title: "NumPy: advanced indexing, sorting, search and set operations",
    summary: "Select exact records, find positions and perform set-style joins without Python loops.",
    explanation: "Integer arrays select rows in arbitrary order and can duplicate positions. np.where returns indices for conditions. argmax and argmin return a flat or axis-specific position. sort and argsort reorder values and indices. np.unique finds sorted unique values and counts. np.intersect1d and np.setdiff1d compare arrays; np.isin is a membership mask.",
    language: "python",
    example: "u=df['units'].to_numpy()\nprint('positions >= 5:',np.where(u>=5)[0])\nprint('maximum position:',u.argmax())\nprint('sorted indices:',np.argsort(u))",
    output: "The exact positions depend on the CSV and are stable for this dataset.",
    tasks: [
      { level: "Easy", task: "Find row positions where units are at least five.", check: "np.where returns only matching positions.", hint: "np.where(units>=5)[0].", solution: "u=df['units'].to_numpy(); print(np.where(u>=5)[0])" },
      { level: "Medium", task: "Sort indices descending by unit price.", check: "argsort(...)[::-1] is a valid descending index order.", hint: "Do not call reverse on the price Series.", solution: "p=df['unit_price'].to_numpy(); order=np.argsort(p)[::-1]; print(order)" },
      { level: "Hard", task: "Compare South and West order IDs as sets.", check: "Union, intersection and difference are correct.", hint: "Use np.intersect1d and np.setdiff1d.", solution: "south=df.loc[df.region=='South','order_id'].to_numpy(); west=df.loc[df.region=='West','order_id'].to_numpy()\nprint(np.intersect1d(south,west)); print(np.setdiff1d(south,west))" },
      { level: "Professional", task: "Perform membership filtering and explain duplicate behavior.", check: "np.isin includes no duplicate source rows unless duplicates exist.", hint: "Pass the allowed product list.", solution: "allowed=np.array(['Lamp','Mug']); mask=np.isin(df['product'].to_numpy(),allowed)\nprint(df.loc[mask,['order_id','product']])" },
    ],
  },
  {
    id: "numpy-missing-masked", title: "NumPy: NaN, infinity, masked arrays and missing-value statistics",
    summary: "Detect, count and exclude nonfinite values without silently inventing data.",
    explanation: "NaN is not equal to itself. np.isnan detects it; np.isfinite detects both NaN and infinity. np.nanmean and related nan-functions ignore NaNs but should not hide an unexpected missing-data source. np.ma.MaskedArray masks observations while preserving the original values. Missingness must be repaired only through a documented business rule.",
    language: "python",
    example: "a=np.array([100,np.nan,200,np.inf])\nprint(np.isnan(a),np.isfinite(a))\nprint(np.nanmean(a))",
    output: "NaN and infinity are identified separately; nanmean is 150 for the finite numeric values in this example.",
    tasks: [
      { level: "Easy", task: "Detect NaN and infinity in a small array.", check: "Two nonfinite masks identify the missing values.", hint: "Use np.isnan and np.isinf.", solution: "a=np.array([100,np.nan,200,np.inf]); print(np.isnan(a)); print(np.isinf(a))" },
      { level: "Medium", task: "Ignore NaNs in mean and median calculations.", check: "Output is finite and missing count is reported.", hint: "Use np.isnan(a).sum(), nanmean and nanmedian.", solution: "a=np.array([100,np.nan,200,300.]); print(np.isnan(a).sum(),np.nanmean(a),np.nanmedian(a))" },
      { level: "Hard", task: "Replace NaNs safely with the nonmissing mean.", check: "No NaN remains and source array is not changed silently.", hint: "Create an np.array copy and fill with np.where.", solution: "a=np.array([100,np.nan,200]); repaired=a.copy(); repaired[np.isnan(repaired)]=np.nanmean(repaired)\nprint(repaired)" },
      { level: "Professional", task: "Create a masked array and explain why masking differs from replacement.", check: "The mask is preserved and no data value is invented.", hint: "np.ma.masked_invalid.", solution: "a=np.array([100,np.nan,200]); masked=np.ma.masked_invalid(a)\nprint(masked); print(masked.mean())" },
    ],
  },
  {
    id: "numpy-polynomials-fft", title: "NumPy: polynomials, root finding and Fourier analysis",
    summary: "Fit polynomial models, find roots and understand a simple FFT frequency spectrum.",
    explanation: "np.polyval evaluates coefficients in descending degree. np.polyfit is a least-squares fit and not guaranteed to be causal or robust. np.roots solves polynomial roots. np.fft.rfft calculates real-signal Fourier coefficients; FFT bins are frequencies in cycles per sample. Windowing and detrending can change spectral interpretation.",
    language: "python",
    example: "x=np.linspace(-2,2,9)\np=np.array([1,-1,0])\nprint(np.polyval(p,x))\nprint(np.roots(p))",
    output: "The polynomial x^2-x has roots 0 and 1.",
    tasks: [
      { level: "Easy", task: "Evaluate x^2-3x+2 over 0 through 4.", check: "The array has five values.", hint: "Polynomial coefficients are [1,-3,2].", solution: "x=np.arange(5); print(np.polyval([1,-3,2],x))" },
      { level: "Medium", task: "Find polynomial roots.", check: "np.roots([1,-3,2]) contains 1 and 2.", hint: "Roots may need sorting.", solution: "print(np.sort(np.roots([1,-3,2])))" },
      { level: "Hard", task: "Fit a quadratic to exactly represented data.", check: "The fitted coefficients should approximate [1,0,-1].", hint: "Use polyfit(x,y,2).", solution: "x=np.arange(-3,4); y=x*x-1\nprint(np.polyfit(x,y,2))" },
      { level: "Professional", task: "Calculate a sine FFT frequency peak.", check: "The strongest non-DC bin is near 5 cycles per 128 samples.", hint: "Use rfft and ignore magnitude index 0.", solution: "n=128; t=np.arange(n); y=np.sin(2*np.pi*5*t/n)\ns=np.abs(np.fft.rfft(y)); s[0]=0\nprint(np.argmax(s))" },
    ],
  },
  {
    id: "numpy-file-io-performance", title: "NumPy: file I/O, structured data and performance",
    summary: "Save arrays reproducibly, inspect file formats and reduce avoidable NumPy memory or loop costs.",
    explanation: "np.save writes one NumPy .npy file; np.savez bundles named arrays. np.loadtxt and np.genfromtxt read text tables, while pandas is usually clearer for labelled CSV. np.memmap maps a large binary file. Use contiguous arrays for predictable layout and benchmark with timeit, not intuition. Elementwise vectorization is fast compared with Python loops for NumPy numeric work, but high-complexity operations require algorithm analysis.",
    language: "python",
    example: "a=df['units'].to_numpy()\nnp.save('units.npy',a)\nloaded=np.load('units.npy')\nprint(np.array_equal(a,loaded))",
    output: "True. The exact file is written in the notebook working directory.",
    tasks: [
      { level: "Easy", task: "Save and reload the units array.", check: "np.array_equal is True.", hint: "np.save and np.load.", solution: "u=df['units'].to_numpy(); np.save('units.npy',u)\nprint(np.array_equal(u,np.load('units.npy')))" },
      { level: "Medium", task: "Bundle units and prices in a named npz file.", check: "The archive exposes units and prices keys.", hint: "np.savez('sales.npz',units=u,prices=p).", solution: "np.savez('sales.npz',units=df.units.to_numpy(),prices=df.unit_price.to_numpy())\nwith np.load('sales.npz') as z: print(z.files,z['units'].shape)" },
      { level: "Hard", task: "Compare Python-loop and vectorized sums.", check: "Both totals equal 4950 gross revenue.", hint: "Use timeit if installed; compare correctness first.", solution: "u=df.units.to_numpy(); p=df.unit_price.to_numpy()\nloop=sum(int(ui)*int(pi) for ui,pi in zip(u,p,strict=True))\nvector=(u*p).sum()\nassert loop==vector==4950\nprint(loop,vector)" },
      { level: "Professional", task: "Document a memory-efficient batch workflow.", check: "Array shape and nbytes are printed; no full copy is claimed unnecessarily.", hint: "Print flags.c_contiguous and nbytes.", solution: "a=df[['units','unit_price']].to_numpy()\nprint(a.shape,a.nbytes,a.flags.c_contiguous)\nnp.save('sales-matrix.npy',a)" },
    ],
  },
  {
    id: "numpy-function-practice-bank",
    title: "NumPy: function-by-function solved and unsolved practice",
    summary: "Practise every core NumPy function with five solved demonstrations and ten unsolved exercises.",
    explanation: "This function atlas separates functions from lessons. For every named NumPy function, attempt the five worked demonstrations and then complete the ten independent exercises. Every answer must include the returned type, shape and a success assertion.",
    language: "python",
    example: "units=df['units'].to_numpy()\nprint(units.shape)\nprint(units.sum())",
    output: "Each function entry prints a result and documents its shape, dtype or return contract.",
    tasks: [],
  },
  {
    id: "pandas-load-clean-validate", title: "pandas foundations: loading, selecting and validating data",
    summary: "Read a CSV, inspect types, select rows and repair a controlled dirty copy without silently changing the original.",
    explanation: "A DataFrame has labelled columns and an index. Use head(), info() and shape before analysis. loc selects labels and masks; iloc selects positions. Missing values are not zeros: choose a repair only when the business rule permits it. Use a new DataFrame for cleaning experiments. Drop duplicates on the business key, not every repeated value. Avoid chained assignment; use .loc or .assign and retain a raw copy.",
    language: "python", example: "print(raw.shape)\nprint(raw['order_id'].is_unique)\nprint(raw.isna().sum().sum())", output: "(12, 7), True, 0. The source CSV is clean; dirty-data exercises deliberately create a copy.",
    tasks: [
      { level: "Easy", task: "Select order_id and product for the first three rows.", check: "Three rows: Notebook, Pen, Lamp; two columns.", hint: "Column-list selection followed by head(3).", solution: "print(raw[['order_id','product']].head(3))" },
      { level: "Medium", task: "Filter South orders with at least two units.", check: "Order ids [2,5,11].", hint: "Combine masks with & and parenthesise each comparison.", solution: "result=raw.loc[(raw['region']=='South') & (raw['units']>=2)]\nassert result['order_id'].tolist()==[2,5,11]" },
      { level: "Hard", task: "Repair a duplicated row and a missing region in a dirty copy.", check: "12 unique orders, no missing region; the deliberately missing value is labelled Unknown, not guessed.", hint: "Concatenate the first row; blank row 0's region; fill then deduplicate on order_id.", solution: "dirty=pd.concat([raw,raw.iloc[[0]]],ignore_index=True)\ndirty.loc[0,'region']=None\nclean=dirty.assign(region=dirty['region'].fillna('Unknown')).drop_duplicates('order_id',keep='first')\nassert len(clean)==12 and clean['order_id'].is_unique\nassert clean['region'].isna().sum()==0" },
      { level: "Professional", task: "Write a data-quality gate before revenue reporting.", check: "Reject duplicate ids, nonpositive units/prices, invalid returns, missing dates. All checks pass on raw.", hint: "Assert the input contract rather than deleting problematic rows silently.", solution: "assert raw['order_id'].is_unique\nassert raw[['order_id','date','region','product','units','unit_price','returned']].notna().all().all()\nassert raw['units'].gt(0).all() and raw['unit_price'].gt(0).all()\nassert raw['returned'].isin([0,1]).all()\nassert pd.api.types.is_datetime64_any_dtype(raw['date'])" },
    ],
  },
  {
    id: "pandas-group-merge-time", title: "pandas applied: groupby, joins, pivots and time series",
    summary: "Turn row-level sales into reconciled regional and monthly reports, validating joins before they duplicate revenue.",
    explanation: "groupby sets the result grain. agg names the metrics; pivot_table reshapes summaries. merge(validate='many_to_one') catches duplicate lookup keys before they multiply facts. Use indicator=True to inspect unmatched rows. Resample requires a datetime index. For monthly reporting, to_period('M') makes a readable year-month key and avoids reliance on a changing month-end alias. Reconcile every report back to 4450 net revenue.",
    language: "python", example: "regional=net.groupby('region',as_index=False).agg(revenue=('revenue','sum'))\nprint(regional.sort_values('region').to_string(index=False))", output: "North 1350, South 1700, West 1400. Total 4450.",
    tasks: [
      { level: "Easy", task: "Summarise net revenue by product.", check: "Lamp 2400, Mug 750, Notebook 900, Pen 400.", hint: "Group the net DataFrame, not raw or df.", solution: "product=net.groupby('product')['revenue'].sum().sort_index()\nprint(product)\nassert product.sum()==4450" },
      { level: "Medium", task: "Create month-by-region net revenue table.", check: "January 1100, February 1550, March 1800; grand total 4450.", hint: "Add month with dt.to_period and pivot_table with fill_value=0.", solution: "monthly=net.assign(month=net['date'].dt.to_period('M').astype(str))\npivot=monthly.pivot_table(index='month',columns='region',values='revenue',aggfunc='sum',fill_value=0)\nprint(pivot)\nassert pivot.sum(axis=1).tolist()==[1100,1550,1800]" },
      { level: "Hard", task: "Attach product categories without multiplying order rows.", check: "11 net rows remain and total is 4450; every product matches.", hint: "One lookup row per product; merge with many_to_one validation and indicator.", solution: "lookup=pd.DataFrame({'product':['Notebook','Pen','Lamp','Mug'],'category':['Stationery','Stationery','Electronics','Home']})\njoined=net.merge(lookup,on='product',how='left',validate='many_to_one',indicator=True)\nassert len(joined)==11 and joined['revenue'].sum()==4450\nassert joined['_merge'].eq('both').all()" },
      { level: "Professional", task: "Export a finance-ready monthly table and reconcile returns.", check: "Gross 4950 minus returned 500 equals net 4450. Export monthly-revenue.csv and document INR and full-order exclusion.", hint: "Make a named monthly Series and use index=False for the CSV.", solution: "assert df['revenue'].sum()-df.loc[df['returned'].eq(1),'revenue'].sum()==net['revenue'].sum()==4450\nreport=net.assign(month=net['date'].dt.to_period('M').astype(str)).groupby('month',as_index=False).agg(net_revenue_inr=('revenue','sum'))\nreport.to_csv('monthly-revenue.csv',index=False)\nprint(report)" },
    ],
  },
  {
    id: "matplotlib-chart-foundations", title: "Matplotlib foundations: figures, axes and honest charts",
    summary: "Create labelled bar, line and scatter charts using the explicit Figure/Axes API.",
    explanation: "A Figure is the canvas; an Axes is one plot. plt.subplots returns both. Use bars for category totals, lines for ordered time and scatter for relationships. A bar chart should normally start at zero so bar length reflects magnitude. Label the metric, unit and net-sales definition. Always aggregate before plotting a business total; plotting individual transactions is a different question. Save the figure before show() in portable scripts.",
    language: "python", example: "regional=net.groupby('region')['revenue'].sum().sort_values()\nfig,ax=plt.subplots(figsize=(6,4))\nax.barh(regional.index,regional.values,color='#1d4ed8')\nax.set(xlabel='Net revenue (INR)',title='Regional net sales — returns excluded')\nfig.tight_layout()\nfig.savefig('regional-sales.png',dpi=150)\nplt.show()", output: "A horizontal bar chart: West 1400, North 1350, South 1700, labelled in INR.",
    tasks: [
      { level: "Easy", task: "Plot net product revenue as bars.", check: "Four labelled bars, INR y-axis, zero baseline; Lamp highest at 2400.", hint: "Start from groupby product revenue, then use ax.bar.", solution: "s=net.groupby('product')['revenue'].sum()\nfig,ax=plt.subplots(figsize=(6,4)); ax.bar(s.index,s.values)\nax.set(ylabel='Net revenue (INR)',title='Net sales by product'); ax.set_ylim(bottom=0)\nfig.tight_layout(); plt.show()" },
      { level: "Medium", task: "Plot monthly net sales as an ordered line.", check: "Three points: 1100,1550,1800; dates sorted; markers and INR label.", hint: "Group by period before converting labels to strings.", solution: "s=net.groupby(net['date'].dt.to_period('M'))['revenue'].sum().sort_index()\nfig,ax=plt.subplots(); ax.plot(s.index.astype(str),s.values,marker='o')\nax.set(xlabel='Month',ylabel='Net revenue (INR)',title='Monthly net sales'); fig.tight_layout(); plt.show()" },
      { level: "Hard", task: "Show units versus order revenue and explain the limitation.", check: "11 dots; both axes labelled; note that price differences confound a simple units/revenue interpretation.", hint: "Plot one point per net order; do not infer causation.", solution: "fig,ax=plt.subplots(); ax.scatter(net['units'],net['revenue'])\nax.set(xlabel='Units per order',ylabel='Order revenue (INR)',title='Order size and revenue'); fig.tight_layout(); plt.show()\nprint('Higher units do not necessarily imply higher revenue: product prices differ.')" },
      { level: "Professional", task: "Deliver an accessible chart with a text alternative.", check: "PNG saved; exact values also exported to CSV; one limitation sentence; no reliance on colour alone.", hint: "Add direct value labels with bar_label, then export the source series.", solution: "s=net.groupby('region')['revenue'].sum().sort_values()\nfig,ax=plt.subplots(figsize=(6,4)); bars=ax.barh(s.index,s.values,color='#1d4ed8'); ax.bar_label(bars,padding=3)\nax.set(xlabel='Net revenue (INR)',title='Net sales by region; returns excluded'); ax.margins(x=0.2)\nfig.tight_layout(); fig.savefig('regional-accessible.png',dpi=150); plt.close(fig)\ns.rename('net_revenue_inr').to_csv('regional-accessible.csv')" },
    ],
  },
  {
    id: "matplotlib-report-layout", title: "Matplotlib professional layouts, annotations and export",
    summary: "Compose consistent multi-panel reports, annotate findings and export a reproducible chart pack.",
    explanation: "A dashboard must answer a small set of questions rather than fit every possible chart. Use a shared definition of revenue across panels. fig.subplots or plt.subplots builds a grid of Axes; do not accidentally plot onto the wrong active axes. constrained_layout helps avoid overlapping labels. Export raster PNG for convenient sharing and vector SVG for scalable artwork. Put the date range and metric definition in the report itself, and close figures in batch scripts.",
    language: "python", example: "fig,axes=plt.subplots(1,2,figsize=(10,4),layout='constrained')\nr=net.groupby('region')['revenue'].sum(); axes[0].bar(r.index,r.values)\np=net.groupby('product')['revenue'].sum(); axes[1].barh(p.index,p.values)\naxes[0].set(title='Region',ylabel='INR'); axes[1].set(title='Product',xlabel='INR')\nfig.suptitle('Q1 2026 net sales — full-order returns excluded')\nfig.savefig('sales-report.svg'); plt.close(fig)", output: "Two panels sharing the same 4450 INR total, saved as sales-report.svg.",
    tasks: [
      { level: "Easy", task: "Set a reusable chart style without editing global settings permanently.", check: "Style only applies inside the context; title and labels remain readable.", hint: "Use plt.rc_context with a font.size setting.", solution: "with plt.rc_context({'font.size':12}):\n    fig,ax=plt.subplots(); ax.plot([1,2,3],[1100,1550,1800],marker='o'); ax.set(xlabel='Month number',ylabel='INR',title='Monthly net revenue'); fig.tight_layout(); plt.close(fig)" },
      { level: "Medium", task: "Annotate the highest-revenue month.", check: "March 1800 highlighted with text; arrow does not obscure the point.", hint: "Use ax.annotate with offset points for text placement.", solution: "fig,ax=plt.subplots(); ax.plot([1,2,3],[1100,1550,1800],marker='o')\nax.annotate('March: INR 1800',xy=(3,1800),xytext=(-100,-30),textcoords='offset points',arrowprops={'arrowstyle':'->'})\nax.set(xlabel='Month number',ylabel='Net revenue (INR)'); fig.tight_layout(); plt.show()" },
      { level: "Hard", task: "Build a two-panel monthly revenue and units report.", check: "Revenue and units use separate labelled axes, not an unexplained dual axis; totals reconcile to net data.", hint: "Use a 2×1 subplot grid and group both metrics together.", solution: "m=net.groupby(net['date'].dt.to_period('M')).agg(revenue=('revenue','sum'),units=('units','sum'))\nfig,axes=plt.subplots(2,1,figsize=(7,6),layout='constrained')\naxes[0].plot(m.index.astype(str),m['revenue'],marker='o'); axes[0].set_ylabel('INR')\naxes[1].bar(m.index.astype(str),m['units']); axes[1].set_ylabel('Units')\nfig.suptitle('Monthly net sales'); plt.show()" },
      { level: "Professional", task: "Export a repeatable chart pack.", check: "Both PNG and SVG exist, data export accompanies them, all figures closed and metric definition recorded.", hint: "Use the same Figure object for both exports; no screenshot cropping.", solution: "s=net.groupby('product')['revenue'].sum()\nfig,ax=plt.subplots(figsize=(7,4),layout='constrained'); ax.barh(s.index,s.values); ax.set(xlabel='Net revenue (INR)',title='Q1 2026 product sales; returns excluded')\nfor ext in ['png','svg']: fig.savefig('product-report.'+ext,dpi=150)\nplt.close(fig); s.rename('net_revenue_inr').to_csv('product-report.csv')" },
    ],
  },
  {
    id: "seaborn-distributions-categories", title: "seaborn foundations: distributions and category comparisons",
    summary: "Use tidy DataFrames with histplot, scatterplot and boxplot while distinguishing transactions from aggregates.",
    explanation: "seaborn builds statistical plots on Matplotlib and works with column names in a tidy DataFrame. histplot shows the distribution of observations; boxplot summarises median and spread. A barplot defaults to a statistical estimator rather than summing raw transactions: pre-aggregate totals when reporting revenue and disable error bars for that deterministic summary. Twelve rows are not enough to make strong population claims; show counts and avoid treating a smoothed curve as certainty.",
    language: "python", example: "fig,ax=plt.subplots(figsize=(6,4))\nsns.histplot(data=net,x='revenue',bins=5,ax=ax)\nax.set(xlabel='Order revenue (INR)',ylabel='Order count',title='Distribution of 11 non-returned orders')\nfig.tight_layout(); plt.show()", output: "A five-bin histogram of 11 net orders. This is order revenue, not regional total revenue.",
    tasks: [
      { level: "Easy", task: "Plot the distribution of units per order.", check: "11 observations, discrete count axis, clear title.", hint: "Use histplot(discrete=True) on units.", solution: "fig,ax=plt.subplots(); sns.histplot(data=net,x='units',discrete=True,ax=ax); ax.set(title='Units in non-returned orders',ylabel='Orders'); plt.show()" },
      { level: "Medium", task: "Compare order-revenue distributions by region.", check: "Three boxes with counts North 4, South 4, West 3 noted; no claim of statistical significance.", hint: "Use boxplot and print group sizes beside the chart.", solution: "fig,ax=plt.subplots(); sns.boxplot(data=net,x='region',y='revenue',order=['North','South','West'],ax=ax); ax.set_ylabel('Order revenue (INR)'); plt.show()\nprint(net.groupby('region').size())" },
      { level: "Hard", task: "Plot regional totals without accidentally showing mean order value.", check: "1350,1700,1400, not regional means; no misleading error bars.", hint: "Pre-aggregate with groupby, then use errorbar=None.", solution: "summary=net.groupby('region',as_index=False)['revenue'].sum()\nfig,ax=plt.subplots(); sns.barplot(data=summary,x='region',y='revenue',errorbar=None,ax=ax); ax.set_ylabel('Net revenue (INR)'); plt.show()" },
      { level: "Professional", task: "Explain estimator choice in a stakeholder comparison.", check: "A table shows total, mean and count per region; report explains that they answer different questions.", hint: "Named agg gives all three metrics without changing input data.", solution: "summary=net.groupby('region').agg(total=('revenue','sum'),mean_order=('revenue','mean'),orders=('order_id','count'))\nprint(summary)\nprint('Total measures contribution; mean measures typical order value; count measures activity. Small groups limit inference.')" },
    ],
  },
  {
    id: "seaborn-facets-correlation", title: "seaborn applied: faceting, correlation and honest EDA",
    summary: "Separate groups with facets, inspect correlations and write cautious exploratory conclusions.",
    explanation: "relplot returns a FacetGrid, not a single Axes; save with the grid's savefig and close grid.figure. Facets keep scales comparable across groups. Correlation measures linear association, not causality, and including a derived column such as revenue alongside units and price creates a partly mechanical relationship. Only correlate numeric columns you deliberately chose. Missing values and small samples can alter correlations dramatically.",
    language: "python", example: "corr=net[['units','unit_price','revenue']].corr()\nfig,ax=plt.subplots(); sns.heatmap(corr,vmin=-1,vmax=1,center=0,annot=True,cmap='vlag',ax=ax)\nax.set_title('Exploratory correlations — n=11, not causal'); fig.tight_layout(); plt.show()", output: "A labelled 3×3 symmetric matrix with diagonal 1. Revenue is derived from units and price; interpretation must mention this.",
    tasks: [
      { level: "Easy", task: "Check the correlation matrix dimensions and diagonal.", check: "Shape (3,3), diagonal all 1.", hint: "Choose numeric columns explicitly and use np.diag.", solution: "corr=net[['units','unit_price','revenue']].corr()\nassert corr.shape==(3,3) and np.allclose(np.diag(corr),1)" },
      { level: "Medium", task: "Separate units/revenue scatterplots by region.", check: "Three labelled panels, identical units, total 11 observations.", hint: "relplot with col='region' and col_wrap=3.", solution: "g=sns.relplot(data=net,x='units',y='revenue',col='region',col_wrap=3,height=3)\ng.set_axis_labels('Units','Order revenue (INR)'); g.savefig('region-facets.png'); plt.close(g.figure)" },
      { level: "Hard", task: "Overlay the observations on category summaries.", check: "All 11 dots remain visible; chart shows small sample sizes, not just boxes.", hint: "Use boxplot then stripplot on the same Axes with jitter=False.", solution: "fig,ax=plt.subplots(); sns.boxplot(data=net,x='region',y='revenue',ax=ax); sns.stripplot(data=net,x='region',y='revenue',jitter=False,color='black',ax=ax)\nax.set(title='Small sample: inspect individual orders',ylabel='Order revenue (INR)'); plt.show()" },
      { level: "Professional", task: "Deliver an exploratory analysis without causal overclaiming.", check: "Include counts, one facet chart, one correlation table and two limitations: n=11 and derived revenue.", hint: "Write a conclusion that distinguishes observation from explanation.", solution: "print(net.groupby('region').size())\nnet[['units','unit_price','revenue']].corr().to_csv('eda-correlation.csv')\nprint('Observation: South contributes the most net revenue in this sample. Limitation: only 11 non-returned orders; revenue is mechanically derived from units and price. No causal conclusion follows.')" },
    ],
  },
  {
    id: "plotly-interactive-foundations", title: "Plotly foundations: interactive charts and useful hover data",
    summary: "Build interactive bar, scatter and line charts with deliberate hover fields and export them without a hosted account.",
    explanation: "Plotly Express produces a Figure from a DataFrame. Define x, y, colour and hover fields deliberately: interactive does not mean understandable. Aggregate revenue before a business-total bar chart. update_layout sets titles and legend labels. write_html(include_plotlyjs=True) creates a larger self-contained file that works offline; using 'cdn' reduces file size but requires internet. These labs use local HTML and do not require Dash, an API key or a hosting service.",
    language: "python", example: "summary=net.groupby('region',as_index=False)['revenue'].sum()\nfig=px.bar(summary,x='region',y='revenue',text='revenue',labels={'revenue':'Net revenue (INR)'},title='Regional net sales; returns excluded')\nfig.write_html('regional-interactive.html',include_plotlyjs=True)\nfig.show()", output: "Three interactive bars with totals 1350,1700,1400 and a standalone HTML file.",
    tasks: [
      { level: "Easy", task: "Create a product revenue bar chart.", check: "Four bars, Lamp 2400, labelled INR.", hint: "Use the same groupby product summary as the pandas lesson.", solution: "summary=net.groupby('product',as_index=False)['revenue'].sum()\nfig=px.bar(summary,x='product',y='revenue',labels={'revenue':'Net revenue (INR)'},title='Product net sales'); fig.show()" },
      { level: "Medium", task: "Include order id, product and region in scatter hover.", check: "11 points; hovering identifies an order without exposing any personal data.", hint: "Pass hover_data as a column list.", solution: "fig=px.scatter(net,x='units',y='revenue',color='region',hover_data=['order_id','product'],labels={'revenue':'Order revenue (INR)'},title='Order units and revenue'); fig.show()" },
      { level: "Hard", task: "Plot sorted monthly net revenue with custom labels.", check: "1100,1550,1800 in chronological order with markers; month labels preserved.", hint: "Create a month string after dt.to_period and sort before px.line.", solution: "m=net.assign(month=net['date'].dt.to_period('M').astype(str)).groupby('month',as_index=False)['revenue'].sum().sort_values('month')\nfig=px.line(m,x='month',y='revenue',markers=True,labels={'revenue':'Net revenue (INR)'},title='Monthly net sales'); fig.show()" },
      { level: "Professional", task: "Deliver an offline interactive report plus a data alternative.", check: "HTML includes plotly.js, CSV reconciles to 4450, file opens without a hosted account. State that embedding JS makes the file larger.", hint: "write_html with include_plotlyjs=True; export the same summary.", solution: "s=net.groupby('region',as_index=False)['revenue'].sum()\nfig=px.bar(s,x='region',y='revenue',text='revenue',title='Q1 2026 net revenue (INR); returns excluded')\nfig.write_html('offline-sales.html',include_plotlyjs=True,full_html=True)\ns.to_csv('offline-sales-data.csv',index=False)\nassert s['revenue'].sum()==4450" },
    ],
  },
  {
    id: "plotly-professional-dashboard", title: "Plotly professional workflow: subplots and an analytical handoff",
    summary: "Compose an offline two-panel sales report with definitions, source data and a clear business conclusion.",
    explanation: "Use graph_objects when you need explicit trace and subplot control. make_subplots assigns traces to numbered rows and columns. Give each axis its own units and avoid unexplained dual axes. Responsiveness is about the figure container too: avoid fixed layout widths and test exported HTML where you will share it. HTML charts need a text or CSV alternative; a colour-only legend is not sufficient communication. A professional handoff includes the data contract, code and caveats, not just the chart.",
    language: "python", example: "from plotly.subplots import make_subplots\nimport plotly.graph_objects as go\nr=net.groupby('region')['revenue'].sum()\np=net.groupby('product')['revenue'].sum()\nfig=make_subplots(rows=1,cols=2,subplot_titles=['Region','Product'])\nfig.add_trace(go.Bar(x=r.index,y=r.values,name='Region',text=r.values,textposition='auto'),row=1,col=1)\nfig.add_trace(go.Bar(x=p.index,y=p.values,name='Product',text=p.values,textposition='auto'),row=1,col=2)\nfig.update_yaxes(title_text='Net revenue (INR)')\nfig.update_layout(title='Q1 2026 — returns excluded',showlegend=False,autosize=True)\nfig.write_html('sales-dashboard.html',include_plotlyjs=True,config={'responsive':True})", output: "An offline HTML report with region and product panels. Each panel reconciles independently to 4450; adding both totals would double-count revenue.",
    tasks: [
      { level: "Easy", task: "Prepare separate region and product summaries.", check: "3 regions and 4 products; each total is 4450.", hint: "These are two views of the same data, not additive tables.", solution: "r=net.groupby('region')['revenue'].sum(); p=net.groupby('product')['revenue'].sum()\nassert len(r)==3 and len(p)==4 and r.sum()==p.sum()==4450" },
      { level: "Medium", task: "Add two explicitly located traces to a subplot figure.", check: "2 traces, region on left, product on right, both axes labelled INR.", hint: "Use make_subplots, add_trace(row=1,col=...) and update_yaxes.", solution: "from plotly.subplots import make_subplots\nimport plotly.graph_objects as go\nr=net.groupby('region')['revenue'].sum(); p=net.groupby('product')['revenue'].sum()\nfig=make_subplots(rows=1,cols=2,subplot_titles=['Region','Product'])\nfig.add_trace(go.Bar(x=r.index,y=r.values),row=1,col=1)\nfig.add_trace(go.Bar(x=p.index,y=p.values),row=1,col=2)\nfig.update_yaxes(title_text='Net revenue (INR)'); assert len(fig.data)==2" },
      { level: "Hard", task: "Create a compact mobile-friendly alternative to the wide report.", check: "One chart per row rather than squeezing two side by side; no fixed width; keep all labels.", hint: "Use a 2×1 subplot grid and set responsive=True in the exported config.", solution: "from plotly.subplots import make_subplots\nimport plotly.graph_objects as go\nr=net.groupby('region')['revenue'].sum(); p=net.groupby('product')['revenue'].sum()\nfig=make_subplots(rows=2,cols=1,subplot_titles=['Region','Product'])\nfig.add_trace(go.Bar(x=r.index,y=r.values),row=1,col=1); fig.add_trace(go.Bar(x=p.index,y=p.values),row=2,col=1)\nfig.update_yaxes(title_text='Net revenue (INR)'); fig.update_layout(height=700,showlegend=False,autosize=True)\nfig.write_html('sales-mobile.html',include_plotlyjs=True,config={'responsive':True})" },
      { level: "Professional", task: "Package a complete sales-analysis handoff.", check: "Notebook runs top-to-bottom; includes CSV, offline chart, source filename, net rule, 4450 reconciliation and limitations. State that South leads region revenue and Lamp leads product revenue, without causal claims.", hint: "Check every table against net, then write a short report distinguishing evidence from recommendation.", solution: "assert len(raw)==12 and len(net)==11 and net['revenue'].sum()==4450\nnet.to_csv('analysis-source.csv',index=False)\nsummary='Q1 2026 sample: net revenue INR 4450, excluding one fully returned order. South leads regional revenue (1700); Lamp leads products (2400). Only 11 non-returned orders; no causal or population claim. Review a larger date range before making inventory decisions.'\nfrom pathlib import Path\nPath('analysis-readme.txt').write_text(summary,encoding='utf-8')\nprint(summary)" },
    ],
  },
];

export const DATA_SCIENCE_LAB_MODULES: Module[] = [
  { name: "NumPy", start: 0, count: 21, url: "https://numpy.org/doc/stable/user/absolute_beginners.html" },
  { name: "pandas", start: 21, count: 2, url: "https://pandas.pydata.org/docs/getting_started/intro_tutorials/" },
  { name: "Matplotlib", start: 23, count: 2, url: "https://matplotlib.org/stable/tutorials/" },
  { name: "seaborn", start: 25, count: 2, url: "https://seaborn.pydata.org/tutorial.html" },
  { name: "Plotly", start: 27, count: 2, url: "https://plotly.com/python/getting-started/" },
].map(({name,start,count,url}) => ({
  id: `workshop-${name.toLowerCase()}`,
  title: `${name}: foundations to professional practice`,
  description: `${count} focused ${name} lessons with ${count * 4} guided assignments, line-by-line code explanations, interview Q&As and a shared downloadable dataset.`,
  lessons: labs.slice(start,start+count).map((lab) => {
    const enrichment = NUMPY_LAB_ENRICHMENTS[lab.id];
    const practice = NUMPY_CHALLENGES[lab.id];
    const merged: SkillLab = {
      ...lab,
      ...enrichment,
      practice: practice ?? lab.practice,
    };
    return skillLesson(merged, setup+`\n\n[Official ${name} documentation](${url})`);
  }),
}));
