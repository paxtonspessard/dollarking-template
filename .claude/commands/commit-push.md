# Commit and Push to GitHub

Commit all changes to the codebase and push to GitHub.

## What this command does:
- Checks git status to see what files have changed
- Stages all changes (git add .)
- Asks for a commit message or suggests one based on changes
- Creates a properly formatted commit
- Pushes to GitHub
- Confirms success

## Usage:
```
/commit-push
```

When you run this command, I will:

1. **Check git status** to see what files have changed
2. **Stage all changes** using `git add .`
3. **Ask you for a commit message** (or suggest one based on the changes)
4. **Create the commit** with the message in this format:
   ```
   [Your message or my suggested message]

   🤖 Generated with [Claude Code](https://claude.com/claude-code)

   Co-Authored-By: Claude <noreply@anthropic.com>
   ```
5. **Push to GitHub** using `git push`
6. **Confirm success** and show the commit hash

**Important notes:**
- If there are no changes to commit, I'll inform you
- If the push fails, I'll show the error and suggest solutions
- The process is quick and efficient
