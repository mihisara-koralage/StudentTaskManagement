| CI ID | Configuration Item | Type | Owner | Version/Status |
| :--- | :--- | :--- | :--- | :--- |
| CI-01 | Source code | Software | Team | v0.1 |
| CI-02 | README | Documentation | Team | v0.1 |
| CI-03 | SCM record | Documentation | SCM Lead | v0.1 |
| CI-04 | Test cases | Test artifact | Reviewer | v0.1 |
| CI-05 | Build/configuration files | Configuration | Developer | v0.1 |
```[cite: 1]

Branching Strategy
main:
Stable integrated version.
feature/CR-02-ui:
UI development.
feature/CR-03-validation:
Validation development.

Integration Test:
PASS

Final Baseline
Baseline ID: BL-02
Version: v2.0.0
Changes Included:
CR-01
CR-02
CR-03
CR-04
Branches:
main
feature/CR-02-ui
feature/CR-03-validation
feature/CR-04-final-improvement
Conflicts:
CON-01
Pull Requests:
PR-01
Final Status:
Approved


