# DSU Papers

<p align="center">
  <strong>Your academic paper repository.</strong>
</p>

<p align="center">
  A dedicated platform for accessing, browsing, and contributing previous examination question papers at Dayananda Sagar University.
</p>

---

## About

DSU Papers is a web-based academic resource repository designed to help students access previous examination question papers and prepare more effectively.

The platform provides a searchable collection of papers, an integrated PDF viewer, and a contribution system where submitted papers can be reviewed by administrators before publication.

## Features

- Browse available examination question papers.
- Search and explore papers using available academic filters.
- View PDFs directly in the browser.
- Download individual question papers.
- Download multiple papers as a ZIP archive.
- Pin frequently accessed subjects.
- Submit question papers through the upload interface.
- Admin review and approval before publication.
- Responsive interface for different screen sizes.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive layouts |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| Backblaze B2 | PDF and thumbnail storage |
| Shadcn/UI | User interface components |
| Upstash Redis | API rate limiting |
| Fuse.js | Fuzzy search |
| JSZip | Bulk paper downloads |
| PostHog | Product analytics |

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- pnpm
- Git

You will also need the required environment variables and access to the configured database and storage services.

### 1. Clone the repository

```bash
git clone <https://github.com/teamvoid-cyber/papers-codechef.git>
cd papers-codechef
```

Replace `<YOUR_REPOSITORY_URL>` with the actual Git repository URL.

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add the required database, storage, and service credentials.

**Important:** Never commit `.env` or expose private credentials in source code.

### 4. Start the development server

```bash
pnpm dev
```

Open the application at:

```text
http://localhost:3000
```

### 5. Build for production

```bash
pnpm build
```

## Contributing

Contributions and improvements are welcome.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes.

When contributing, please:

- Follow the existing project structure.
- Test your changes before submitting.
- Avoid committing credentials or private configuration.
- Include screenshots for significant UI changes.

## Security

If you discover a security vulnerability, please avoid reporting it through a public issue.

Refer to [SECURITY.md](SECURITY.md) for the responsible disclosure process.

## Original Project Acknowledgement

DSU Papers builds upon the original open-source project developed by **CodeChef-VIT**.

We sincerely acknowledge the original contributors and maintainers whose work provided the foundation for this project.

Original repository:
https://github.com/CodeChefVIT/papers-codechef

The original project's licence and applicable attribution notices are retained.

## License

This project retains the licensing terms of its original open-source foundation. Please refer to the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Made with ❤️ for the DSU student community.
</p>