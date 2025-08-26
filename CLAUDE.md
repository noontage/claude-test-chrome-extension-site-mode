# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome browser extension called "Security Level Border Alert" (セキュリティレベル別に画面の縁が点滅する拡張機能) that provides visual security alerts through animated fog borders around web pages based on domain patterns.

## Architecture

The extension follows Chrome Extension Manifest V3 architecture with the following key components:

- **background.js**: Service worker that initializes default security level configurations
- **content.js**: Content script injected into all web pages that handles security level detection and fog border animations
- **popup.js**: Popup interface for viewing current security status and quick actions
- **options.js**: Options page for configuring security levels and domain patterns

## Security Level System

The extension implements a priority-based security classification:

1. **danger** (危険) - Priority 1: Red fog border, highest priority
2. **warning** (警告) - Priority 2: Orange fog border 
3. **info** (情報) - Priority 3: Blue fog border
4. **unknown** (不明) - Priority 4: Gray fog border
5. **none** (該当なし) - Priority 5: No visual indication

Each level is configured with:
- `domains`: Array of regex patterns for URL matching
- `color`: RGBA color for the fog border effect
- `duration`: Animation duration in seconds
- `count`: Number of blinks in the animation

## Key Files

- `manifest.json`: Extension manifest defining permissions, content scripts, and metadata
- `content.js:98-113`: Main security checking logic in `checkAndAlert()` function
- `background.js:2-44`: Default security configuration structure
- `options.js:18-74`: Configuration save/load logic
- `styles.css`: Defines the `.security-fog-border` class for visual effects

## Development Notes

- No build process or package.json - this is a vanilla JavaScript extension
- Uses Chrome Storage API for configuration persistence across browser sessions
- Content script uses MutationObserver for SPA compatibility (line 120-126)
- Domain matching uses JavaScript regex patterns with case-insensitive matching
- All user-facing text is in Japanese

## Testing

- Use the popup's test button to trigger animations manually
- Configure test domains in the options page to verify security level detection
- The extension works on all URLs (`<all_urls>` permission in manifest)