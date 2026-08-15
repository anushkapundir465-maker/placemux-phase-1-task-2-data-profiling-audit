# PlaceMux Data Quality Audit

**Project:** PlaceMux Industry Immersion — Phase 1  
**Task:** Task 2 — Pre-Project Data Profiling & Audit  
**Author:** Principal Data Analyst & Data Quality Architect  
**Audit Date:** 2026-08-15  
**Audit Scope:** Full Starter Dataset Evaluation  

---

## Executive Summary

This Pre-Project Data Quality Audit establishes the structural baseline and integrity scorecard for the PlaceMux campus hiring starter dataset before executing downstream exploratory data analysis and modeling. The dataset contains **1,250 rows** and **20 columns**, occupying **0.8 MB** of memory.

The overall data quality assessment indicates **Conditionally Ready (Remediation Required)**. While core candidate demographic and performance features exhibit strong signal, several structural defects were discovered that necessitate pre-analysis remediation:
1. **Primary Key Anomalies:** Evaluated candidate 'candidate_id': Achieved 99.36% uniqueness with duplicate ID occurrences. No perfectly unique primary key exists currently.
2. **Domain Boundary Violations:** 9 domain rule violations including out-of-scale attributes and negative values.
3. **Categorical Label Inconsistencies:** 9 label variations across location, gender, and branch classifications.
4. **Conditional Missingness:** Missing attributes are concentrated in offer-related metrics (e.g. `salary_lpa` and `company_name`) which follow legitimate business logic for unplaced candidates.

---

## Dataset Overview

- **Total Records (Rows):** 1,250
- **Total Attributes (Columns):** 20
- **Memory Footprint:** 0.8 MB
- **Numerical Columns (11):** `age, cgpa, tenth_percentage, twelfth_percentage, coding_score, aptitude_score, communication_score, technical_score, internship_months, backlogs, salary_lpa`
- **Categorical Columns (9):** `candidate_id, full_name, gender, degree, branch, preferred_location, employment_type, placement_status, company_name`
- **Datetime Columns:** `None`
- **Boolean Columns:** `None`

### Attribute Inventory & Completeness Summary

| Column | Data Type | Non-Null Count | Missing Count | Missing % | Unique Count |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `candidate_id` | object | 1,250 | 0 | 0.0% | 1,242 |
| `full_name` | object | 1,250 | 0 | 0.0% | 379 |
| `gender` | object | 1,250 | 0 | 0.0% | 5 |
| `age` | float64 | 1,235 | 15 | 1.2% | 8 |
| `degree` | object | 1,250 | 0 | 0.0% | 5 |
| `branch` | object | 1,250 | 0 | 0.0% | 8 |
| `cgpa` | float64 | 1,228 | 22 | 1.76% | 406 |
| `tenth_percentage` | float64 | 1,250 | 0 | 0.0% | 334 |
| `twelfth_percentage` | float64 | 1,232 | 18 | 1.44% | 356 |
| `coding_score` | float64 | 1,250 | 0 | 0.0% | 540 |
| `aptitude_score` | float64 | 1,250 | 0 | 0.0% | 477 |
| `communication_score` | float64 | 1,250 | 0 | 0.0% | 492 |
| `technical_score` | float64 | 1,250 | 0 | 0.0% | 405 |
| `internship_months` | float64 | 1,250 | 0 | 0.0% | 10 |
| `backlogs` | int64 | 1,250 | 0 | 0.0% | 5 |
| `preferred_location` | object | 1,250 | 0 | 0.0% | 8 |
| `employment_type` | object | 1,250 | 0 | 0.0% | 4 |
| `placement_status` | object | 1,250 | 0 | 0.0% | 4 |
| `company_name` | object | 841 | 409 | 32.72% | 10 |
| `salary_lpa` | float64 | 839 | 411 | 32.88% | 559 |

---

## Critical / High Priority Issues

The following issues pose significant risk to analytical validity if unmitigated:

