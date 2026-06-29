Branching Strategy

Never work directly on main

Forbidden:
git checkout main
# make changes
git push origin main


Allowed:
git checkout main
git pull origin main

git checkout -b feature/qa-runs

Naming Convention

Features:
feature/providers
feature/checklists
feature/qa-runs
feature/slack

Fixes:
fix/auth-tests
fix/sidebar-navigation

Documentation:
docs/onboarding
docs/architecture

Pull Requests

Requirements:

* Tests passing
* Lint passing
* Typecheck passing
* Documentation updated
* Approved by another developer
