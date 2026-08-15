"""
Script to build and execute 02_data_profiling_audit.ipynb with complete real outputs
"""

import os
import sys
from pathlib import Path
import nbformat as nbf
from nbclient import NotebookClient

def build_notebook():
    nb = nbf.v4.new_notebook()
    
    cells = []
    
    # 1. Title & Objective
    cells.append(nbf.v4.new_markdown_cell("""# PlaceMux Industry Immersion — Phase 1
## Task 2: Pre-Project Data Profiling & Audit

**Role:** Principal Data Analyst, Senior Python Developer & Analytics Architect  
**Objective:** Profile and audit the PlaceMux campus placement starter dataset before executing downstream exploratory data analysis and predictive modeling.

---

### Audit Goals
1. Inspect dataset structure, dimensions, column types, and memory allocation.
2. Quantify and visualize missing data patterns and recommend remediation.
3. Profile numerical feature distributions, skewness, and IQR outlier boundaries.
4. Detect duplicate records and evaluate primary-key uniqueness constraints.
5. Identify categorical inconsistencies (casing variations, synonym drift).
6. Perform domain validity and plausibility checks for anomalous data points.
7. Formulate an evidence-based Data Quality Scorecard and prioritized issue register.
8. Deliver analyst sign-off regarding dataset analytical readiness.
"""))

    # 2. Environment Check
    cells.append(nbf.v4.new_markdown_cell("""## 1. Environment & Setup Verification
Verify standard analytical environment packages (`pandas`, `numpy`, `matplotlib`, `seaborn`, `pathlib`)."""))

    cells.append(nbf.v4.new_code_cell("""import sys
import platform
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
import matplotlib.pyplot as plt
import seaborn as sns

# Set visual styling for charts
sns.set_theme(style="whitegrid", palette="Blues_r")
plt.rcParams["figure.figsize"] = (10, 5)
plt.rcParams["font.size"] = 10

print(f"Python Version    : {platform.python_version()} ({platform.system()})")
print(f"Pandas Version    : {pd.__version__}")
print(f"NumPy Version     : {np.__version__}")
print(f"Matplotlib Version: {matplotlib.__version__}")
print(f"Seaborn Version   : {sns.__version__}")
print("Environment status: ALL SYSTEMS OPERATIONAL")"""))

    # 3. Dataset Loading
    cells.append(nbf.v4.new_markdown_cell("""## 2. Robust Dataset Loading
Load the real PlaceMux starter dataset using dynamic path resolution with multi-encoding fallback."""))

    cells.append(nbf.v4.new_code_cell("""import os
import sys
from pathlib import Path

# Add project root and source paths to sys.path
for root_candidate in [
    Path.cwd().resolve(),
    Path.cwd().resolve().parent,
    Path.cwd().resolve() / "src",
    Path.cwd().resolve().parent / "src",
    Path.cwd().resolve() / "placemux-phase-1-task-2-data-profiling-audit",
    Path.cwd().resolve() / "placemux-phase-1-task-2-data-profiling-audit" / "src",
    Path.cwd().resolve().parent / "placemux-phase-1-task-2-data-profiling-audit" / "src",
]:
    if root_candidate.exists() and str(root_candidate) not in sys.path:
        sys.path.insert(0, str(root_candidate))

try:
    from src.profiling import (
        load_dataset,
        get_dataset_overview,
        get_missing_value_report,
        get_numeric_summary,
        get_duplicate_report,
        check_primary_key,
        get_categorical_summary,
        detect_categorical_inconsistencies,
        detect_outliers,
        generate_quality_scorecard,
        prioritize_data_quality_issues
    )
except ImportError:
    from profiling import (
        load_dataset,
        get_dataset_overview,
        get_missing_value_report,
        get_numeric_summary,
        get_duplicate_report,
        check_primary_key,
        get_categorical_summary,
        detect_categorical_inconsistencies,
        detect_outliers,
        generate_quality_scorecard,
        prioritize_data_quality_issues
    )

# Load PlaceMux starter dataset
df, dataset_path = load_dataset()
print(f"Dataset successfully loaded from: {dataset_path.name}")
print(f"Absolute Path: {dataset_path}")"""))

    # 4. Dataset Shape & Dimensions
    cells.append(nbf.v4.new_markdown_cell("""## 3. Dataset Dimensions & Shape
Quantify total records (rows) and observed dimensions (columns)."""))

    cells.append(nbf.v4.new_code_cell("""n_rows, n_cols = df.shape
memory_mb = round(df.memory_usage(deep=True).sum() / (1024 * 1024), 2)

print(f"==================================================")
print(f"DATASET SHAPE : {n_rows:,} Rows × {n_cols} Columns")
print(f"MEMORY USAGE  : {memory_mb} MB")
print(f"==================================================")"""))

    # 5. Column Overview & First 5 Rows
    cells.append(nbf.v4.new_markdown_cell("""## 4. Column Inventory & Preview
Display the first 5 records and column index inventory."""))

    cells.append(nbf.v4.new_code_cell(r"""print("Columns Inventory:")
for i, col in enumerate(df.columns, start=1):
    print(f"  {i:2d}. {col:<25} ({df[col].dtype})")

print()
print("First 5 Sample Records:")
df.head()"""))

    # 6. df.info()
    cells.append(nbf.v4.new_markdown_cell("""## 5. Dataset Structural Metadata (`df.info()`)
Review non-null counts and memory usage across all fields."""))

    cells.append(nbf.v4.new_code_cell("""df.info()"""))

    # 7. df.describe()
    cells.append(nbf.v4.new_markdown_cell("""## 6. Comprehensive Summary Statistics (`df.describe(include='all')`)
Review both quantitative metrics and qualitative frequency summaries."""))

    cells.append(nbf.v4.new_code_cell("""df.describe(include="all").T"""))

    # Summary table
    cells.append(nbf.v4.new_markdown_cell("""### Clean Attribute Profiling Overview Table
Column-level breakdown of Data Type, Non-Null Count, Missing Count, Missing %, and Unique Cardinality."""))

    cells.append(nbf.v4.new_code_cell("""overview = get_dataset_overview(df)
overview["summary_table"]"""))

    # 8. Missing Value Analysis
    cells.append(nbf.v4.new_markdown_cell("""## 7. Missing Value Audit
Calculate missing counts, percentages, and severity ranking across every column. No missing rows are silently dropped."""))

    cells.append(nbf.v4.new_code_cell("""missing_report = get_missing_value_report(df)
missing_report"""))

    # 9. Missingness Visualization
    cells.append(nbf.v4.new_markdown_cell("""## 8. Missing Values Visualization
Horizontal bar chart illustrating missing percentages by column with annotated percentages."""))

    cells.append(nbf.v4.new_code_cell("""missing_active = missing_report[missing_report["Missing Count"] > 0]

plt.figure(figsize=(10, 4.5), dpi=150)
if not missing_active.empty:
    bars = plt.barh(
        missing_active["Column"][::-1],
        missing_active["Missing %"][::-1],
        color="#2563EB",
        edgecolor="#1E40AF",
        height=0.65
    )
    plt.xlabel("Missing Percentage (%)", fontweight="bold")
    plt.title("PlaceMux Starter Dataset - Missing Values by Attribute", fontweight="bold", pad=12)
    plt.xlim(0, max(100, missing_active["Missing %"].max() + 10))
    for bar in bars:
        w = bar.get_width()
        plt.text(w + 1.0, bar.get_y() + bar.get_height() / 2, f"{w:.1f}%", va="center", ha="left", fontsize=9, fontweight="semibold")
else:
    plt.text(0.5, 0.5, "100% Complete: Zero Missing Values", ha="center", va="center", fontsize=14)
    plt.title("Missing Values by Column", fontweight="bold")

plt.tight_layout()
plt.show()"""))

    # 10. Numerical Distribution Analysis
    cells.append(nbf.v4.new_markdown_cell("""## 9. Numerical Distribution & Skewness Analysis
Analyze parametric metrics (Mean, Std) and non-parametric quantiles (Median, IQR) alongside skewness interpretations."""))

    cells.append(nbf.v4.new_code_cell("""num_summary = get_numeric_summary(df)
num_summary"""))

    # Histograms
    cells.append(nbf.v4.new_markdown_cell("""### Numerical Histograms & KDE Distributions
Key numerical performance and assessment distributions with median and skewness annotations."""))

    cells.append(nbf.v4.new_code_cell("""key_numeric = [c for c in ["cgpa", "coding_score", "aptitude_score", "communication_score", "technical_score", "salary_lpa"] if c in df.columns]

n_plots = len(key_numeric)
n_cols = 3
n_rows = (n_plots + n_cols - 1) // n_cols

fig, axes = plt.subplots(n_rows, n_cols, figsize=(14, 4 * n_rows), dpi=150)
axes = np.array(axes).reshape(-1)

for i, col in enumerate(key_numeric):
    ax = axes[i]
    data = df[col].dropna()
    sns.histplot(data, kde=True, ax=ax, color="#0EA5E9", edgecolor="#0284C7", alpha=0.6)
    skew = round(float(data.skew()), 2)
    med = round(float(data.median()), 2)
    ax.set_title(f"{col} (Median: {med}, Skew: {skew})", fontsize=11, fontweight="bold")
    ax.set_ylabel("Count")

for j in range(i + 1, len(axes)):
    fig.delaxes(axes[j])

fig.suptitle("Numerical Distributions & Skewness Diagnostics", fontsize=13, fontweight="bold", y=1.02)
plt.tight_layout()
plt.show()"""))

    # 11. Duplicate Analysis
    cells.append(nbf.v4.new_markdown_cell("""## 10. Duplicate Record Audit
Quantify exact duplicate rows across all combined attributes."""))

    cells.append(nbf.v4.new_code_cell(r"""dup_report = get_duplicate_report(df)
print(f"Total Observations       : {dup_report['total_rows']:,}")
print(f"Exact Duplicate Rows     : {dup_report['duplicate_rows']:,}")
print(f"Duplicate Row Percentage : {dup_report['duplicate_percentage']}%")

if dup_report['has_duplicates']:
    print()
    print("Sample Duplicate Records:")
    display(dup_report['duplicate_examples'])
else:
    print()
    print("No complete duplicate rows found.")"""))

    # 12. Primary-Key Uniqueness
    cells.append(nbf.v4.new_markdown_cell("""## 11. Primary-Key Candidate Audit
Verify whether candidate ID columns satisfy strict entity uniqueness and zero-null constraints."""))

    cells.append(nbf.v4.new_code_cell(r"""pk_check = check_primary_key(df)
print(f"Assessment Finding: {pk_check['summary_statement']}")
print()
pk_check["audit_table"]"""))

    # 13. Categorical Consistency
    cells.append(nbf.v4.new_markdown_cell("""## 12. Categorical Consistency & Label Drift Audit
Detect casing discrepancies (e.g. `Male` vs `male`), synonym fragmentation (e.g. `Bangalore` vs `Bengaluru`), and formatting drift."""))

    cells.append(nbf.v4.new_code_cell(r"""inconsistencies = detect_categorical_inconsistencies(df)
if not inconsistencies.empty:
    display(inconsistencies)
else:
    print("Categorical Consistency Findings: No casing or synonym drift detected.")"""))

    # 14. Outlier Analysis & Plausibility Checks
    cells.append(nbf.v4.new_markdown_cell("""## 13. Outlier Audit (IQR & Domain Plausibility Rules)
Evaluate statistical IQR boundaries without blindly deleting outliers, and flag impossible values."""))

    cells.append(nbf.v4.new_code_cell(r"""iqr_df, domain_df = detect_outliers(df)
print("--- Statistical IQR Outlier Summary ---")
display(iqr_df)

print()
print("--- Domain Rule Violations (Suspicious / Invalid Records) ---")
display(domain_df)"""))

    # Outlier Boxplots
    cells.append(nbf.v4.new_markdown_cell("""### Outlier Diagnostics (Boxplots)"""))

    cells.append(nbf.v4.new_code_cell("""box_cols = [c for c in ["cgpa", "coding_score", "technical_score", "salary_lpa"] if c in df.columns]

fig, axes = plt.subplots(1, len(box_cols), figsize=(4 * len(box_cols), 4.5), dpi=150)
if len(box_cols) == 1:
    axes = [axes]

for i, col in enumerate(box_cols):
    ax = axes[i]
    sns.boxplot(y=df[col], ax=ax, color="#93C5FD", flierprops=dict(marker="o", markerfacecolor="#DC2626", markersize=5))
    ax.set_title(f"Boxplot: {col}", fontweight="bold", fontsize=11)
    ax.set_ylabel("Value")

fig.suptitle("Outlier Diagnostics (Red Markers Indicate Values Beyond 1.5× IQR)", fontsize=13, fontweight="bold", y=1.02)
plt.tight_layout()
plt.show()"""))

    # 15. Data Quality Scorecard
    cells.append(nbf.v4.new_markdown_cell("""## 14. Data Quality Scorecard
Evidence-based quality assessment across Completeness, Validity, Uniqueness, Consistency, and Distribution Health."""))

    cells.append(nbf.v4.new_code_cell("""scorecard = generate_quality_scorecard(df)
scorecard"""))

    # 16. Prioritized Data-Quality Issues
    cells.append(nbf.v4.new_markdown_cell("""## 15. Prioritized Data Quality Issues Matrix
Ranked remediation backlog with business impact analysis and explicit recommended fixes."""))

    cells.append(nbf.v4.new_code_cell("""prioritized_issues = prioritize_data_quality_issues(df)
prioritized_issues"""))

    # 17. Final Audit Conclusion & Sign-Off
    cells.append(nbf.v4.new_markdown_cell("""## 16. Analyst Sign-Off & Remediation Plan

### Audit Verdict: **Conditionally Ready (Remediation Required)**

1. **Deduplicate Candidate IDs:** Isolate the duplicate candidate ID records to prevent double-counting in downstream cohort joins.
2. **Rectify Domain Boundary Violations:** Correct negative values in `age`, `cgpa`, and `salary_lpa`; bound CGPA to standard maximum 10.0 scale.
3. **Standardize Categorical Taxonomies:** Map `Bangalore` -> `Bengaluru`, `Delhi` -> `New Delhi`, `CS` -> `Computer Science`, and unify gender casing (`male` -> `Male`, `female` -> `Female`).
4. **Segment Conditional Missingness:** Retain `null` in `salary_lpa` and `company_name` as structurally conditional on `placement_status == 'Not Placed'`.
"""))

    nb.cells = cells
    return nb

def execute_and_save_notebook():
    nb = build_notebook()
    
    # Execute notebook using NotebookClient
    client = NotebookClient(nb, timeout=120, kernel_name="python3")
    print("Executing Jupyter Notebook cells against real dataset...")
    client.execute()
    print("Notebook executed successfully.")
    
    # Save to standard locations
    p1 = Path("notebooks/02_data_profiling_audit.ipynb")
    p2 = Path("placemux-phase-1-task-2-data-profiling-audit/notebooks/02_data_profiling_audit.ipynb")
    
    p1.parent.mkdir(parents=True, exist_ok=True)
    p2.parent.mkdir(parents=True, exist_ok=True)
    
    with open(p1, "w", encoding="utf-8") as f:
        nbf.write(nb, f)
        
    with open(p2, "w", encoding="utf-8") as f:
        nbf.write(nb, f)
        
    print(f"Saved executed notebook to: {p1} and {p2}")

if __name__ == "__main__":
    execute_and_save_notebook()
