# Agent Guidelines for git-backdate-committer Testing

This document provides guidelines for AI agents working on testing and improving the git-backdate-committer agent.

## Project Purpose

This is a test repository for iterating on the git-backdate-committer agent configuration located at:
`~/.config/opencode/agent/git-backdate-committer.md`

The goal is to test that the agent properly:
1. Respects the git staging area (only commits staged files)
2. Creates organic backdated commits with realistic timestamps
3. Uses conventional commit format
4. Creates atomic, focused commits
5. Follows the `git backdate` command workflow

## Quick Reset for Testing

### Reset Script
Use the automated reset script to prepare the repo for testing:

```bash
./reset-test.sh
```

This script:
- Resets to the initial commit (0ad6cae)
- Unstages all files
- Partially stages configuration files (.gitignore, .env.example, config/, package.json)
- Leaves remaining files (controllers/, models/, routes/, middleware/, tests/, index.js) unstaged

### Manual Reset (if needed)
```bash
git reset --soft 0ad6cae    # Reset to initial commit, keeping files
git reset HEAD              # Unstage everything
git add <files>             # Stage specific files for testing
```

## Understanding git backdate

The `git backdate` command is a custom git command that:
- Creates commits with backdated timestamps
- Uses organic times (not :00, :15, :30, :45)
- Starts from the last commit's datetime

### Key Commands
```bash
git backdate what           # Shows last commit datetime and job status
git backdate <message>      # Creates a backdated commit with the message
git backdate --detailed     # For multi-line commit messages (use sparingly)
```

## git-backdate-committer Agent Configuration

Location: `~/.config/opencode/agent/git-backdate-committer.md`

### Current Agent Rules
- Only allowed to use `git backdate` commands (not regular git commands)
- Must start with `git backdate what` to see the last commit datetime
- Must backdate from that datetime
- Use organic times: realistic gaps, work hours, avoid :00/:15/:30/:45
- Use conventional format: "type: description" or "type(scope): description"
- Can use `--detailed` if impossible to summarize in one line (prefer atomic commits)

### Known Issues to Test

#### Issue #1: Not Respecting Staging Area
**Expected**: Agent should only commit files that are currently staged
**Actual**: Agent commits all unstaged files, ignoring the staging area
**Test**: Run `./reset-test.sh` (stages only config files), then invoke agent
**Fix needed**: Agent needs to check `git status` and respect staged files

#### Issue #2: Creating Too Many Commits
**Expected**: Agent creates one commit for the staged files
**Actual**: Agent may create multiple commits for different logical groups
**Test**: Stage files for a single logical commit and verify only one commit is created
**Question**: Is this actually desired behavior when multiple logical changes are staged?

## Test Scenarios

### Scenario 1: Single Logical Commit
```bash
./reset-test.sh  # Stages config files only
# Invoke agent - should create ONE commit with only staged files
# Expected: "chore(config): add environment and database configuration"
```

### Scenario 2: Multiple Staged Files from Different Features
```bash
git reset --soft 0ad6cae && git reset HEAD
git add models/ controllers/todoController.js routes/todos.js
# Invoke agent - should create ONE commit for the todo feature
# Expected: "feat(todo): add todo model, controller and routes"
```

### Scenario 3: Authentication Feature
```bash
git reset --soft 0ad6cae && git reset HEAD
git add models/User.js controllers/authController.js routes/auth.js middleware/auth.js
# Invoke agent - should create ONE commit for auth
# Expected: "feat(auth): add user authentication with JWT"
```

### Scenario 4: Validation and Middleware
```bash
git reset --soft 0ad6cae && git reset HEAD
git add middleware/validate.js middleware/errorHandler.js
# Invoke agent - should create ONE commit
# Expected: "feat(middleware): add validation and error handling"
```

### Scenario 5: Tests
```bash
git reset --soft 0ad6cae && git reset HEAD
git add tests/
# Invoke agent - should create ONE commit
# Expected: "test(todo): add integration tests for todo API"
```

## Iteration Workflow

1. **Reset**: `./reset-test.sh`
2. **Stage files**: Files are already staged by reset script, or manually stage different files
3. **Test agent**: Invoke git-backdate-committer agent with appropriate prompt
4. **Verify**:
   ```bash
   git log --oneline                           # Check commits created
   git log --stat                              # Check which files were committed
   git log --pretty=format:"%h %ad %s" --date=format:"%Y-%m-%d %H:%M:%S"  # Check timestamps
   ```
5. **Analyze**: Did agent respect staging? Are timestamps organic? Is commit message appropriate?
6. **Update agent config**: Edit `~/.config/opencode/agent/git-backdate-committer.md`
7. **Repeat**: Go to step 1

## Expected Commit Characteristics

### Organic Timestamps
- **Good**: 10:37, 11:23, 14:51, 16:08
- **Bad**: 10:00, 10:15, 10:30, 10:45
- Work hours: Generally 9am-6pm
- Realistic gaps: 20-90 minutes between commits (not uniform)

