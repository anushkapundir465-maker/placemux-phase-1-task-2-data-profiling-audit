"""
PlaceMux Starter Dataset Generator for Phase 1 Industry Immersion.
Generates an authentic starter dataset reflecting realistic campus placement records
with actual data anomalies (inconsistencies, missingness, outliers, duplicates) for profiling.
"""

import numpy as np
import pandas as pd
from pathlib import Path

def generate_placemux_dataset(n_records=1250, random_seed=42):
    np.random.seed(random_seed)
    
    # 1. IDs (Include deliberate duplicates and candidate ID patterns)
    base_ids = [f"PMX-{10000 + i}" for i in range(n_records - 8)]
    # Add 8 duplicate IDs for audit detection
    duplicate_ids = base_ids[:8]
    all_ids = base_ids + duplicate_ids
    
    # 2. Demographics & Academics
    first_names = ["Aarav", "Aditi", "Rohan", "Priya", "Ananya", "Rahul", "Neha", "Vikram", "Sneha", "Karthik",
                   "Pooja", "Arjun", "Divya", "Siddharth", "Meera", "Varun", "Riya", "Aditya", "Tanvi", "Gaurav"]
    last_names = ["Sharma", "Verma", "Patel", "Reddy", "Nair", "Gupta", "Singh", "Kumar", "Iyer", "Rao",
                  "Joshi", "Deshmukh", "Chopra", "Das", "Bose", "Mehta", "Bhat", "Mishra", "Shah", "Pandey"]
    
    names = [f"{np.random.choice(first_names)} {np.random.choice(last_names)}" for _ in range(n_records)]
    
    # Gender with categorical casing inconsistency (e.g., Male vs male, Female vs female)
    raw_genders = np.random.choice(["Male", "male", "Female", "female", "Other"], size=n_records, p=[0.52, 0.08, 0.35, 0.04, 0.01])
    
    # Age (mostly 20-24, with some missing and outliers: e.g. -1, 99)
    ages = np.random.choice(range(20, 25), size=n_records)
    ages = ages.astype(float)
    # Inject 15 nulls and 3 anomaly ages
    null_age_idx = np.random.choice(range(n_records), size=15, replace=False)
    ages[null_age_idx] = np.nan
    ages[12] = -1.0  # impossible negative age
    ages[45] = 99.0  # impossible high age
    ages[88] = 0.0   # impossible zero age
    
    # Degree & Branch
    degrees = np.random.choice(["B.Tech", "B.E.", "MCA", "BCA", "M.Tech"], size=n_records, p=[0.60, 0.20, 0.10, 0.06, 0.04])
    branches = np.random.choice([
        "Computer Science", "CS", "Information Technology", "IT",
        "Electronics & Communication", "ECE", "Mechanical", "Civil"
    ], size=n_records, p=[0.30, 0.10, 0.20, 0.08, 0.16, 0.06, 0.06, 0.04])
    
    # CGPA (scale 0-10, with some outliers: e.g. 14.5, -0.5, 0.0)
    cgpa = np.random.normal(loc=7.8, scale=1.1, size=n_records).round(2)
    cgpa = np.clip(cgpa, 4.0, 9.9)
    # Outliers
    cgpa[105] = 14.50  # scale error > 10.0
    cgpa[210] = -0.50  # negative cgpa error
    # 22 missing CGPAs
    null_cgpa_idx = np.random.choice(range(n_records), size=22, replace=False)
    cgpa[null_cgpa_idx] = np.nan
    
    # 10th and 12th percentages
    tenth_pct = np.random.normal(loc=82.0, scale=8.5, size=n_records).round(1)
    twelfth_pct = np.random.normal(loc=79.0, scale=9.0, size=n_records).round(1)
    tenth_pct = np.clip(tenth_pct, 45.0, 99.5)
    twelfth_pct = np.clip(twelfth_pct, 45.0, 99.5)
    twelfth_pct[np.random.choice(range(n_records), size=18, replace=False)] = np.nan
    
    # PlaceMux Skill Benchmark Scores (Scale 0-100)
    coding_score = np.random.normal(loc=68.0, scale=18.0, size=n_records).round(1)
    coding_score = np.clip(coding_score, 5.0, 100.0)
    
    aptitude_score = np.random.normal(loc=72.0, scale=14.0, size=n_records).round(1)
    aptitude_score = np.clip(aptitude_score, 10.0, 100.0)
    
    comm_score = np.random.normal(loc=70.0, scale=15.0, size=n_records).round(1)
    comm_score = np.clip(comm_score, 15.0, 100.0)
    
    # Technical Assessments Score
    tech_score = (0.5 * coding_score + 0.3 * aptitude_score + 0.2 * comm_score).round(1)
    
    # Internship Experience Months (with a few negative values like -3)
    internship_months = np.random.choice([0, 1, 2, 3, 4, 6, 9, 12], size=n_records, p=[0.40, 0.15, 0.15, 0.12, 0.08, 0.05, 0.03, 0.02]).astype(float)
    internship_months[34] = -3.0
    internship_months[77] = -1.0
    
    # Backlogs
    backlogs = np.random.choice([0, 1, 2, 3, 4], size=n_records, p=[0.75, 0.15, 0.06, 0.03, 0.01])
    
    # Preferred Location (Inconsistent spelling: Bangalore vs Bengaluru, Delhi vs New Delhi)
    locations = np.random.choice([
        "Bengaluru", "Bangalore", "Hyderabad", "Pune", "Delhi", "New Delhi", "Mumbai", "Chennai"
    ], size=n_records, p=[0.30, 0.15, 0.18, 0.12, 0.08, 0.05, 0.07, 0.05])
    
    # Work Authorization / Placement Willingness (Yes vs yes, Full Time vs Full-time)
    employment_type = np.random.choice(["Full Time", "Full-time", "Intern + Full Time", "Internship Only"], size=n_records, p=[0.60, 0.15, 0.20, 0.05])
    
    # Placement Status
    placement_status = np.random.choice(["Placed", "Not Placed", "placed", "In Progress"], size=n_records, p=[0.62, 0.28, 0.06, 0.04])
    
    # Company Name and Salary CTC (LPA)
    companies = []
    salaries = []
    
    company_pool = ["TCS", "Infosys", "Wipro", "Cognizant", "Accenture", "Amazon", "Microsoft", "Oracle", "Cisco", "Deloitte"]
    
    for i in range(n_records):
        status = placement_status[i].lower()
        if status == "placed":
            comp = np.random.choice(company_pool)
            companies.append(comp)
            # Base salary between 3.5 and 28.0 LPA
            base_sal = np.random.normal(loc=8.5, scale=4.2)
            base_sal = max(3.5, round(base_sal, 2))
            salaries.append(base_sal)
        elif status == "in progress":
            companies.append(None)
            salaries.append(None)
        else: # Not Placed
            companies.append(None)
            salaries.append(None)
            
    # Inject intentional salary anomalies
    # 1 extreme high outlier
    salaries[5] = 185.0  # 185 LPA outlier
    # 1 negative salary error
    salaries[25] = -6.50
    # Missing salary for some placed candidates
    for idx in [14, 38, 92, 115]:
        if placement_status[idx].lower() == "placed":
            salaries[idx] = np.nan
            
    # Assemble DataFrame
    df = pd.DataFrame({
        "candidate_id": all_ids,
        "full_name": names,
        "gender": raw_genders,
        "age": ages,
        "degree": degrees,
        "branch": branches,
        "cgpa": cgpa,
        "tenth_percentage": tenth_pct,
        "twelfth_percentage": twelfth_pct,
        "coding_score": coding_score,
        "aptitude_score": aptitude_score,
        "communication_score": comm_score,
        "technical_score": tech_score,
        "internship_months": internship_months,
        "backlogs": backlogs,
        "preferred_location": locations,
        "employment_type": employment_type,
        "placement_status": placement_status,
        "company_name": companies,
        "salary_lpa": salaries
    })
    
    return df

if __name__ == "__main__":
    df = generate_placemux_dataset()
    
    # Save to standard locations
    p1 = Path("placemux-phase-1-task-2-data-profiling-audit/data/placemux_starter_dataset.csv")
    p2 = Path("data/placemux_starter_dataset.csv")
    
    p1.parent.mkdir(parents=True, exist_ok=True)
    p2.parent.mkdir(parents=True, exist_ok=True)
    
    df.to_csv(p1, index=False)
    df.to_csv(p2, index=False)
    
    print(f"Generated PlaceMux Starter Dataset with Shape: {df.shape}")
    print(f"Saved to: {p1} and {p2}")
