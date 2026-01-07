#!/bin/bash
# Script to reset the test repo for git-backdate-committer testing

echo "Resetting to initial commit..."
git reset --soft 0ad6cae

echo "Unstaging all files..."
git reset HEAD

echo ""
echo "Partially staging files for logical commits..."
echo ""

# Commit 1: Configuration setup
echo "Staging: Configuration files (config/, .env.example, .gitignore, package.json)"
git add .gitignore .env.example config/ package.json

echo ""
echo "Ready for first commit!"
echo ""
echo "Remaining unstaged files for future commits:"
git status --short
