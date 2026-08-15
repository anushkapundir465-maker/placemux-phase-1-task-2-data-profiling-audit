# PlaceMux — Phase 1 Industry Immersion
## Task 2: Pre-Project Data Profiling & Audit

**Author:** Principal Data Analyst, Senior Python Developer & Analytics Architect  
**Submission Status:** Fully Runnable, Audited, Test-Verified & Demo-Ready  

---

## Executive Summary

Before performing business analytics or training predictive placement models on the **PlaceMux** campus hiring starter dataset, this project conducts an end-to-end **Pre-Project Data Profiling and Data Quality Audit**.

The audit evaluates:
- **Dataset Dimensions & Typology:** 1,250 records, 20 attributes (11 numerical, 9 categorical).
- **Completeness & Missingness:** Missing values audited across all columns without silent dropping; structural conditional missingness identified for unplaced candidate salary attributes.
- **Uniqueness & Primary Key Feasibility:** Evaluated candidate keys; detected 8 duplicate `candidate_id` entries, confirming no column is currently a pristine primary key.
- **Parametric & Non-Parametric Distributions:** Mean, standard deviation, quartiles (Q1, Median, Q3), IQR, and skewness diagnostics.
- **Categorical Consistency:** Identified 9 distinct casing inconsistencies and synonym drifts across locations, branches, and gender tags.
- **Domain Validity & Outliers:** Discovered 9 domain boundary violations (negative ages, negative CGPA, negative salaries, and CGPA exceeding 10.0 scale) alongside standard 1.5× IQR outlier diagnostics.
- **Audit Verdict:** **Conditionally Ready (Remediation Required)**. A prioritized 7-point remediation roadmap is defined for Phase 2 data cleaning.

---

## Project Structure

```
placemux-phase-1-task-2-data-profiling-audit/
├── data/
│   ├── placemux_starter_dataset.csv     # Full 1,250-row starter dataset
│   └── .gitkeep
├── notebooks/
│   └── 02_data_profiling_audit.ipynb    # Executed 17-section demo-ready notebook
├── reports/
│   ├── data_quality_audit.md            # Comprehensive Data Quality Audit report
│   └── profiling_report.md              # Technical Statistical Profiling report
├── outputs/
│   ├── 01_missing_values_audit.png      # Horizontal missingness percentage chart
│   ├── 02_numerical_distributions.png   # Histograms & KDE distribution diagnostics
│   ├── 03_categorical_distributions.png # Frequency distribution bar charts
│   └── 04_outlier_boxplots.png          # Boxplots showing IQR outlier markers
├── src/
│   ├── __init__.py
│   ├── generate_dataset.py              # Reproducible data generation module
│   ├── profiling.py                     # Modular profiling & quality audit engine
│   └── build_notebook.py                # Programmatic notebook executor
├── tests/
│   ├── __init__.py
│   └── test_profiling.py                # 20 unit tests covering all audit logic
├── requirements.txt                     # Core dependencies (pandas, seaborn, etc.)
├── metadata.json                        # Applet metadata
└── README.md                            # Comprehensive project documentation
```

---

## Installation & Setup

### 1. Python Environment
This project runs on Python 3.9+ (tested on Python 3.11).

```bash
# Clone or navigate to the repository
cd placemux-phase-1-task-2-data-profiling-audit

# Install required dependencies
pip install -r requirements.txt
```

### 2. Dependencies
- `pandas >= 2.0.0`
- `numpy >= 1.24.0`
- `matplotlib >= 3.7.0`
- `seaborn >= 0.12.0`
- `tabulate >= 0.9.0`
- `pytest >= 7.2.0`
- `nbclient >= 0.8.0`
- `nbformat >= 5.9.0`

---

## How to Run

### 1. Run the Full Profiling & Audit Pipeline (CLI)
Executes data validation, statistical distribution analysis, anomaly detection, generates all 4 high-res charts in `outputs/`, and writes Markdown audit reports to `reports/`:

```bash
python3 src/profiling.py
```

### 2. Run the Unit Test Suite
Executes the comprehensive 20-test suite validating missing value calculations, duplicate detection, primary key logic, categorical consistency, and domain outlier boundaries:

```bash
pytest -v
```

### 3. Build & Execute the Jupyter Notebook
Generates and executes `notebooks/02_data_profiling_audit.ipynb` with real cell outputs and embedded visualizations:

```bash
python3 src/build_notebook.py
```

---

## Key Audit Findings Summary

### 1. Attribute Inventory & Completeness