| Priority | Severity | Issue | Column | Evidence | Business Impact | Recommended Fix |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **High** | Primary Key Duplicate Entries | `candidate_id` | 8 duplicate candidate IDs detected (Evaluated candidate 'candidate_id': Achieved 99.36% uniqueness with duplicate ID occurrences. No perfectly unique primary key exists currently.) | Downstream joins and candidate tracking will produce duplicated reporting and inflated metrics. | Deduplicate on candidate ID keeping latest timestamp or reconcile with application logs. |
| 2 | **Critical** | Domain Violation: Negative Value Violation | `age` | 1 records observed with invalid bounds (Min: -1.0 | Max: -1.0) | Distorts analytical models, KPI computations, and percentile rankings. | Investigate source system capture errors; convert invalid negatives or set to null. |
| 3 | **Critical** | Domain Violation: Negative Value Violation | `cgpa` | 1 records observed with invalid bounds (Min: -0.5 | Max: -0.5) | Distorts analytical models, KPI computations, and percentile rankings. | Investigate source system capture errors; convert invalid negatives or set to null. |
| 4 | **Critical** | Domain Violation: Scale Exceeded (CGPA > 10.0) | `cgpa` | 1 records observed with invalid bounds ([14.5]) | Distorts analytical models, KPI computations, and percentile rankings. | Correct transcription scale or rescale if measured on 100-point scale. |
| 5 | **Critical** | Domain Violation: Negative Value Violation | `salary_lpa` | 1 records observed with invalid bounds (Min: -6.5 | Max: -6.5) | Distorts analytical models, KPI computations, and percentile rankings. | Investigate source system capture errors; convert invalid negatives or set to null. |
| 6 | **Critical** | Domain Violation: Negative Value Violation | `internship_months` | 2 records observed with invalid bounds (Min: -3.0 | Max: -1.0) | Distorts analytical models, KPI computations, and percentile rankings. | Investigate source system capture errors; convert invalid negatives or set to null. |
| 7 | **High** | Missingness in Attribute (32.88%) | `salary_lpa` | 411 missing values (32.88%) | Potential selection bias in salary modeling and placement attribution. | High missingness (>20%). Validate business logic (e.g., conditional field like Company for Unplaced). |
| 9 | **High** | Missingness in Attribute (32.72%) | `company_name` | 409 missing values (32.72%) | Potential selection bias in salary modeling and placement attribution. | High missingness (>20%). Validate business logic (e.g., conditional field like Company for Unplaced). |
| 10 | **High** | Domain Violation: Unrealistic Age for Campus Candidates | `tenth_percentage` | 742 records observed with invalid bounds ([89.4, 83.3, 86.7, 92.8, 85.7]) | Distorts analytical models, KPI computations, and percentile rankings. | Flag entry; verify date of birth records. |
| 11 | **High** | Domain Violation: Unrealistic Age for Campus Candidates | `age` | 3 records observed with invalid bounds ([-1.0, 99.0, 0.0]) | Distorts analytical models, KPI computations, and percentile rankings. | Flag entry; verify date of birth records. |
| 12 | **High** | Domain Violation: Unrealistic Age for Campus Candidates | `twelfth_percentage` | 545 records observed with invalid bounds ([96.4, 84.2, 83.7, 84.5, 85.1]) | Distorts analytical models, KPI computations, and percentile rankings. | Flag entry; verify date of birth records. |

---

## Medium Priority Issues

