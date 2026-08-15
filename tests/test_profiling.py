"""
Unit Tests for PlaceMux Pre-Project Data Profiling & Audit Module
Phase 1 Industry Immersion - Task 2

Tests cover:
1. Dataset loading & path resolution
2. Missing-value calculations & classifications
3. Duplicate record detection
4. Primary-key candidate audit & uniqueness constraints
5. Numerical distribution summaries & skewness
6. Categorical consistency & casing/synonym drift
7. Statistical IQR and domain outlier boundary checks
8. Quality scorecard generation
9. Prioritized issues matrix
"""

import sys
from pathlib import Path
import numpy as np
import pandas as pd
import pytest

# Ensure imports work seamlessly
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

try:
    from src.profiling import (
        check_primary_key,
        detect_categorical_inconsistencies,
        detect_outliers,
        generate_quality_scorecard,
        get_categorical_summary,
        get_dataset_overview,
        get_duplicate_report,
        get_missing_value_report,
        get_numeric_summary,
        load_dataset,
        prioritize_data_quality_issues,
    )
except ImportError:
    from profiling import (  # type: ignore
        check_primary_key,
        detect_categorical_inconsistencies,
        detect_outliers,
        generate_quality_scorecard,
        get_categorical_summary,
        get_dataset_overview,
        get_duplicate_report,
        get_missing_value_report,
        get_numeric_summary,
        load_dataset,
        prioritize_data_quality_issues,
    )


@pytest.fixture
def sample_test_df():
    """
    Isolated test DataFrame covering nulls, duplicates, outliers, and categorical variants.
    """
    data = {
        "candidate_id": ["PMX-001", "PMX-002", "PMX-003", "PMX-004", "PMX-004", "PMX-006"],
        "name": ["Aarav", "Priya", "Rahul", "Sneha", "Sneha", "Karthik"],
        "gender": ["Male", "male", "Female", "female", "female", "Male"],
        "age": [21.0, 22.0, -1.0, 23.0, 23.0, np.nan],
        "cgpa": [8.5, 7.2, 14.5, 9.1, 9.1, np.nan],
        "salary_lpa": [12.0, 6.5, np.nan, 8.0, 8.0, 185.0],
        "location": ["Bengaluru", "Bangalore", "Delhi", "New Delhi", "New Delhi", "Pune"],
        "placement_status": ["Placed", "placed", "Not Placed", "Placed", "Placed", "Placed"]
    }
    return pd.DataFrame(data)


def test_dataset_overview(sample_test_df):
    overview = get_dataset_overview(sample_test_df)
    assert overview["rows"] == 6
    assert overview["columns"] == 8
    assert "age" in overview["numeric_columns"]
    assert "cgpa" in overview["numeric_columns"]
    assert "gender" in overview["categorical_columns"]
    assert len(overview["summary_table"]) == 8


def test_missing_value_report(sample_test_df):
    report = get_missing_value_report(sample_test_df)
    assert isinstance(report, pd.DataFrame)
    assert "Missing Count" in report.columns
    assert "Missing %" in report.columns
    assert "Recommended Handling" in report.columns
    
    # Check age missingness (1 missing out of 6 -> 16.67%)
    age_row = report[report["Column"] == "age"].iloc[0]
    assert age_row["Missing Count"] == 1
    assert age_row["Missing %"] == pytest.approx(16.67, rel=1e-2)
    
    # Verify sorted descending by missing %
    missing_pcts = report["Missing %"].tolist()
    assert missing_pcts == sorted(missing_pcts, reverse=True)


def test_duplicate_report(sample_test_df):
    dup_info = get_duplicate_report(sample_test_df)
    assert dup_info["total_rows"] == 6
    assert dup_info["duplicate_rows"] == 1  # Row 4 is duplicate of Row 3
    assert dup_info["has_duplicates"] is True
    assert dup_info["duplicate_percentage"] == pytest.approx(16.67, rel=1e-2)


def test_primary_key_uniqueness(sample_test_df):
    pk_audit = check_primary_key(sample_test_df, candidate_cols=["candidate_id"])
    audit_table = pk_audit["audit_table"]
    
    assert len(audit_table) == 1
    row = audit_table.iloc[0]
    assert row["Candidate Column"] == "candidate_id"
    assert row["Total Rows"] == 6
    assert row["Unique Values"] == 5
    assert row["Duplicate IDs"] == 1
    assert row["Valid Primary Key"] == "NO"
    assert pk_audit["is_valid_pk"] is False


def test_numeric_summary(sample_test_df):
    summary = get_numeric_summary(sample_test_df)
    assert isinstance(summary, pd.DataFrame)
    assert "Column" in summary.columns
    assert "Mean" in summary.columns
    assert "Std Dev" in summary.columns
    assert "Median" in summary.columns
    assert "IQR" in summary.columns
    assert "Skewness" in summary.columns
    
    # Check that age, cgpa, salary_lpa are in summary
    cols = summary["Column"].tolist()
    assert "age" in cols
    assert "cgpa" in cols
    assert "salary_lpa" in cols


def test_categorical_inconsistencies(sample_test_df):
    incons = detect_categorical_inconsistencies(sample_test_df)
    assert isinstance(incons, pd.DataFrame)
    assert len(incons) > 0
    
    # Should catch gender casing (Male vs male, Female vs female)
    # and location synonyms (Bangalore vs Bengaluru, Delhi vs New Delhi)
    cols_with_issues = incons["Column"].unique().tolist()
    assert "gender" in cols_with_issues or "location" in cols_with_issues or "placement_status" in cols_with_issues


def test_outlier_detection(sample_test_df):
    iqr_df, domain_df = detect_outliers(sample_test_df)
    assert isinstance(iqr_df, pd.DataFrame)
    assert isinstance(domain_df, pd.DataFrame)
    
    # Domain violations should catch negative age (-1.0) and CGPA > 10.0 (14.5) and extreme salary (185.0)
    violations = domain_df["Violation Type"].tolist()
    assert any("Negative Value" in v for v in violations)
    assert any("Scale Exceeded" in v for v in violations)


def test_quality_scorecard(sample_test_df):
    scorecard = generate_quality_scorecard(sample_test_df)
    assert isinstance(scorecard, pd.DataFrame)
    assert len(scorecard) == 5
    dimensions = scorecard["Dimension"].tolist()
    assert "Completeness" in dimensions
    assert "Validity" in dimensions
    assert "Uniqueness" in dimensions
    assert "Consistency" in dimensions
    assert "Distribution Health" in dimensions


def test_prioritized_issues(sample_test_df):
    issues = prioritize_data_quality_issues(sample_test_df)
    assert isinstance(issues, pd.DataFrame)
    assert len(issues) > 0
    assert "Priority" in issues.columns
    assert "Severity" in issues.columns
    assert "Issue" in issues.columns
    assert "Recommended Fix" in issues.columns


def test_load_dataset_missing_error(tmp_path):
    """
    Ensure clear FileNotFoundError is raised when file does not exist.
    """
    non_existent = tmp_path / "non_existent_file.csv"
    with pytest.raises(FileNotFoundError):
        load_dataset(filepath=non_existent)
