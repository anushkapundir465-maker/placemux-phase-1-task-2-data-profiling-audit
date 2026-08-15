# PlaceMux Pre-Project Data Profiling Report

**Project:** PlaceMux Industry Immersion — Phase 1  
**Task:** Task 2 — Pre-Project Data Profiling & Audit  
**Dataset Reference:** `placemux_starter_dataset.csv`  
**Generated On:** 2026-08-15  

---

## 1. Dataset Overview

- **Observations (Rows):** 1,250
- **Dimensions (Columns):** 20
- **Total Memory Allocation:** 0.8 MB
- **File Format:** Comma-Separated Values (CSV)

---

## 2. Data Types

| Column | Pandas Data Type | Inferred Analytical Type | Null Count | Null % |
| :--- | :--- | :--- | :--- | :--- |
| `candidate_id` | `object` | Qualitative | 0 | 0.0% |
| `full_name` | `object` | Qualitative | 0 | 0.0% |
| `gender` | `object` | Qualitative | 0 | 0.0% |
| `age` | `float64` | Quantitative | 15 | 1.2% |
| `degree` | `object` | Qualitative | 0 | 0.0% |
| `branch` | `object` | Qualitative | 0 | 0.0% |
| `cgpa` | `float64` | Quantitative | 22 | 1.76% |
| `tenth_percentage` | `float64` | Quantitative | 0 | 0.0% |
| `twelfth_percentage` | `float64` | Quantitative | 18 | 1.44% |
| `coding_score` | `float64` | Quantitative | 0 | 0.0% |
| `aptitude_score` | `float64` | Quantitative | 0 | 0.0% |
| `communication_score` | `float64` | Quantitative | 0 | 0.0% |
| `technical_score` | `float64` | Quantitative | 0 | 0.0% |
| `internship_months` | `float64` | Quantitative | 0 | 0.0% |
| `backlogs` | `int64` | Quantitative | 0 | 0.0% |
| `preferred_location` | `object` | Qualitative | 0 | 0.0% |
| `employment_type` | `object` | Qualitative | 0 | 0.0% |
| `placement_status` | `object` | Qualitative | 0 | 0.0% |
| `company_name` | `object` | Qualitative | 409 | 32.72% |
| `salary_lpa` | `float64` | Quantitative | 411 | 32.88% |

---

## 3. Missingness

Summary of missing attributes across all 20 columns:

| Column | Missing Count | Missing % | Severity | Recommended Imputation / Treatment |
| :--- | :--- | :--- | :--- | :--- |
| `salary_lpa` | 411 | 32.88% | Significant | High missingness (>20%). Validate business logic (e.g., conditional field like Company for Unplaced). |
| `company_name` | 409 | 32.72% | Significant | High missingness (>20%). Validate business logic (e.g., conditional field like Company for Unplaced). |
| `cgpa` | 22 | 1.76% | Low | Low missingness (<5%). Impute via median/mode or investigate upstream collection. |
| `twelfth_percentage` | 18 | 1.44% | Low | Low missingness (<5%). Impute via median/mode or investigate upstream collection. |
| `age` | 15 | 1.2% | Low | Low missingness (<5%). Impute via median/mode or investigate upstream collection. |
| `technical_score` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `placement_status` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `employment_type` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `preferred_location` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `backlogs` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `internship_months` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `candidate_id` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `communication_score` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `full_name` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `coding_score` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `tenth_percentage` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `branch` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `degree` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `gender` | 0 | 0.0% | None | Complete data. No imputation needed. |
| `aptitude_score` | 0 | 0.0% | None | Complete data. No imputation needed. |

---

## 4. Numerical Distributions

Comprehensive parametric and non-parametric summary of numerical features:

| Column | Count | Mean | Std Dev | Min | 25% (Q1) | Median | 75% (Q3) | Max | IQR | Skewness | Distribution Shape |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `age` | 1,235 | 22.1 | 2.75 | -1.0 | 21.0 | 22.0 | 23.0 | 99.0 | 2.0 | 16.89 | Right Skewed (skew=16.89) |
| `cgpa` | 1,228 | 7.75 | 1.15 | -0.5 | 7.0 | 7.75 | 8.55 | 14.5 | 1.55 | -0.24 | Approximately Symmetric |
| `tenth_percentage` | 1,250 | 82.06 | 8.51 | 55.3 | 76.3 | 82.15 | 88.1 | 99.5 | 11.8 | -0.13 | Approximately Symmetric |
| `twelfth_percentage` | 1,232 | 78.71 | 8.74 | 51.8 | 72.7 | 78.7 | 84.5 | 99.5 | 11.8 | 0.01 | Approximately Symmetric |
| `coding_score` | 1,250 | 67.55 | 17.67 | 17.3 | 55.5 | 67.4 | 80.38 | 100.0 | 24.88 | -0.16 | Approximately Symmetric |
| `aptitude_score` | 1,250 | 71.58 | 13.63 | 30.1 | 62.0 | 71.8 | 80.7 | 100.0 | 18.7 | -0.06 | Approximately Symmetric |
| `communication_score` | 1,250 | 70.26 | 14.29 | 23.5 | 60.3 | 70.35 | 80.3 | 100.0 | 20.0 | -0.1 | Approximately Symmetric |
| `technical_score` | 1,250 | 69.3 | 9.91 | 39.2 | 63.02 | 69.5 | 76.3 | 97.8 | 13.28 | -0.17 | Approximately Symmetric |
| `internship_months` | 1,250 | 1.95 | 2.56 | -3.0 | 0.0 | 1.0 | 3.0 | 12.0 | 3.0 | 1.94 | Right Skewed (skew=1.94) |
| `backlogs` | 1,250 | 0.42 | 0.83 | 0.0 | 0.0 | 0.0 | 1.0 | 4.0 | 1.0 | 2.17 | Right Skewed (skew=2.17) |
| `salary_lpa` | 839 | 9.13 | 7.31 | -6.5 | 5.63 | 8.61 | 11.79 | 185.0 | 6.16 | 16.74 | Right Skewed (skew=16.74) |

---

## 5. Categorical Distributions

High-level frequency characteristics of primary qualitative attributes:

### Attribute: `candidate_id`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `PMX-10000` | 2 | 0.16% |
| `PMX-10002` | 2 | 0.16% |
| `PMX-10003` | 2 | 0.16% |
| `PMX-10004` | 2 | 0.16% |
| `PMX-10005` | 2 | 0.16% |

### Attribute: `full_name`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `Divya Mishra` | 9 | 0.72% |
| `Arjun Bhat` | 9 | 0.72% |
| `Tanvi Nair` | 9 | 0.72% |
| `Sneha Bose` | 8 | 0.64% |
| `Ananya Sharma` | 8 | 0.64% |

### Attribute: `gender`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `Male` | 660 | 52.8% |
| `Female` | 438 | 35.04% |
| `male` | 84 | 6.72% |
| `female` | 61 | 4.88% |
| `Other` | 7 | 0.56% |

### Attribute: `degree`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `B.Tech` | 762 | 60.96% |
| `B.E.` | 234 | 18.72% |
| `MCA` | 121 | 9.68% |
| `BCA` | 71 | 5.68% |
| `M.Tech` | 62 | 4.96% |

### Attribute: `branch`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `Computer Science` | 384 | 30.72% |
| `Information Technology` | 271 | 21.68% |
| `Electronics & Communication` | 174 | 13.92% |
| `CS` | 124 | 9.92% |
| `IT` | 101 | 8.08% |

### Attribute: `preferred_location`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `Bengaluru` | 369 | 29.52% |
| `Hyderabad` | 235 | 18.8% |
| `Bangalore` | 194 | 15.52% |
| `Pune` | 143 | 11.44% |
| `Delhi` | 107 | 8.56% |

### Attribute: `employment_type`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `Full Time` | 756 | 60.48% |
| `Intern + Full Time` | 245 | 19.6% |
| `Full-time` | 186 | 14.88% |
| `Internship Only` | 63 | 5.04% |

### Attribute: `placement_status`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `Placed` | 749 | 59.92% |
| `Not Placed` | 364 | 29.12% |
| `placed` | 92 | 7.36% |
| `In Progress` | 45 | 3.6% |

### Attribute: `company_name`

| Category Value | Frequency Count | Relative % |
| :--- | :--- | :--- |
| `nan` | 409 | 32.72% |
| `Microsoft` | 103 | 8.24% |
| `Cognizant` | 89 | 7.12% |
| `Accenture` | 89 | 7.12% |
| `Infosys` | 87 | 6.96% |

---

## 6. Duplicate Analysis

- **Total Rows:** 1,250
- **Exact Duplicate Rows:** 0 (0.0%)
- **Status:** Zero Exact Duplicates

