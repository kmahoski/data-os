# Engineering Rules for Data OS

Work in this repository as an independent project on its own Git history. Its expected origin is `https://github.com/kmahoski/data-os.git` with **public** visibility. Everything tracked must be suitable for unrestricted public review. Use self-contained code and permitted samples. Do not expose internal roadmaps, unpublished notebooks, coursework, account details or references to restricted features.

- Keep imports local and inert. No secrets, credentials, analytics, user home directories, student work or real datasets in source, test logs, screenshots or Git. Check status and staged diffs. Do not introduce a shared parent repository, external relative paths, submodules or private package dependencies.
- Start from the working clients in `apps/web` and `apps/apple`. The standalone reference under `reference/demo` is the design and interaction baseline. Preserve it for comparisons. Build with React components and native SwiftUI. Avoid embedding an HTML app in an iframe or web view.
- Treat schema and numerical choices as product behavior. Record changes in `docs/ANALYSIS.md` and test the same fixtures in JavaScript and Swift. Use the original row set for metrics before sampling or pagination.
- Use the commands in README and apps/apple/README. Keep npm locks reproducible, XcodeGen specs canonical, bundle IDs distinct and command logs free of personal data. Implement working slices and tests. Record results, gaps and the next task in `docs/STATUS.md` after each milestone. Never assert a build ran on an unavailable platform.
- Ask for a decision only if ownership, authorization or an irreversible operation genuinely blocks work. No extra pushes, releases, hosting changes, signing or paid resources without authorization.
