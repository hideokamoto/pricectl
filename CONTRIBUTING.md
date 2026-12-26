# Contributing to pricectl

Thank you for your interest in contributing to pricectl! This document provides guidelines and information for contributors.

## Getting Started

### Prerequisites

- Node.js >= 22.0.0 (`@oclif/core`, which the CLI depends on, requires Node.js 22)
- pnpm >= 10.5.1 (the first version that applies the `overrides` in `pnpm-workspace.yaml`; older versions fail `pnpm install --frozen-lockfile`)
- A Stripe account (for testing)

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/pricectl.git
   cd pricectl
   ```

3. Install dependencies:
   ```bash
   pnpm install
   ```

4. Build all packages:
   ```bash
   pnpm build
   ```

## Development Workflow

### Project Structure

```
pricectl/
├── packages/
│   ├── core/          # Core IaC framework
│   ├── constructs/    # Stripe pricing constructs
│   └── cli/           # Command-line interface
└── examples/          # Example projects
```

### Making Changes

1. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes in the appropriate package

3. Build the project:
   ```bash
   pnpm build
   ```

4. Test your changes:
   ```bash
   pnpm test
   ```

5. Lint your code:
   ```bash
   pnpm lint
   ```

### Adding a New Stripe Resource

To add support for a new Stripe resource:

1. Create a new file in `packages/constructs/src/`:
   ```typescript
   // packages/constructs/src/entitlement.ts
   import { Construct, Resource, ResourceProps } from '@pricectl/core';
   import type Stripe from 'stripe';

   export interface EntitlementProps extends ResourceProps {
     readonly feature: string;
     readonly name: string;
   }

   export class Entitlement extends Resource {
     // Implementation...
   }
   ```

2. Export it from `packages/constructs/src/index.ts`:
   ```typescript
   export * from './entitlement';
   ```

3. Add deployment logic in `packages/cli/src/engine/deployer.ts`

4. Add tests

5. Update documentation

### Testing

```bash
# Run all tests
pnpm test

# Run tests for a specific package
cd packages/core
pnpm test

# Run tests in watch mode
pnpm test --watch
```

### Running Examples

```bash
cd examples/basic-subscription
export STRIPE_SECRET_KEY=sk_test_...
pnpm install
pnpm build
pnpm deploy
```

### Changing the CLI

`skills/pricectl/SKILL.md` describes the CLI to coding agents. When you add, remove or change a
command, a flag, what a command reads or writes, or a version requirement, update the skill in
the same pull request. `packages/cli/src/__tests__/skill.test.ts` fails when the skill names a
command or flag the CLI does not have, or a Node.js version other than the `engines` field of
`@pricectl/cli`; the rest has to be checked by reading.

## Pull Request Process

1. Update documentation for any user-facing changes
2. Add tests for new functionality
3. Ensure all tests pass
4. Update the README.md if needed
5. Submit a pull request with a clear description of changes

### PR Title Format

Use conventional commits format:

- `feat: add webhook support`
- `fix: handle empty price lists`
- `docs: update README examples`
- `chore: update dependencies`
- `test: add tests for Product class`

## Code Style

- Use TypeScript for all new code
- Follow existing code conventions
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Keep functions small and focused

## Publishing (Maintainers)

The packages under `packages/` use `workspace:*` dependency ranges, so they **must** be published with pnpm. `npm publish` will fail because it cannot resolve the `workspace:` protocol.

1. Make sure the `@pricectl` npm organization exists and your account is a member
2. Bump the `version` field in the packages you intend to release (they are versioned independently)
3. Run the release script from the repository root:
   ```bash
   pnpm release
   ```
   This cleans, rebuilds all packages in dependency order, and runs `pnpm -r publish`. `private` packages (examples) are skipped automatically, and `prepublishOnly` rebuilds each package's `dist` before packing.

## Adding Examples

Examples help users understand how to use pricectl:

1. Create a new directory in `examples/`
2. Add a complete working example
3. Include a detailed README.md
4. Add it to the main README.md

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions or ideas
- Check existing issues before creating new ones

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing to pricectl!
