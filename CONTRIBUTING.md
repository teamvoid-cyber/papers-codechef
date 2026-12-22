
# Contribute to DSU Papers

We appreciate your interest in contributing to DSU Papers! Contributions that improve the repository, fix bugs, enhance the user experience, and make academic resources more accessible are welcome.

## Getting Started

Before contributing:

- Check the existing issues and discussions in the repository to avoid duplicate work.
- Report bugs with clear steps to reproduce the problem.
- Propose new features with a brief explanation of the problem they aim to solve.
- For security-related concerns, do not disclose vulnerabilities publicly. Follow the instructions in `SECURITY.md`.

## Setting Up

To get the project running locally:

1. **Fork and clone the repository**, if you have permission to contribute through GitHub.
2. **Create an environment file:** Copy `.env.example` and rename the copy to `.env`. Configure the required environment variables.
3. **Install dependencies:**

   ```bash
   pnpm install
   ```

4. **Start the development server:**

   ```bash
   pnpm dev
   ```

5. Open `http://localhost:3000` in your browser.

## How to Contribute

Once your environment is ready:

1. **Create a branch:**

   ```bash
   git checkout -b yourName/featureName
   ```

2. **Make your changes:** Keep them focused on the issue or improvement being addressed.
3. **Review your changes:** Make sure existing functionality is not unintentionally affected.
4. **Stage your changes:**

   ```bash
   git add .
   ```

5. **Commit your changes:** Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
6. **Push your branch:**

   ```bash
   git push
   ```

## Submit a Pull Request

Submit a pull request to the repository where DSU Papers is hosted, following its available contribution process.

Please include:

- The purpose of the pull request.
- The issue being addressed, if applicable.
- Before-and-after screenshots for visual changes.
- A summary of the major changes.
- Any known issues or follow-up work.

Please ensure that there are no merge conflicts before submitting.

Run the following checks when applicable:

```bash
pnpm build
npx tsc --noEmit
```

## Tips for Contributors

- Keep pull requests small, focused, and easy to review.
- Explain why a change is necessary, not just what was changed.
- Follow the existing project structure and coding conventions.
- Avoid introducing unnecessary dependencies.
- Test your changes before submitting a pull request.

## Acknowledgement

DSU Papers builds upon an original open-source project by CodeChef-VIT. We respect and retain the original project's licensing and attribution.
