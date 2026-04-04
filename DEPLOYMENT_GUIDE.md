# GitHub Deployment Guide
## Campus Lost & Found Project

Complete step-by-step instructions to deploy your local project to GitHub.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Step 1: Initialize Git Locally](#step-1-initialize-git-locally)
3. [Step 2: Create GitHub Repository](#step-2-create-github-repository)
4. [Step 3: Add Files to Git](#step-3-add-files-to-git)
5. [Step 4: Create Initial Commit](#step-4-create-initial-commit)
6. [Step 5: Connect to Remote Repository](#step-5-connect-to-remote-repository)
7. [Step 6: Push to GitHub](#step-6-push-to-github)
8. [Step 7: Verify on GitHub](#step-7-verify-on-github)
9. [Future Updates Workflow](#future-updates-workflow)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- ✅ Git installed ([Download here](https://git-scm.com/))
- ✅ GitHub account ([Create one here](https://github.com/))
- ✅ Git configured with your credentials
- ✅ SSH key set up (optional but recommended) on GitHub

### Configure Git (First Time Only)

```bash
git config --global user.name "Your Full Name"
git config --global user.email "your.email@example.com"
```

---

## Step 1: Initialize Git Locally

Open PowerShell/Terminal and navigate to your project folder:

```bash
cd "c:\Users\hp\OneDrive\Desktop\campus-lost-and-found"
```

Initialize a new Git repository:

```bash
git init
```

**Expected output:**
```
Initialized empty Git repository in C:.../campus-lost-and-found/.git/
```

---

## Step 2: Create GitHub Repository

1. Go to [GitHub](https://github.com) and log in
2. Click the **+** icon in the top right corner
3. Select **New repository**
4. Fill in the form:
   - **Repository name:** `campus-lost-and-found`
   - **Description:** `A modern, full-stack web application for finding and reporting lost and found items on campus.`
   - **Visibility:** Select `Public` (or `Private` if you prefer)
   - **Initialize with:** Leave unchecked (we'll push existing code)
5. Click **Create repository**

**You should see a page with code to push an existing repository.**

---

## Step 3: Add Files to Git

Navigate to your project folder and add all files:

```bash
# Add all files to staging area
git add .
```

**Verify files were added (optional):**
```bash
git status
```

**Expected output:**
```
On branch master

No commits yet

Changes to be committed:
  new file:   README.md
  new file:   Backend/package.json
  new file:   Backend/server.js
  new file:   Frontend/package.json
  new file:   Frontend/src/App.jsx
  ... (more files)
```

---

## Step 4: Create Initial Commit

Commit your code with a meaningful message:

```bash
git commit -m "Initial commit: Campus Lost & Found full-stack application"
```

**Expected output:**
```
[master (root-commit) abc1234] Initial commit: Campus Lost & Found full-stack application
 XX files changed, XXXX insertions(+)
 create mode 100644 README.md
 create mode 100644 Backend/package.json
 ...
```

---

## Step 5: Connect to Remote Repository

Copy the repository URL from GitHub and set it as your remote:

### Using HTTPS (Simpler for beginners):
```bash
git remote add origin https://github.com/YOUR_USERNAME/campus-lost-and-found.git
```

### Using SSH (Recommended for security):
```bash
git remote add origin git@github.com:YOUR_USERNAME/campus-lost-and-found.git
```

**Replace `YOUR_USERNAME` with your actual GitHub username.**

**Verify the connection:**
```bash
git remote -v
```

**Expected output:**
```
origin  https://github.com/YOUR_USERNAME/campus-lost-and-found.git (fetch)
origin  https://github.com/YOUR_USERNAME/campus-lost-and-found.git (push)
```

---

## Step 6: Push to GitHub

Push your code to the main branch:

```bash
git branch -M main
git push -u origin main
```

**First time setup explanation:**
- `git branch -M main` - Renames the default branch to "main"
- `git push -u origin main` - Pushes to remote and sets upstream tracking

**Expected output:**
```
Enumerating objects: 50, done.
Counting objects: 100% (50/50), done.
Delta compression using up to 8 threads
Compressing objects: 100% (45/45), done.
Writing objects: 100% (50/50), 150.32 KiB | 250.00 KiB/s, done.
Total 50 (delta 15), reused 0 (delta 0), pack-reused 0 (receiving objects)
remote: Resolving deltas: 100% (15/15), done.
To https://github.com/YOUR_USERNAME/campus-lost-and-found.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

---

## Step 7: Verify on GitHub

1. Go to your GitHub repository URL: `https://github.com/YOUR_USERNAME/campus-lost-and-found`
2. Verify all your files are visible
3. Check the README is displaying correctly
4. Confirm the commit message appears in the commit history

---

## Future Updates Workflow

### Standard Update Process

When you make changes and want to push them to GitHub:

```bash
# 1. Check what files were changed
git status

# 2. Add all changes (or specific files)
git add .
# OR add specific files:
# git add Backend/src/app.js Frontend/src/App.jsx

# 3. Commit with a meaningful message
git commit -m "Describe your changes here"

# 4. Push to GitHub
git push origin main
```

**Example commits:**
```bash
git commit -m "Add search functionality to items list"
git commit -m "Fix authentication middleware CORS issue"
git commit -m "Update MongoDB connection string"
git commit -m "Add image upload feature to item reports"
```

### Before Making Changes (Optional but Recommended)

```bash
# Pull latest changes from GitHub (in case you work on multiple machines)
git pull origin main
```

---

## Complete Quick Reference

### First Time Setup
```bash
cd "c:\Users\hp\OneDrive\Desktop\campus-lost-and-found"

git init

git add .

git commit -m "Initial commit: Campus Lost & Found full-stack application"

git remote add origin https://github.com/YOUR_USERNAME/campus-lost-and-found.git

git branch -M main

git push -u origin main
```

### Subsequent Updates
```bash
git add .

git commit -m "Your meaningful commit message"

git push origin main
```

---

## Useful Git Commands

### View Commit History
```bash
git log
# See last 5 commits with one line each:
git log --oneline -5
```

### View Changes Before Committing
```bash
git diff
# See staged changes:
git diff --staged
```

### Unstage Files
```bash
git reset HEAD <filename>
# Unstage all files:
git reset HEAD
```

### Undo Last Commit (but keep changes)
```bash
git reset --soft HEAD~1
```

### Undo Last Commit (discard changes)
```bash
git reset --hard HEAD~1
```

### Create a New Branch
```bash
git checkout -b feature/new-feature-name
# Push new branch to GitHub:
git push -u origin feature/new-feature-name
```

### Switch Between Branches
```bash
git checkout main
git checkout feature/new-feature-name
```

### Merge Branch to Main
```bash
git checkout main
git merge feature/new-feature-name
git push origin main
```

---

## Troubleshooting

### Problem: "fatal: not a git repository"

**Solution:** Make sure you're in the correct folder and ran `git init`:
```bash
cd "c:\Users\hp\OneDrive\Desktop\campus-lost-and-found"
git init
```

### Problem: "authentication failed" or "permission denied"

**With HTTPS:**
- Make sure your GitHub password is correct
- If using two-factor authentication, use a Personal Access Token instead:
  1. Go to GitHub Settings → Developer settings → Personal access tokens
  2. Generate a new token with `repo` scope
  3. Use this token instead of password

**With SSH:**
- Ensure SSH key is added to GitHub settings
- Test SSH connection:
```bash
ssh -T git@github.com
```

### Problem: "remote origin already exists"

If you get this error when adding remote:
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/campus-lost-and-found.git
```

### Problem: Nothing happens after `git push`

Make sure you're pushing to the correct branch:
```bash
# Check current branch
git branch

# If you're on a different branch, switch to main
git checkout main

# Then push
git push origin main
```

### Problem: Large files causing issues

Add unnecessary folders to `.gitignore` before committing:
```bash
# .gitignore file content:
node_modules/
.env
.DS_Store
uploads/
dist/
build/
```

### Problem: Want to change commit message

For the last commit:
```bash
git commit --amend -m "New commit message"
```

---

## Best Practices

1. **Commit Frequently** - Make small, logical commits
2. **Write Clear Messages** - Use present tense ("Add feature" not "Added feature")
3. **Keep .gitignore Updated** - Add files you don't want to track
4. **Pull Before Push** - Always sync with remote before pushing
5. **Review Before Commit** - Check `git status` before completing operations

---

## Example Workflow Session

```bash
# Start of workday - get latest changes
git pull origin main

# Make some changes to files...

# Check what changed
git status

# Stage changes
git add .

# Review changes before commit
git diff --staged

# Commit with meaningful message
git commit -m "Fix user authentication bug in login flow"

# Push to GitHub
git push origin main

# Check commit on GitHub website
```

---

## Next Steps

1. ✅ Complete all deployment steps above
2. 📝 Add `.gitignore` file to exclude node_modules and sensitive files
3. 🔄 Keep making regular commits as you develop
4. 🌳 Consider using Git branches for new features
5. 📚 Document major changes in README.md

For more help, visit:
- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [GitHub Docs](https://docs.github.com/)