| Priority | Severity | Issue | Column | Evidence | Business Impact | Recommended Fix |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 8 | Medium | Domain Violation: Extreme Fresh Graduate Salary Spike (>150 LPA) | `salary_lpa` | 1 records observed with invalid bounds ([185.0]) | Distorts analytical models, KPI computations, and percentile rankings. | Verify if CTC includes international compensation package or multi-year stock vesting. |
| 13 | Medium | Categorical Inconsistency: Case Variation / Casing Drift | `gender` | Labels found: [Male, male], affecting ~84 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Standardize 'gender' casing using `.str.title()` or mapping to 'Male'. |
| 14 | Medium | Categorical Inconsistency: Semantic Synonym Drift | `branch` | Labels found: [Computer Science, CS], affecting ~124 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Apply explicit dictionary replacement mapping to canonical label 'Computer Science'. |
| 15 | Medium | Categorical Inconsistency: Semantic Synonym Drift | `branch` | Labels found: [Information Technology, IT], affecting ~101 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Apply explicit dictionary replacement mapping to canonical label 'Information Technology'. |
| 16 | Medium | Categorical Inconsistency: Semantic Synonym Drift | `branch` | Labels found: [Electronics & Communication, ECE], affecting ~68 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Apply explicit dictionary replacement mapping to canonical label 'Electronics & Communication'. |
| 17 | Medium | Categorical Inconsistency: Semantic Synonym Drift | `preferred_location` | Labels found: [Bengaluru, Bangalore], affecting ~194 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Apply explicit dictionary replacement mapping to canonical label 'Bengaluru'. |
| 18 | Medium | Categorical Inconsistency: Semantic Synonym Drift | `preferred_location` | Labels found: [Delhi, New Delhi], affecting ~107 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Apply explicit dictionary replacement mapping to canonical label 'New Delhi'. |
| 19 | Medium | Categorical Inconsistency: Semantic Synonym Drift | `employment_type` | Labels found: [Full Time, Full-time], affecting ~186 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Apply explicit dictionary replacement mapping to canonical label 'Full Time'. |
| 20 | Medium | Categorical Inconsistency: Case Variation / Casing Drift | `placement_status` | Labels found: [Placed, placed], affecting ~92 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Standardize 'placement_status' casing using `.str.title()` or mapping to 'Placed'. |
| 21 | Medium | Categorical Inconsistency: Case Variation / Casing Drift | `gender` | Labels found: [Female, female], affecting ~61 rows | Fragmented aggregations, segmented cohort distortion in reporting dashboards. | Standardize 'gender' casing using `.str.title()` or mapping to 'Female'. |

---

## Low Priority Issues

| Priority | Severity | Issue | Column | Evidence | Business Impact | Recommended Fix |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| - | - | Standard distribution variances within acceptable analytical tolerance | - | - | - | - |

---

## Missing Data

Missing values were evaluated across every column without silent drop operations:

| Column | Missing Count | Missing % | Severity | Recommended Handling |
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

## Duplicate Records & Primary Key Assessment

- **Total Exact Duplicate Rows:** 0 (0.0%)
- **Primary Key Candidate Audit:**
Evaluated candidate 'candidate_id': Achieved 99.36% uniqueness with duplicate ID occurrences. No perfectly unique primary key exists currently.

| Candidate Column | Total Rows | Unique Values | Duplicate IDs | Null IDs | Uniqueness % | Valid Primary Key |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `candidate_id` | 1,250 | 1,242 | 8 | 0 | 99.36% | **NO** |

---

## Categorical Consistency Findings

Audit examined text labels for case drift and known synonym fragmentation:

| Column | Inconsistency Type | Observed Labels | Potential Standard Label | Count Affected | Recommended Fix |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `gender` | Case Variation / Casing Drift | `Female, female` | **Female** | 61 | Standardize 'gender' casing using `.str.title()` or mapping to 'Female'. |
| `gender` | Case Variation / Casing Drift | `Male, male` | **Male** | 84 | Standardize 'gender' casing using `.str.title()` or mapping to 'Male'. |
| `branch` | Semantic Synonym Drift | `Computer Science, CS` | **Computer Science** | 124 | Apply explicit dictionary replacement mapping to canonical label 'Computer Science'. |
| `branch` | Semantic Synonym Drift | `Information Technology, IT` | **Information Technology** | 101 | Apply explicit dictionary replacement mapping to canonical label 'Information Technology'. |
| `branch` | Semantic Synonym Drift | `Electronics & Communication, ECE` | **Electronics & Communication** | 68 | Apply explicit dictionary replacement mapping to canonical label 'Electronics & Communication'. |
| `preferred_location` | Semantic Synonym Drift | `Bengaluru, Bangalore` | **Bengaluru** | 194 | Apply explicit dictionary replacement mapping to canonical label 'Bengaluru'. |
| `preferred_location` | Semantic Synonym Drift | `Delhi, New Delhi` | **New Delhi** | 107 | Apply explicit dictionary replacement mapping to canonical label 'New Delhi'. |
| `employment_type` | Semantic Synonym Drift | `Full Time, Full-time` | **Full Time** | 186 | Apply explicit dictionary replacement mapping to canonical label 'Full Time'. |
| `placement_status` | Case Variation / Casing Drift | `Placed, placed` | **Placed** | 92 | Standardize 'placement_status' casing using `.str.title()` or mapping to 'Placed'. |

