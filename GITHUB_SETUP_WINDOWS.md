# Push TrendMM Creator to GitHub from Windows

1. Download and extract `trendmm-creator-github.zip`.
2. Create a new **empty** repository on GitHub named `trendmm-creator`. Do not initialize it with a README, license or .gitignore because those files are already included here.
3. Open PowerShell in the extracted `trendmm-creator-github` folder.
4. Run the following commands, replacing the GitHub owner with your username:

```powershell
git init
git add .
git commit -m "Initial TrendMM Creator starter"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/trendmm-creator.git
git push -u origin main
```

5. Open the repository's **Actions** tab and confirm that `TrendMM Creator CI` runs.

Before pushing, confirm that no `.env.local`, OAuth tokens, API secrets or service-role keys exist in the project folder. The included `.env.example` contains placeholders only.
