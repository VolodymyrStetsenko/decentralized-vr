# Contributing to DecentralizedVR

Thank you for your interest in contributing to DecentralizedVR! This document provides guidelines and information for contributors.

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/vstetsenko/decentralized-vr/issues)
2. If not, create a new issue with:
   - Clear description of the bug
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (browser, OS, VR headset)
   - Screenshots or videos if applicable

### Suggesting Features

1. Check existing [Issues](https://github.com/vstetsenko/decentralized-vr/issues) and [Discussions](https://github.com/vstetsenko/decentralized-vr/discussions)
2. Create a new discussion or issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Possible implementation approach

### Development Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/yourusername/decentralized-vr.git
   cd decentralized-vr
   ```
3. Install dependencies:
   ```bash
   npm run install:all
   ```
4. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

### Making Changes

1. Follow the existing code style and conventions
2. Write clear, descriptive commit messages
3. Add tests for new functionality
4. Update documentation as needed
5. Ensure all tests pass:
   ```bash
   npm test
   ```

### Submitting Changes

1. Push your changes to your fork
2. Create a Pull Request with:
   - Clear title and description
   - Reference to related issues
   - Screenshots/videos for UI changes
   - Test results

## Development Guidelines

### Code Style

- Use ES6+ features
- Follow existing naming conventions
- Add JSDoc comments for functions and classes
- Use meaningful variable and function names

### Client Development

- Use modern JavaScript (ES2020+)
- Follow Three.js best practices
- Optimize for VR performance
- Test on multiple devices/browsers

### Server Development

- Use async/await for asynchronous operations
- Implement proper error handling
- Follow REST API conventions
- Add input validation

### Testing

- Write unit tests for new functions
- Add integration tests for new features
- Test VR functionality on actual devices
- Verify federation between servers

## Project Structure

```
decentralized-vr/
├── client/                 # WebXR client
│   ├── src/
│   │   ├── core/          # Core VR functionality
│   │   ├── networking/    # P2P networking
│   │   ├── rendering/     # 3D rendering
│   │   └── ui/           # User interface
│   └── tests/            # Client tests
├── server/                # Federated server
│   ├── src/
│   │   ├── federation/   # Server federation
│   │   ├── rooms/        # Room management
│   │   └── users/        # User management
│   └── tests/            # Server tests
└── docs/                 # Documentation
```

## Commit Message Format

Use conventional commits format:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

Examples:
```
feat(client): add voice chat support
fix(server): resolve federation connection issue
docs(readme): update installation instructions
```

## Release Process

1. Update version in package.json files
2. Update CHANGELOG.md
3. Create release tag
4. Publish release notes

## Getting Help

- Join our [Discussions](https://github.com/vstetsenko/decentralized-vr/discussions)
- Check the [Documentation](docs/)
- Ask questions in issues

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation

Thank you for contributing to DecentralizedVR!

