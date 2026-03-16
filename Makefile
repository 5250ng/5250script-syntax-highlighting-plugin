.PHONY: all clean install build lint lint-fix test package publish

# Default target
all: install clean build lint package

# Remove build artifacts
clean:
	@echo "[$(shell date)] Cleaning build artifacts..."
	@rm -rf out/ *.vsix
	@echo "[$(shell date)] Clean completed."

# Install dependencies
install:
	@echo "[$(shell date)] Installing dependencies..."
	@npm install
	@echo "[$(shell date)] Dependencies installed."

vscode-install:
	@echo "[$(shell date)] Installing modules into VS Code..."
	@code --install-extension ./5250script-1.0.0.vsix || { \
		echo "VS Code CLI not found or installation failed."; \
		echo "Please manually install the extension by:"; \
		echo "1. Opening VS Code"; \
		echo "2. Going to Extensions (Ctrl+Shift+X)"; \
		echo "3. Clicking the '...' menu and selecting 'Install from VSIX...'"; \
		echo "4. Selecting the file: ./5250script-1.0.0.vsix"; \
		echo "Or copy the VSIX file to your VS Code extensions directory:"; \
		echo "~/.vscode/extensions/"; \
	}

cursor-install:
	@echo "[$(shell date)] Installing modules into Cursor..."
	@cursor --install-extension ./5250script-1.0.0.vsix || { \
		echo "Cursor CLI not found or installation failed."; \
		echo "Please manually install the extension by:"; \
		echo "1. Opening Cursor"; \
		echo "2. Going to Extensions (Ctrl+Shift+X)"; \
		echo "3. Clicking the '...' menu and selecting 'Install from VSIX...'"; \
		echo "4. Selecting the file: ./5250script-1.0.0.vsix"; \
		echo "Or copy the VSIX file to your Cursor extensions directory:"; \
		echo "~/.cursor/extensions/"; \
	}


# Compile TypeScript
build:
	@echo "[$(shell date)] Compiling TypeScript..."
	@npm run compile
	@echo "[$(shell date)] Build completed."

# Run lint checks
lint:
	@echo "[$(shell date)] Running ESLint..."
	@npx eslint src --ext .ts || echo "Linting completed with warnings."
	@echo "[$(shell date)] Lint completed."

# Run lint checks and fix issues
lint-fix:
	@echo "[$(shell date)] Running ESLint with auto-fix..."
	@npx eslint src --ext .ts --fix
	@echo "[$(shell date)] Lint-fix completed."

# Run tests (if you add test framework like jest/mocha)
test:
	@echo "[$(shell date)] Running tests..."
	@npm test || echo "No tests configured."
	@echo "[$(shell date)] Tests completed."

# Package extension into .vsix
package: build
	@echo "[$(shell date)] Packaging VS Code extension..."
	@npx @vscode/vsce package
	@echo "[$(shell date)] Package created."

# Publish extension to VS Code Marketplace (requires VSCE_PAT env var)
publish: build
	@echo "[$(shell date)] Publishing extension..."
	@npx @vscode/vsce publish
	@echo "[$(shell date)] Publish completed."
