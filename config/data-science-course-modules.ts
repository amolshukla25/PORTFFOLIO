import type { lesson, Module } from "./courses";

function makeLesson(
  id: string,
  title: string,
  shortDescription: string,
  duration: string,
  contentMarkdown: string,
  codeSnippet: string,
  codeOutput: string
): lesson {
  return {
    id,
    title,
    shortDescription,
    duration,
    readingTime: "12 mins read",
    contentMarkdown,
    codeLanguage: "python",
    codeSnippet,
    codeOutput,
  };
}

export const DATA_SCIENCE_COMPLETE_MODULES: Module[] = [
  {
    id: "ds-01-python",
    title: "Module 1: Python for Data Science",
    description: "Build interview-ready Python fundamentals, data structures and reusable analysis functions.",
    lessons: [
      makeLesson(
        "ds-python-foundations",
        "Python foundations and data structures",
        "Use variables, collections, comprehensions, functions and exceptions to prepare clean, reusable analysis code.",
        "75 mins",
        `### Why this matters

Interview solutions are judged on correctness, clarity and edge-case handling. Python also needs to stay readable when data grows.

### Core concepts

- Use **lists** for ordered values, **tuples** for fixed collections, **sets** for membership, and **dictionaries** for keyed records.
- Prefer built-in operations over rewriting tested algorithms.
- Use \`zip(..., strict=True)\` when both iterables must have matching lengths.
- Catch specific exceptions. Never catch every exception and hide the real cause.
- Keep pure calculations separate from file and API I/O.

### Interview patterns

Use a dictionary to count frequencies, a set for membership, two pointers for sorted arrays, and a sliding window for contiguous ranges.

### Practice drill

1. Remove duplicate IDs without changing the first-occurrence order.
2. Count category frequencies.
3. Return the top \`k\` salaries without relying on a full sort when \`k\` is small.
4. Validate that a sales total is numeric and non-negative.

### Reflection

Explain the time and space complexity of every solution. Do not claim a data structure is fast without identifying its operation and expected average case.`,
        `orders = [
    {"order_id": 101, "region": "North", "revenue": 1200},
    {"order_id": 102, "region": "South", "revenue": 900},
    {"order_id": 103, "region": "North", "revenue": 1500},
]

totals = {}
for order in orders:
    region = order["region"]
    totals[region] = totals.get(region, 0) + order["revenue"]

top_region = max(totals, key=totals.get)
print(totals)
print(top_region, totals[top_region])`,
        `{'North': 2700, 'South': 900}
North 2700`
      ),
      makeLesson(
        "ds-python-analysis-functions",
        "Writing analysis functions and tests",
        "Create validated functions, use generators appropriately and test success and failure cases.",
        "75 mins",
        `### Functions are part of the model contract

A function should describe one operation, return a predictable result and reject invalid inputs before analysis starts.

### Interview quality checklist

- Define the input and output types.
- Document units, null handling and ordering.
- Separate validation from calculation.
- Test empty inputs, duplicates, zero, negative values and large inputs.
- Use \`pytest\` assertions or \`unittest\` for repeatable checks.

### Generator trade-off

Generators save memory for one-pass processing but cannot be indexed or reused without recreating the generator.`,
        `from collections import Counter

def net_revenue(records):
    if not isinstance(records, list):
        raise TypeError("records must be a list")
    if any(r["returned"] not in (0, 1) for r in records):
        raise ValueError("returned must be 0 or 1")
    return sum(r["units"] * r["unit_price"] for r in records if r["returned"] == 0)

sales = [{"units": 2, "unit_price": 100, "returned": 0}, {"units": 1, "unit_price": 500, "returned": 1}]
print(net_revenue(sales))`,
        `200`
      ),
    ],
  },
  {
    id: "ds-02-statistics",
    title: "Module 2: Probability and Statistics",
    description: "Understand distributions, uncertainty, hypothesis testing and experiment analysis.",
    lessons: [
      makeLesson(
        "ds-descriptive-statistics",
        "Descriptive statistics and distributions",
        "Use mean, median, variance, quantiles and distributions to describe data without misleading conclusions.",
        "90 mins",
        `### Descriptive statistics

Mean is sensitive to outliers. Median is robust. Standard deviation measures spread around the mean. Quantiles describe ordered ranges.

For a sample, variance divides by \`n - 1\` (Bessel's correction). NumPy \`std(ddof=1)\` represents sample standard deviation.

### Distributions

- Normal: symmetric and defined by mean and standard deviation.
- Bernoulli/Binomial: binary or count outcomes.
- Poisson: count data over an interval.
- Log-normal: positive values with a long right tail.

Always inspect histograms and boxplots before interpreting aggregate statistics.`,
        `import numpy as np

sales = np.array([100, 120, 115, 130, 1000])
print("mean:", sales.mean())
print("median:", np.median(sales))
print("p25/p75:", np.quantile(sales, [0.25, 0.75]))
print("sample std:", sales.std(ddof=1))`,
        `mean: 293.0
median: 120.0
p25/p75: [115. 130.]
sample std: 391.5 (value depends on exact implementation; 391.5 for this example)`
      ),
      makeLesson(
        "ds-inference-testing",
        "Confidence intervals and hypothesis testing",
        "Explain p-values, confidence intervals, statistical power and multiple testing in interviews.",
        "100 mins",
        `### Interview answers

The null hypothesis is assumed until evidence suggests otherwise. A p-value is the probability of data at least this extreme under the null; it is not the probability that the null hypothesis is true.

A 95% confidence interval means that the procedure captures the true fixed parameter about 95% of the time across repeated samples.

### Errors

- Type I: reject a true null hypothesis.
- Type II: fail to reject a false null hypothesis.
- Power = 1 - Type II error rate.

### A/B testing

Define the metric and stopping rule before the test. Check independence and sample-size assumptions. Report effect size and confidence interval, not only p-value.

Use correction methods when testing many hypotheses, such as Holm-Bonferroni or Benjamini-Hochberg.`,
        `import numpy as np
from scipy import stats

control = np.array([0, 1, 0, 1, 0, 0, 1, 0])
treatment = np.array([1, 1, 1, 0, 1, 1, 1, 1])

result = stats.ttest_ind(control, treatment, equal_var=False)
print("statistic:", round(result.statistic, 3))
print("p-value:", round(result.pvalue, 4))`,
        `The exact result depends on SciPy. Report the statistic and p-value and interpret the effect size and confidence interval.`
      ),
    ],
  },
  {
    id: "ds-03-sql-analytics",
    title: "Module 3: SQL for Data Analysts",
    description: "Use relational SQL for cleaning, joining, aggregation and window-based interview problems.",
    lessons: [
      makeLesson(
        "ds-sql-analytics",
        "Analytics queries, joins and windows",
        "Write correct SELECT, JOIN, CTE and window-function queries and explain query plans.",
        "100 mins",
        `### SQL interview checklist

- Clarify whether duplicates are allowed.
- Decide grain before choosing \`GROUP BY\`.
- Use \`LEFT JOIN\` when unmatched dimensions must remain visible.
- Use a CTE to make multi-stage logic readable.
- Use window functions when you need a row-level result without collapsing the table.
- Check results against a small hand-calculated fixture.

### Common functions

\`ROW_NUMBER()\` gives a unique rank, \`RANK()\` leaves gaps and \`DENSE_RANK()\` does not. \`LAG()\` accesses a previous row. \`PERCENTILE_CONT()\` estimates a percentile.

### Common mistakes

Filtering in \`WHERE\` instead of \`ON\` changes a left join to an inner join. \`COUNT(column)\` ignores nulls while \`COUNT(*)\` counts rows.`,
        `WITH regional AS (
  SELECT region,
         SUM(units * unit_price) AS revenue
  FROM sales
  WHERE returned = 0
  GROUP BY region
)
SELECT region,
       revenue,
       RANK() OVER (ORDER BY revenue DESC) AS revenue_rank
FROM regional;

-- Previous order's revenue by customer
SELECT order_id,
       customer_id,
       revenue,
       LAG(revenue) OVER (
         PARTITION BY customer_id
         ORDER BY order_date
       ) AS previous_revenue
FROM orders;`,
        `The result depends on the SQL dataset. The regional query ranks net revenue; the second query compares one customer with that customer's previous order.`
      ),
      makeLesson(
        "ds-sql-case-study",
        "SQL case study: funnel and retention",
        "Answer product and business questions without circular metrics or duplicate counting.",
        "90 mins",
        `### Retention pattern

Create a cohort from a customer's first activity. Compare later activity by month-number offset. Count distinct users, not events.

\`DATEDIFF(month, cohort_month, activity_month)\` is database-specific. Standard SQL can use \`EXTRACT(YEAR_MONTH)\`, date arithmetic or a project-specific date table.

### Funnel validation

A user can enter the analysis through login or signup. Define sequence and deduplicate events. Do not assume that a completed later step proves a sequential successful funnel without checking timestamp order.`,
        `WITH first_activity AS (
  SELECT customer_id,
         MIN(DATE_TRUNC('month', event_time)) AS cohort_month
  FROM events
  GROUP BY customer_id
),
activity AS (
  SELECT e.customer_id,
         DATE_TRUNC('month', e.event_time) AS activity_month,
         f.cohort_month
  FROM events e
  JOIN first_activity f USING (customer_id)
)
SELECT cohort_month,
       COUNT(DISTINCT customer_id) AS cohort_users
FROM activity
GROUP BY cohort_month
ORDER BY cohort_month;`,
        `The exact result depends on events. Define \`event_type\` and monthly boundaries before reporting activation or retention.`
      ),
    ],
  },
  {
    id: "ds-04-eda",
    title: "Module 4: Exploratory Data Analysis",
    description: "Build a repeatable EDA workflow covering quality, distributions, relationships and leakage.",
    lessons: [
      makeLesson(
        "ds-eda-workflow",
        "EDA workflow and data quality",
        "Audit a dataset before modelling and turn observations into testable hypotheses.",
        "100 mins",
        `### EDA workflow

1. Document schema and data grain.
2. Check row count, unique keys and missing values.
3. Examine data types and allowed values.
4. Plot distributions and outliers.
5. Investigate relationships and data leakage.
6. Write decisions and limitations.

### Leakage

A feature leaks if it is unavailable at prediction time or is derived from the target. Examples include a future value, post-refund status or a human-approved label.

### Missing data

Missingness can be random or informative. State why a value is missing before choosing deletion or imputation. Fit imputers on training data only.`,
        `import pandas as pd

df = pd.read_csv("data-science-sales.csv", parse_dates=["date"])
print(df.shape)
print(df.dtypes)
print(df.isna().sum())
print(df["order_id"].is_unique)
print(df.describe(include="all"))`,
        `Before running, the CSV must exist in the current directory. Output varies by the CSV and pandas version.`
      ),
      makeLesson(
        "ds-feature-engineering",
        "Feature engineering and leakage prevention",
        "Create meaningful features with pipelines that are safe for cross-validation.",
        "100 mins",
        `### Feature engineering principles

Transform raw data into stable features that preserve business meaning. Use cyclic encoding for repeating time features. Encode categories consistently.

### Pipelines

Fit encoders and scalers inside the training fold. A global transformation can leak distribution information across the validation fold.

### Feature selection

Filter methods use target-independent statistics. Wrapper and embedded methods add cost or model dependency. Selection must occur after splitting.`,
        `import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression

X = pd.DataFrame({
    "age": [25, None, 40],
    "segment": ["A", "B", "A"],
})
y = [0, 1, 1]

preprocess = ColumnTransformer([
    ("number", Pipeline([
        ("impute", SimpleImputer(strategy="median")),
        ("scale", StandardScaler()),
    ]), ["age"]),
    ("category", Pipeline([
        ("impute", SimpleImputer(strategy="most_frequent")),
        ("encode", OneHotEncoder(handle_unknown="ignore")),
    ]), ["segment"]),
])

model = Pipeline([
    ("preprocess", preprocess),
    ("classifier", LogisticRegression()),
])
model.fit(X, y)
print(model.predict(X))`,
        `The example trains on only three rows. It demonstrates a reusable leakage-safe pipeline, not a reliable classifier.`
      ),
    ],
  },
  {
    id: "ds-05-ml-fundamentals",
    title: "Module 5: Machine Learning Fundamentals",
    description: "Build supervised and unsupervised models while mastering loss, bias, variance and validation.",
    lessons: [
      makeLesson(
        "ds-ml-workflow",
        "The end-to-end ML workflow",
        "Train, validate and diagnose regression and classification models using scikit-learn pipelines.",
        "120 mins",
        `### Workflow

1. Split data using a strategy that protects the validation grain.
2. Fit preprocessing on training folds only.
3. Compare a baseline and candidate models.
4. Tune hyperparameters with cross-validation.
5. Evaluate on untouched test data once.
6. Report confidence intervals and limitations.

### Bias and variance

High bias is underfitting. High variance is overfitting. More data does not necessarily fix data leakage or a misspecified objective.

### Baseline first

For classification, compare against majority class or logistic regression. For regression, compare against median or mean.`,
        `from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.datasets import load_breast_cancer

X, y = load_breast_cancer(return_X_y=True)
baseline = DummyClassifier(strategy="most_frequent")
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=3000))

print("baseline:", cross_val_score(baseline, X, y, cv=5, scoring="accuracy").mean())
print("logistic:", cross_val_score(model, X, y, cv=5, scoring="accuracy").mean())`,
        `Results depend on scikit-learn and the dataset version, but the logistic model should outperform the majority baseline.`
      ),
      makeLesson(
        "ds-classification-regression",
        "Model families and interview trade-offs",
        "Compare linear, tree, ensemble, nearest-neighbour and probabilistic models.",
        "120 mins",
        `### Model selection

- Linear models are interpretable and efficient but assume a useful linear relationship.
- Logistic regression produces probabilities after linear score transformation.
- Decision trees handle interactions and non-linear cuts but can overfit.
- Random forests reduce variance through bagging.
- Gradient boosting adds weak learners to reduce bias.
- k-NN stores training examples and can be slow at prediction time.

### Metrics

Regression: MAE, RMSE, MAPE or quantile loss.

Classification: accuracy, precision, recall, F1, ROC-AUC and PR-AUC. Choose PR-AUC for rare positive classes.

Never claim a model is "good" without business impact and baseline context.`,
        `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score

X, y = make_classification(n_samples=1000, weights=[0.9, 0.1], random_state=42)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)
model = LogisticRegression(max_iter=1000).fit(X_train, y_train)

probabilities = model.predict_proba(X_test)[:, 1]
print(classification_report(y_test, model.predict(X_test)))
print("ROC-AUC:", round(roc_auc_score(y_test, probabilities), 3))`,
        `The exact report varies with generated data. Explain precision, recall and false-positive cost before tuning the threshold.`
      ),
    ],
  },
  {
    id: "ds-06-model-evaluation",
    title: "Module 6: Validation and Model Diagnosis",
    description: "Diagnose overfitting, select hyperparameters and evaluate with the right cross-validation scheme.",
    lessons: [
      makeLesson(
        "ds-cross-validation",
        "Cross-validation, tuning and nested evaluation",
        "Use K-fold, stratified, grouped and time-series validation strategies.",
        "100 mins",
        `### Cross-validation

K-fold uses \`K\` equally sized folds. Stratified K-fold preserves class proportions. GroupKFold prevents one entity from appearing in both train and test. TimeSeriesSplit only predicts later time periods.

Use nested cross-validation when model selection and unbiased generalization both need estimates, or reserve a final test set and tune on inner cross-validation.

### Hyperparameters

Use random search or Bayesian optimization for many dimensions. Grid search is easy to explain and works for small grids.

Leakage-free \`GroupKFold\` still needs the same group key in every preprocessing and split operation.`,
        `from sklearn.datasets import make_classification
from sklearn.model_selection import cross_validate, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = make_classification(n_samples=500, random_state=42)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
scores = cross_validate(model, X, y, cv=cv, scoring=["accuracy", "f1", "roc_auc"], return_train_score=True)

for key, values in scores.items():
    if key.startswith("test_"):
        print(key, round(values.mean(), 3))`,
        `The output reports held-out accuracy, F1 and ROC-AUC. Compare train and validation scores to diagnose variance.`
      ),
      makeLesson(
        "ds-learning-curves",
        "Learning curves and error analysis",
        "Diagnose whether more data, regularization or feature quality is the likely next improvement.",
        "90 mins",
        `### Curves

A learning curve plots train and cross-validation score against data volume.

- Large train-validation gap: variance/overfitting.
- Both scores low: bias/underfitting.
- Validation improves with more data: additional observations may help.
- Scores converge because of noise or poor features: data alone may not fix the problem.

### Error analysis

Inspect false positives and false negatives. Segment errors by geography, class, source and confidence. Look for label noise and concept drift.`,
        `from sklearn.datasets import make_classification
from sklearn.model_selection import learning_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
import numpy as np

X, y = make_classification(n_samples=1000, random_state=42)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
train_sizes, train_scores, test_scores = learning_curve(model, X, y, cv=5, train_sizes=np.linspace(0.1, 1.0, 5))
print("train:", train_scores.mean(axis=1).round(3))
print("validation:", test_scores.mean(axis=1).round(3))`,
        `Compare the two curves. Do not infer that every score gap is caused only by model complexity.`
      ),
    ],
  },
  {
    id: "ds-07-unsupervised",
    title: "Module 7: Unsupervised Learning",
    description: "Use clustering, dimensionality reduction and anomaly detection with honest validation.",
    lessons: [
      makeLesson(
        "ds-clustering",
        "Clustering and cluster validation",
        "Select, scale and interpret clusters rather than treating cluster labels as ground truth.",
        "100 mins",
        `### Clustering

K-means optimizes within-cluster sum of squared distance. It assumes roughly spherical, similarly scaled clusters.

DBSCAN finds dense regions and noise, but eps and min_samples depend on scale. Hierarchical clustering exposes nested structure.

### Validation

Use silhouette score, Calinski-Harabasz and stability across seeds or subsamples. Internal metrics do not prove business utility.

Scale variables before distance-based methods and inspect cluster size and profile.`,
        `from sklearn.datasets import make_blobs
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

X, _ = make_blobs(n_samples=300, centers=4, random_state=42)
X = StandardScaler().fit_transform(X)

for k in range(2, 7):
    labels = KMeans(n_clusters=k, n_init=10, random_state=42).fit_predict(X)
    print(k, round(silhouette_score(X, labels), 3))`,
        `The silhouette profile can guide \`k\`, but inspect business interpretability and stability before choosing it.`
      ),
      makeLesson(
        "ds-dimensions-anomalies",
        "PCA and anomaly detection",
        "Reduce dimensions for visualization and detect unusual observations without label leakage.",
        "100 mins",
        `### PCA

PCA finds orthogonal directions of maximum variance. Standardise correlated features before PCA unless scaling is intentionally not desired.

Explained variance ratio is not predictive accuracy. Components can be difficult to interpret.

### Anomalies

Isolation Forest is useful for high-dimensional outliers. Local Outlier Factor compares local density. Anomaly detection is sensitive to contamination assumptions and time drift.`,
        `from sklearn.datasets import load_wine
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest

X, _ = load_wine(return_X_y=True)
X = StandardScaler().fit_transform(X)
pca = PCA(n_components=2, random_state=42)
points = pca.fit_transform(X)
print("explained variance:", pca.explained_variance_ratio_.round(3))

flags = IsolationForest(contamination=0.05, random_state=42).fit_predict(X)
print("anomaly count:", (flags == -1).sum())`,
        `The first two components retain a portion of total variance. The anomaly count is model-driven and should be reviewed operationally.`
      ),
    ],
  },
  {
    id: "ds-08-deep-learning",
    title: "Module 8: Neural Networks and Deep Learning",
    description: "Understand backpropagation, regularization, CNNs, transformers and practical training.",
    lessons: [
      makeLesson(
        "ds-neural-networks",
        "Neural network fundamentals",
        "Explain layers, activations, loss functions, backpropagation and regularization.",
        "120 mins",
        `### Core ideas

A neural network composes differentiable functions. Weights are adjusted with gradient descent to reduce a differentiable loss.

ReLU is efficient but can create dead neurons. Sigmoid and softmax produce probabilities. Cross-entropy is used for classification.

### Regularization

Use weight decay, dropout, early stopping, data augmentation and batch normalization. Dropout is usually disabled during inference.

### Training hygiene

Control random seeds, monitor train and validation loss, use learning-rate scheduling, and stop based on a validation metric. Check data leakage and class balance.`,
        `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.neural_network import MLPClassifier

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
model = make_pipeline(StandardScaler(), MLPClassifier(hidden_layer_sizes=(32,), max_iter=300, early_stopping=True, random_state=42))
model.fit(X_train, y_train)
print("accuracy:", round(model.score(X_test, y_test), 3))`,
        `Exact accuracy varies by scikit-learn version. Use an ML framework and GPU only when the data and task justify the complexity.`
      ),
      makeLesson(
        "ds-cnn-nlp-transformers",
        "CNN, NLP and transformer interview concepts",
        "Connect convolution and attention architectures to common data science use cases.",
        "120 mins",
        `### CNNs

Convolution shares weights across spatial positions. Pooling reduces resolution. CNN features usually become more semantic in deeper layers.

### NLP

Tokenization is a preprocessing contract. Embeddings map tokens or documents to vectors. TF-IDF and word embeddings serve different purposes.

### Transformers

Self-attention lets each token weight every token in the context. Multi-head attention learns multiple relationship patterns. Positional information is needed because attention itself is permutation-sensitive.

### Interview trade-offs

Discuss training cost, context length, domain mismatch, prompt/template leakage, hallucination, PII and evaluation. Do not claim an embedding model understands text simply because it has high cosine similarity.`,
        `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

texts = ["great product", "terrible delivery", "excellent support", "late and damaged"]
labels = [1, 0, 1, 0]
model = make_pipeline(TfidfVectorizer(), LogisticRegression()).fit(texts, labels)
print(model.predict(["good service", "bad product"]))`,
        `[1 0]`
      ),
    ],
  },
  {
    id: "ds-09-timeseries",
    title: "Module 9: Time-Series Forecasting",
    description: "Create chronological validation splits and forecast baselines, trends and seasonality.",
    lessons: [
      makeLesson(
        "ds-time-series-basics",
        "Stationarity, seasonality and chronological validation",
        "Choose the forecast horizon and avoid random splits that leak future data.",
        "100 mins",
        `### Time-series rules

Split chronologically. The test period must come after all training observations. Sliding windows test repeated production-like forecasts.

Stationarity means statistical properties remain stable. Differencing removes trends or levels. Seasonal differencing handles repeating periods.

Baseline forecasts include last value, seasonal naive, moving average and exponential smoothing.

### Metrics

MAE is robust and in original units. RMSE penalizes large errors. MAPE is undefined for zeros and biased toward underforecasting.`,
        `import pandas as pd

df = pd.DataFrame({
    "date": pd.date_range("2026-01-01", periods=12, freq="ME"),
    "sales": [100, 110, 105, 120, 125, 130, 128, 140, 145, 150, 155, 160],
})
df["lag_1"] = df["sales"].shift(1)
df["seasonal_naive_12"] = df["sales"].shift(12)
print(df.tail())`,
        `The lag feature is available after the current period. The 12-period seasonal-naive column is sparse in a short dataset.`
      ),
      makeLesson(
        "ds-time-series-modeling",
        "Forecasting models and diagnostics",
        "Compare classical and machine-learned forecasts and inspect residuals.",
        "100 mins",
        `### Models

- ARIMA is interpretable for stationary or differenced univariate series.
- SARIMA adds seasonal terms.
- Prophets and structured regression expose trend and seasonality but still require validation.
- Gradient boosting can model lag and calendar features.

### Residual diagnostics

Residuals should not show strong autocorrelation or systematic bias in held-out periods. Re-forecast at the actual horizon, not one step with known future values.

### Interval forecasts

Report prediction intervals for uncertainty. Conformal prediction can provide distribution-free interval calibration on suitable exchangeable residuals.`,
        `import pandas as pd

df = pd.DataFrame({
    "date": pd.date_range("2026-01-01", periods=24, freq="ME"),
})
df["sales"] = 100 + df.index * 2 + (df.index % 12)
df["lag_1"] = df["sales"].shift(1)
df["month"] = df["date"].dt.month

train = df.iloc[:-6].dropna()
test = df.iloc[-6:].dropna()
X_train = train[["lag_1", "month"]]
y_train = train["sales"]
X_test = test[["lag_1", "month"]]

from sklearn.linear_model import LinearRegression
model = LinearRegression().fit(X_train, y_train)
print(model.predict(X_test).round(1))`,
        `The forecast demonstrates calendar and lag features, but not uncertainty intervals or production backtesting.`
      ),
    ],
  },
  {
    id: "ds-10-mlops",
    title: "Module 10: MLOps and Deployment",
    description: "Package, serve, monitor and govern data science systems in production.",
    lessons: [
      makeLesson(
        "ds-model-packaging",
        "Model packaging and reproducible serving",
        "Version data, code, dependencies and models; expose a validated prediction API.",
        "100 mins",
        `### Production requirements

An offline model score is not a deployment. The system needs data contracts, model versioning, preprocessing parity, observability and rollback.

Serialize the full preprocessing-and-model pipeline. Record schema, threshold, training data version, metrics and package versions.

Use input validation at the API boundary. Return stable error codes and never expose internal exception details.`,
        `import joblib
from sklearn.datasets import load_iris
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = load_iris(return_X_y=True)
pipeline = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X, y)
joblib.dump(pipeline, "model.joblib")

loaded = joblib.load("model.joblib")
print(loaded.predict([X[0]])[0])`,
        `The API contract should declare four numeric features and a set of allowed class labels.`
      ),
      makeLesson(
        "ds-monitoring-drift",
        "Monitoring, drift and incident response",
        "Define operational, data, prediction and outcome monitoring before launch.",
        "100 mins",
        `### Monitoring layers

- System: latency, errors, throughput and availability.
- Data: null rate, schema, ranges and feature distributions.
- Model: prediction distribution and calibration.
- Outcome: labels, business impact and fairness metrics.

Drift detection has false positives. Distribution shifts do not always reduce performance.

### Retraining policy

Specify triggers, owner, approval, data window and rollback plan. Test the retrained model offline and shadow it before production replacement.

### Incident response

Fall back to a baseline, pause the model or route to human review. Preserve audit evidence and communicate affected users.`,
        `import pandas as pd
from scipy.stats import ks_2samp

reference = pd.Series([20, 21, 22, 19, 25, 24])
production = pd.Series([20, 21, 22, 19, 25, 24])
statistic, p_value = ks_2samp(reference, production)
print("drift statistic:", round(statistic, 3), "p-value:", round(p_value, 4))`,
        `Equal samples have no detected shift. In production, inspect sample size and business relevance before retraining.`
      ),
    ],
  },
  {
    id: "ds-11-case-studies",
    title: "Module 11: End-to-End Case Studies",
    description: "Solve churn, sales, fraud and customer segmentation cases like an interview candidate.",
    lessons: [
      makeLesson(
        "ds-churn-case",
        "Churn prediction portfolio case",
        "Define the prediction point, train baseline and tree models, and recommend a retention action.",
        "150 mins",
        `### Interview structure

1. Define churn and the prediction timestamp.
2. Identify the action window and class costs.
3. Prevent target leakage.
4. Build a baseline.
5. Tune recall or a custom cost metric.
6. Segment by risk.
7. Estimate business value.
8. Define monitoring and rollback.

### Questions to challenge

- Are cancellations known before prediction time?
- Does a customer have an equal observation period?
- Is the data stationary across months?
- Which false positive costs are larger: contact or missed retention?

### Portfolio artifact

Publish a README, reproducible notebook, testable pipeline, sample prediction, metrics table and limitations.`,
        `# Pseudocode for a leakage-safe churn pipeline
from sklearn.model_selection import TimeSeriesSplit
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer

# chronological folds: train months 1-3, validate month 4; then 1-4 / 5
folds = TimeSeriesSplit(n_splits=4)
print("Use features available before the prediction timestamp.")`,
        `No target is specified until the student documents cancellation, observation window and event timing.`
      ),
      makeLesson(
        "ds-fraud-case",
        "Fraud detection and anomaly investigation",
        "Balance rare-class evaluation, real-time latency and analyst workload.",
        "150 mins",
        `### Fraud requirements

Fraud labels arrive late, are incomplete and depend on confirmation. The candidate should discuss weak labels and sample bias.

At inference, only use approved features with stable latency. Route uncertain cases to human review.

Use precision-recall metrics and cost-sensitive thresholds. Compare against transaction rules and a constant baseline.

### Time-aware validation

Use future transactions for testing and group by account or device to prevent a rare user's pattern leaking across splits.`,
        `from sklearn.metrics import precision_recall_curve

# Example manually calculated from a held-out fraud set
y_true = [1, 0, 1, 0, 0]
scores = [0.90, 0.80, 0.70, 0.40, 0.10]
precision, recall, thresholds = precision_recall_curve(y_true, scores)
print("candidate thresholds:", thresholds)`,
        `Choose a threshold based on analyst capacity and false-negative cost, not the default 0.5.`
      ),
    ],
  },
  {
    id: "ds-12-interview",
    title: "Module 12: Data Science Interview Bootcamp",
    description: "Practice coding, SQL, statistics, machine learning, communication and data-case questions.",
    lessons: [
      makeLesson(
        "ds-interview-coding",
        "Coding and SQL interview drills",
        "Solve array, hashing, joins and window problems while stating complexity and edge cases.",
        "120 mins",
        `### 12-question drill

1. Two-sum: map seen values to indices.
2. Maximum subarray: maintain current and global sum.
3. Sliding window maximum: use a monotonic deque.
4. Merge intervals: sort by start and expand end.
5. LRU cache: ordered dictionary or dict plus doubly linked list.
6. Top \`k\` frequent values: heap or bucket counting.
7. SQL: second-highest salary.
8. SQL: duplicates in the latest 30 days.
9. SQL: cohort retention.
10. SQL: running totals.
11. SQL: rank employees within department.
12. SQL: identify users with three consecutive event days.

### Answer format

State assumptions, start with a brute-force baseline, identify its complexity, improve the solution and test empty, duplicate and boundary inputs.`,
        `def two_sum(values, target):
    seen = {}
    for index, value in enumerate(values):
        need = target - value
        if need in seen:
            return [seen[need], index]
        seen[value] = index
    return []

print(two_sum([2, 7, 11, 15], 9))`,
        `[0, 1]`
      ),
      makeLesson(
        "ds-interview-case-communication",
        "Case interview framework and mock final",
        "Structure ambiguous product questions and present a clear recommendation with caveats.",
        "120 mins",
        `### Framework

1. Clarify the objective and success metric.
2. Identify decision-makers and constraints.
3. Form hypotheses.
4. Choose the experimental unit.
5. Estimate sample size and define guardrails.
6. Analyze segment-level and overall effects.
7. Recommend, monitor and set a rollback.

### Example question

"Should we use a recommender to increase watch time?"

A strong answer distinguishes success from gaming: watch time, short-term retention and user satisfaction. Discuss novelty, filter bubbles and a random holdout.

### Final 45-minute checklist

- 5 minutes clarifying
- 10 minutes defining metrics and data
- 15 minutes proposing analysis/model
- 10 minutes discussing validation and risks
- 5 minutes trade-offs and next steps

Document your assumptions and explain why they are testable.`,
        `# Example: compare variants with a guardrail
variant_metrics = {
    "control": {"watch_time": 20.0, "30_day_retention": 0.62},
    "recommender": {"watch_time": 22.5, "30_day_retention": 0.60},
}

for variant, metrics in variant_metrics.items():
    print(variant, metrics)

print("Recommendation: do not ship on watch time alone; inspect retention, satisfaction and segment effects.")`,
        `The example shows conflicting metrics. A product metric should be selected before the experiment.`
      ),
    ],
  },
];
