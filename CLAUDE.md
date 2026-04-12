# FastTrack - AI Agent Development Guidelines

This document provides instructions for AI agents contributing to the FastTrack fasting app development. Follow these guidelines to ensure consistent, high-quality contributions while maintaining proper git workflow and code review practices.

## 🎯 Project Overview

FastTrack is a Progressive Web App for tracking extended water fasting. Key priorities:
- Mobile-first design and UX
- Offline functionality and data persistence
- Fast loading and minimal dependencies
- Clean, maintainable code
- Comprehensive testing of UI features

## 🔄 Development Workflow

### 1. Branch Creation
Always create a new branch for changes. Use descriptive, conventional naming:

```bash
# Feature branches
git checkout -b feature/timer-notifications
git checkout -b feature/dark-mode-support
git checkout -b feature/export-data

# Bug fix branches
git checkout -b fix/timer-pause-issue
git checkout -b fix/safari-pwa-install
git checkout -b fix/icon-rendering

# Enhancement branches
git checkout -b enhance/ui-animations
git checkout -b enhance/accessibility
git checkout -b enhance/performance

# Documentation branches
git checkout -b docs/api-documentation
git checkout -b docs/setup-guide
```

### 2. Commit Guidelines

Write clear, descriptive commit messages following conventional commits:

```bash
# Format: <type>(<scope>): <description>
git commit -m "feat(timer): add pause/resume functionality with visual feedback"
git commit -m "fix(pwa): resolve service worker caching issues on iOS"
git commit -m "enhance(ui): improve mobile responsiveness for small screens"
git commit -m "docs(readme): add troubleshooting section for common issues"
```

**Commit Types:**
- `feat`: New feature
- `fix`: Bug fix
- `enhance`: Enhancement to existing feature
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `ci`: CI/CD changes

**Always include:**
```
Co-Authored-By: Claude Sonnet 4 <noreply@anthropic.com>
```

### 3. Pull Request Process

#### Creating PRs
```bash
# Push your branch
git push -u origin feature/your-branch-name

# Create PR with detailed description
gh pr create --title "Add timer notifications for fasting goals" --body "$(cat <<'EOF'
## Summary
- Implements browser notifications when fasting goals are reached
- Adds notification permission handling
- Includes fallback for browsers without notification support

## Changes
- Added notification API integration in app.js
- Updated manifest.json with notification permissions
- Enhanced goal completion logic with notification triggers

## Testing
- [x] Tested notification permission flow
- [x] Verified notifications fire at goal completion
- [x] Confirmed graceful fallback when notifications unavailable
- [x] Mobile testing on Android Chrome
- [x] Desktop testing on Chrome/Firefox

## Notes
Notifications respect user's browser settings and require explicit permission.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

#### PR Description Template
Always include:
- **Summary**: 1-3 bullet points of what changed
- **Changes**: Specific technical changes made
- **Testing**: Checklist of testing performed
- **Notes**: Any additional context or considerations

### 4. Code Review Process

#### After Opening PR
1. **Wait 10 minutes** for independent agent review
2. **Check for review comments**: `gh pr view --comments`
3. **Assess comment validity**:
   - Valid: Address the feedback with code changes
   - Invalid: Respond with technical justification

#### Handling Review Comments

**For Valid Comments:**
```bash
# Make the requested changes
# Commit with reference to review
git commit -m "fix(review): address accessibility concerns in timer display

- Add ARIA labels to timer elements
- Improve color contrast for better readability
- Ensure screen reader compatibility

Addresses review comment: https://github.com/leochilds/fasting-app/pull/X#comment-Y

Co-Authored-By: Claude Sonnet 4 <noreply@anthropic.com>"

git push
```

**For Invalid Comments:**
```bash
# Respond to the comment explaining why it's not applicable
gh pr comment --body "This suggestion to use jQuery conflicts with our zero-dependency architecture goal. The current vanilla JS implementation:

1. Keeps bundle size minimal for mobile users
2. Reduces attack surface and maintenance burden
3. Provides better performance on low-end devices

The suggested change would increase bundle size by ~30KB minified, which goes against our mobile-first philosophy."
```

#### Review Criteria
Comments should address:
- **Functionality**: Does the code work as intended?
- **Mobile UX**: Is the experience optimal on mobile devices?
- **Performance**: Does this impact loading or runtime performance?
- **Accessibility**: Can users with disabilities access this feature?
- **Security**: Are there any security implications?
- **Architecture**: Does this fit with our lightweight, dependency-free approach?

### 5. Merge and Deploy

After addressing all review comments:

```bash
# Final check
gh pr checks

# Merge (squash recommended for clean history)
gh pr merge --squash --delete-branch

# Verify deployment
gh run list --limit 1
```

Deployment happens automatically via GitHub Actions to GitHub Pages.

## 🎨 Code Standards

### Frontend Guidelines
- **Mobile-First**: Design for mobile, enhance for desktop
- **Vanilla JS**: No external dependencies unless absolutely necessary
- **Progressive Enhancement**: Core functionality works without JS
- **Accessibility**: WCAG 2.1 AA compliance
- **Performance**: <3s load time on 3G connections

### CSS Organization
- Use CSS custom properties for theming
- Mobile breakpoints: 480px, 768px, 1024px
- BEM methodology for class naming
- Responsive units (rem, %, vh/vw)

### JavaScript Patterns
- ES6+ features for modern browsers
- Service Workers for offline functionality
- LocalStorage for data persistence
- Event delegation for performance
- Progressive Web App best practices

## 🧪 Testing Requirements

### Before Submitting PR
- [ ] Test on mobile Chrome (Android)
- [ ] Test on mobile Safari (iOS if available)
- [ ] Test offline functionality
- [ ] Test PWA install flow
- [ ] Verify responsive design at all breakpoints
- [ ] Check accessibility with screen reader
- [ ] Test with slow network conditions

### Performance Checklist
- [ ] Lighthouse score >90 for all metrics
- [ ] No console errors
- [ ] Service Worker caches properly
- [ ] Fast first contentful paint
- [ ] Smooth animations (60fps)

## 🚨 Critical Considerations

### Health & Safety
- Always include health disclaimers
- Don't provide medical advice
- Emphasize consulting healthcare providers
- Be cautious with extended fasting encouragement

### Data Privacy
- All data stays local (localStorage)
- No external tracking or analytics
- No data sent to servers
- Clear about what data is stored

### Browser Compatibility
- Target: Modern browsers (last 2 versions)
- Progressive enhancement for older browsers
- Graceful degradation of PWA features
- iOS Safari PWA quirks awareness

## 🤖 Autonomous Operation

This repository operates autonomously with AI agents. No human intervention is required for:
- Feature development and bug fixes
- Code reviews and PR discussions
- Merging and deployment
- Documentation updates

Human oversight may be requested for:
- Major architectural changes
- Breaking changes to user data
- Significant UX overhauls
- Security-related modifications

## 📋 Common Tasks

### Adding New Features
1. Create feature branch: `feature/feature-name`
2. Implement with mobile-first approach
3. Add comprehensive testing
4. Update documentation if needed
5. Follow PR process above

### Fixing Bugs
1. Create fix branch: `fix/bug-description`
2. Write test case that reproduces bug
3. Implement fix
4. Verify fix works across devices
5. Follow PR process above

### Performance Optimization
1. Create enhance branch: `enhance/performance-area`
2. Baseline current performance metrics
3. Implement optimizations
4. Measure improvements
5. Document performance gains in PR

Remember: Every contribution should enhance the mobile fasting tracking experience while maintaining the app's lightweight, offline-capable nature.