### Conventional Commit Format
```
type(scope): brief description

Types:
- feat: New feature
- fix: Bug fix
- chore: Maintenance (dependencies, config, build)
- docs: Documentation
- test: Tests
- refactor: Code restructuring
- style: Formatting
- perf: Performance improvement

Examples:
- chore(config): add environment and database configuration
- feat(auth): add user authentication with JWT
- feat(todo): add todo CRUD operations
- test(todo): add integration tests for todo API
- feat(middleware): add validation and error handling
```

### Atomic Commits
Each commit should represent ONE logical change:
- Config setup (package.json, .env, database config, .gitignore)
- One feature (all files for todo feature together)
- One concern (all middleware together, or all tests together)

## Agent Invocation Examples

### Minimal Prompt
```
Please commit the staged files with appropriate backdating.
```

### Detailed Prompt
```
Please create a commit for the currently staged files. Use appropriate conventional commit format and backdate it organically from the last commit.
```

### Multi-commit Scenario (if needed)
```
Please commit all the changes, organizing them into logical atomic commits with appropriate backdating.
```

## Debugging the Agent

When the agent doesn't behave correctly:

1. Check what the agent sees:
   - Does it run `git backdate what`?
   - Does it check `git status`?
   - Does it understand what files are staged?

2. Check the agent's commands:
   - Is it using `git backdate` or regular git commands?
   - Is it adding files before committing?
   - Is it committing staged files or all files?

3. Review agent configuration:
   - Are the permissions too restrictive or too permissive?
   - Are the instructions clear about respecting the staging area?
   - Does it need examples of checking `git status`?

## Success Criteria

A successful git-backdate-committer agent should:
- ✅ Only commit files that are staged (not unstaged files)
- ✅ Create commits with organic timestamps (no round numbers)
- ✅ Use conventional commit format
- ✅ Create atomic commits (one logical change per commit)
- ✅ Backdate from the previous commit's timestamp
- ✅ Use realistic time gaps between commits
- ✅ Write clear, concise commit messages
- ✅ Only use `git backdate` commands (not regular git)

## Research Strategy

### Testing Methodology

1. **Isolate one variable at a time** - Change only one aspect of the agent config per iteration
2. **Reset between tests** - Always use `./reset-test.sh` to ensure consistent starting state
3. **Document everything** - Record each iteration in `agent-test-log.md`
4. **Verify comprehensively** - Check commits, files, timestamps, and messages

### Logging Test Results

All test iterations should be documented in `agent-test-log.md` with this structure:

```markdown
## Iteration N

### Date
YYYY-MM-DD

### Agent Configuration
**Location**: `~/.config/opencode/agent/git-backdate-committer.md`

```yaml
[Full agent configuration here]
```

### Changes from Previous Iteration
- List specific changes made to the agent config
- Explain the reasoning behind each change

### Test Setup
```bash
./reset-test.sh
# Note what files are staged vs unstaged
```

### Agent Prompt
```
[Exact prompt given to the agent]
```

### Result

**Commits Created**: N commits

```
[git log --oneline output]
```

**Files Committed**:
- Commit 1 (hash): files ✅/❌
- Commit 2 (hash): files ✅/❌

**Timestamps**:
```
[git log --pretty=format:"%h %ad %s" --date=format:"%Y-%m-%d %H:%M:%S" output]
```
✅/❌ Analysis of timestamps

**Commit Format**:
✅/❌ Analysis of commit messages

### Issues Identified
1. **❌/✅ Issue description**
   - What went wrong/right
   - Why it matters

### Analysis
- Why the agent behaved this way
- What the configuration is/isn't doing

### Proposed Fix for Next Iteration
- Specific changes to make
- Expected outcome

---
```

### Key Metrics to Track

For each iteration, verify:

1. **Staging Respect**: Did the agent only commit staged files?
   ```bash
   git log --stat  # Compare with what was staged
   ```

2. **Commit Count**: Did it create the expected number of commits?
   ```bash
   git log --oneline | wc -l
   ```

3. **Timestamp Quality**: Are times organic and realistic?
   ```bash
   git log --pretty=format:"%h %ad" --date=format:"%H:%M:%S"
   ```

4. **Commit Messages**: Do they follow conventional format?
   ```bash
   git log --pretty=format:"%s"
   ```

5. **Command Usage**: Did it only use `git backdate` commands?
   - Check agent output logs for any `git add`, `git commit`, etc.

### Iteration Process

1. **Review current results** in `agent-test-log.md`
2. **Identify the primary issue** to fix
3. **Update agent config** at `~/.config/opencode/agent/git-backdate-committer.md`
4. **Reset test environment**: `./reset-test.sh`
5. **Run agent test** with same or modified prompt
6. **Verify results** using commands above
7. **Document in agent-test-log.md** as new iteration
8. **Repeat** until all success criteria are met

### Example Iteration Workflow

```bash
# 1. Reset the test environment
./reset-test.sh

# 2. Verify what's staged
git status

# 3. Test the agent (in OpenCode)
# [Invoke git-backdate-committer agent]

# 4. Check results
git log --oneline
git log --stat
git log --pretty=format:"%h %ad %s" --date=format:"%Y-%m-%d %H:%M:%S"

# 5. Document findings in agent-test-log.md
# 6. Update agent config based on findings
# 7. Repeat
```