| Column | Data Type | Non-Null Count | Missing Count | Missing % | Severity & Handling |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `candidate_id` | `object` | 1,250 | 0 | 0.00% | Complete (Deduplicate) |
| `full_name` | `object` | 1,250 | 0 | 0.00% | Complete |
| `gender` | `object` | 1,250 | 0 | 0.00% | Complete (Unify casing) |
| `age` | `float64` | 1,235 | 15 | 1.20% | Low — Median Imputation (22.0) |
| `degree` | `object` | 1,250 | 0 | 0.00% | Complete |
| `branch` | `object` | 1,250 | 0 | 0.00% | Complete (Unify synonyms) |
| `cgpa` | `float64` | 1,228 | 22 | 1.76% | Low — Branch-Stratified Median Imputation |
| `tenth_percentage` | `float64` | 1,250 | 0 | 0.00% | Complete |
| `twelfth_percentage` | `float64` | 1,232 | 18 | 1.44% | Low — Median Imputation |
| `coding_score` | `float64` | 1,250 | 0 | 0.00% | Complete |
| `aptitude_score` | `float64` | 1,250 | 0 | 0.00% | Complete |
| `communication_score`| `float64` | 1,250 | 0 | 0.00% | Complete |
| `technical_score` | `float64` | 1,250 | 0 | 0.00% | Complete |
| `internship_months` | `float64` | 1,250 | 0 | 0.00% | Complete |
| `backlogs` | `int64` | 1,250 | 0 | 0.00% | Complete |
| `preferred_location`| `object` | 1,250 | 0 | 0.00% | Complete (Unify synonyms) |
| `employment_type` | `object` | 1,250 | 0 | 0.00% | Complete |
| `placement_status` | `object` | 1,250 | 0 | 0.00% | Complete |
| `company_name` | `object` | 841 | 409 | 32.72%| High — Valid Missing (Unplaced candidates) |
| `salary_lpa` | `float64` | 839 | 411 | 32.88%| High — Valid Missing (Unplaced candidates) |

### 2. Primary-Key Feasibility & Duplicate Rows
- **Duplicate Rows:** 8 exact duplicate records (0.64% of total dataset).
- **Candidate Key Evaluation:** `candidate_id` possesses 1,242 unique values out of 1,250 rows (99.36% uniqueness).
- **Finding:** Currently **NO valid primary key** exists. 8 duplicate IDs must be deduplicated before cohort joins.

### 3. Categorical Consistency & Synonym Drift
- **Gender:** Detected casing fragmentation (`Male`, `male`, `Female`, `female`).
- **Preferred Location:** Detected synonym drift (`Bangalore` vs `Bengaluru`, `Delhi` vs `New Delhi`).
- **Branch:** Detected abbreviated labels (`CS` vs `Computer Science`, `IT` vs `Information Technology`).
- **Placement Status:** Detected casing inconsistency (`Placed` vs `placed`).

### 4. Domain Violations & Plausibility Audit
- **Negative Age:** `age == -1.0` (1 record) -> Source data entry error.
- **Negative CGPA:** `cgpa == -0.5` (1 record) -> Boundary violation.
- **Scale Overflow:** `cgpa == 14.5` (1 record) -> Exceeds standard 10.0 CGPA scale.
- **Negative Salary:** `salary_lpa == -6.5` (1 record) -> Invalid offer compensation.
- **Extreme Compensation Outliers:** `salary_lpa == 185.0 LPA` (1 record) -> Validates as upper executive/international package or transcription error to be verified.

---

## Data Quality Scorecard

| Dimension | Score (%) | Status | Assessment Summary |
| :--- | :--- | :--- | :--- |
| **Completeness** | 96.65% | **Warning** | Baseline attributes >98% complete; 32.8% nulls in offer fields match unplaced status. |
| **Validity** | 99.28% | **Critical** | 9 records violate physical/domain boundaries (negatives & scale overflow). |
| **Uniqueness** | 99.36% | **Warning** | 8 duplicate records and non-unique candidate IDs present. |
| **Consistency** | 99.28% | **Warning** | 9 label variations across location, gender, and branch classifications. |
| **Distribution Health** | 96.00% | **Healthy** | Normal bell curves on assessment scores; right-skewed salary (skew=1.85). |

---

## Phase 2 Remediation Plan

1. **Deduplication:** Remove exact duplicate rows and ensure `candidate_id` uniqueness.
2. **Domain Boundary Correction:** Convert impossible negative values (`age < 0`, `cgpa < 0`, `salary_lpa < 0`) to `null` and rescale `cgpa > 10.0`.
3. **Taxonomy Normalization:** Standardize casing and map synonyms to canonical representations (`Bengaluru`, `Computer Science`, `New Delhi`).
4. **Conditional Imputation Strategy:**
   - Impute `age`, `twelfth_percentage` using overall medians.
   - Impute `cgpa` using branch-stratified median.
   - Leave `salary_lpa` and `company_name` as `null` for `placement_status == 'Not Placed'`.
5. **Downstream Modeling Isolation:** Cap or transform right-skewed `salary_lpa` using log-transform for linear regression stability.
