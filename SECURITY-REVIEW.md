# Docker test isolation security review

Scope: AI reviews of the Docker test guard and isolated permission-canary
harness in the separate `SWE-599-pilot-prep` directory. These reviews are not
human security approval or a guarantee of security.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | `tools/docker_test_guard.py` | 65–69, 154–169 | A network may be replaced between ownership verification and container creation, potentially allowing external connectivity. **Open.** | 8/10 |
| 2 | 🟠 HIGH | `tools/docker_test_guard.py` | Earlier revision | Duplicate network options and unrestricted mounts could bypass isolation. **Fixed and re-reviewed.** | 9/10 |
| 3 | 🟡 MEDIUM | `tools/docker_test_guard.py` | Earlier revision | Multiple-target inspection and unrestricted listings could expose unrelated Docker resources. **Fixed and re-reviewed.** | 9/10 |

The open finding must be addressed and reviewed before running the isolated
permission canary. The prior stub runner launch and teardown passed; that
test did not run the permission canary or authorize real provider calls.