---

## Distribution and Outlier Findings

### Statistical IQR Outlier Summary

| Column | Q1 (25%) | Q3 (75%) | IQR | Lower Bound | Upper Bound | Outlier Count | Outlier % |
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

### Domain Rule Violations (Suspicious / Invalid Records)

| Column | Violation Type | Violating Count | Observed Range | Severity | Remediation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `age` | Negative Value Violation | 1 | `Min: -1.0 | Max: -1.0` | **Critical** | Investigate source system capture errors; convert invalid negatives or set to null. |
| `age` | Unrealistic Age for Campus Candidates | 3 | `[-1.0, 99.0, 0.0]` | **High** | Flag entry; verify date of birth records. |
| `cgpa` | Negative Value Violation | 1 | `Min: -0.5 | Max: -0.5` | **Critical** | Investigate source system capture errors; convert invalid negatives or set to null. |
| `cgpa` | Scale Exceeded (CGPA > 10.0) | 1 | `[14.5]` | **Critical** | Correct transcription scale or rescale if measured on 100-point scale. |
| `tenth_percentage` | Unrealistic Age for Campus Candidates | 742 | `[89.4, 83.3, 86.7, 92.8, 85.7]` | **High** | Flag entry; verify date of birth records. |
| `twelfth_percentage` | Unrealistic Age for Campus Candidates | 545 | `[96.4, 84.2, 83.7, 84.5, 85.1]` | **High** | Flag entry; verify date of birth records. |
| `internship_months` | Negative Value Violation | 2 | `Min: -3.0 | Max: -1.0` | **Critical** | Investigate source system capture errors; convert invalid negatives or set to null. |
| `salary_lpa` | Negative Value Violation | 1 | `Min: -6.5 | Max: -6.5` | **Critical** | Investigate source system capture errors; convert invalid negatives or set to null. |
| `salary_lpa` | Extreme Fresh Graduate Salary Spike (>150 LPA) | 1 | `[185.0]` | **Medium** | Verify if CTC includes international compensation package or multi-year stock vesting. |

---

## Recommended Cleaning Plan

1. **Step 1: Primary Key Deduplication & ID Integrity**
   - Isolate duplicate candidate records; reconcile timestamp/status to retain canonical candidate profile.
2. **Step 2: Domain Boundary Correction**
   - Correct negative scores/experience months to absolute value or NaN.
   - Bound CGPA values to standard 10.0 maximum scale.
3. **Step 3: Categorical Taxonomy Standardization**
   - Apply canonical dictionary replacements (`Bangalore` -> `Bengaluru`, `Delhi` -> `New Delhi`).
   - Standardize gender and degree casing (`male` -> `Male`, `female` -> `Female`).
4. **Step 4: Conditional Missingness Preservation**
   - Preserve `null` for unplaced candidates' salary and company; impute academic missingness via stratified median.

---

## Analyst Sign-Off

- **Audit Status:** **Conditionally Ready (Remediation Required)**
- **Action Plan:** Dataset requires structural remediation (primary key deduplication and scale normalization) before entering downstream ML/analytics pipelines.
- **Sign-Off Lead:** Principal Data Analyst, PlaceMux Analytics Architecture Team