---

## 7. Primary-Key Uniqueness

- **Primary Candidate:** `candidate_id`
- **Uniqueness Ratio:** 99.36%
- **Assessment Finding:** Evaluated candidate 'candidate_id': Achieved 99.36% uniqueness with duplicate ID occurrences. No perfectly unique primary key exists currently.

---

## 8. Categorical Consistency

| Column | Inconsistency Identified | Observed Variant Labels | Canonical Standard | Count Affected |
| :--- | :--- | :--- | :--- | :--- |
| `gender` | Case Variation / Casing Drift | `Female, female` | **Female** | 61 |
| `gender` | Case Variation / Casing Drift | `Male, male` | **Male** | 84 |
| `branch` | Semantic Synonym Drift | `Computer Science, CS` | **Computer Science** | 124 |
| `branch` | Semantic Synonym Drift | `Information Technology, IT` | **Information Technology** | 101 |
| `branch` | Semantic Synonym Drift | `Electronics & Communication, ECE` | **Electronics & Communication** | 68 |
| `preferred_location` | Semantic Synonym Drift | `Bengaluru, Bangalore` | **Bengaluru** | 194 |
| `preferred_location` | Semantic Synonym Drift | `Delhi, New Delhi` | **New Delhi** | 107 |
| `employment_type` | Semantic Synonym Drift | `Full Time, Full-time` | **Full Time** | 186 |
| `placement_status` | Case Variation / Casing Drift | `Placed, placed` | **Placed** | 92 |

---

## 9. Outlier Analysis

Statistical IQR bounds and count of candidate outliers flagged for business validation:

| Column | Q1 | Q3 | IQR | Lower Bound | Upper Bound | Outlier Count | Outlier % |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `age` | 21.0 | 23.0 | 2.0 | 18.0 | 26.0 | 3 | 0.24% |
| `cgpa` | 7.0 | 8.55 | 1.55 | 4.67 | 10.88 | 7 | 0.57% |
| `tenth_percentage` | 76.3 | 88.1 | 11.8 | 58.6 | 105.8 | 7 | 0.56% |
| `twelfth_percentage` | 72.7 | 84.5 | 11.8 | 55.0 | 102.2 | 2 | 0.16% |
| `coding_score` | 55.5 | 80.38 | 24.88 | 18.19 | 117.69 | 2 | 0.16% |
| `aptitude_score` | 62.0 | 80.7 | 18.7 | 33.95 | 108.75 | 2 | 0.16% |
| `communication_score` | 60.3 | 80.3 | 20.0 | 30.3 | 110.3 | 3 | 0.24% |
| `technical_score` | 63.02 | 76.3 | 13.27 | 43.11 | 96.21 | 7 | 0.56% |
| `internship_months` | 0.0 | 3.0 | 3.0 | -4.5 | 7.5 | 61 | 4.88% |
| `backlogs` | 0.0 | 1.0 | 1.0 | -1.5 | 2.5 | 52 | 4.16% |
| `salary_lpa` | 5.63 | 11.79 | 6.15 | -3.59 | 21.01 | 6 | 0.72% |

---

## 10. Data Quality Summary

| Data Quality Dimension | Audit Status | Evidence | Risk Severity |
| :--- | :--- | :--- | :--- |
| **Completeness** | `WARNING` | 875 missing values (3.5% of total cells across 20 columns). | Medium |
| **Validity** | `FAIL` | 9 significant domain validity violations detected. | Critical |
| **Uniqueness** | `WARNING` | 0 exact duplicate rows; primary key audit found non-unique candidate IDs. | High |
| **Consistency** | `WARNING` | 9 categorical label discrepancies identified (e.g. Bangalore/Bengaluru, Male/male). | Medium |
| **Distribution Health** | `WARNING` | Heavy skewness observed across 4 numeric variables. | Medium |

---

## 11. Recommended Next Steps

1. **Cleanse and standardise categorical fields** before conducting branch-wise or region-wise salary comparisons.
2. **Isolate and rectify impossible domain outliers** (`cgpa > 10.0`, `age < 18` or `age > 80`, negative internship months).
3. **Establish surrogate composite primary keys** or deduplicate `candidate_id` records before analytical data warehouse ingestion.
4. **Segment missing values by business context** (`salary_lpa` is conditionally absent for unplaced candidates rather than randomly missing).
