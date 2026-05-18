// release.config.js
module.exports = {
    branches: ['master'],
    plugins: [
        // 1) Analyze commits & decide version bump
        ['@semantic-release/commit-analyzer', {
            releaseRules: [
                { type: 'maxi',    release: 'major' },
                { type: 'project',   release: 'minor' },
                { type: 'mini',    release: 'patch' },
                { type: 'refactor',release: 'patch' },
                { type: 'fix',     release: 'patch' }
            ],
            parserOpts: {
                // allow your custom scopes/types
                noteKeywords: ['BREAKING CHANGE', 'BREAKING CHANGES'],
            }
        }],

        // 2) Generate release notes (for GitHub Releases) & update CHANGELOG.md
        '@semantic-release/release-notes-generator',
        '@semantic-release/changelog',

        // ← This is the GitHub plugin that creates the Release in the UI:
        '@semantic-release/github',

        // 3) Commit bumped files + tag
        ['@semantic-release/git', {
            assets: ['package.json', 'CHANGELOG.md'],
            message: 'chore(release): v${nextRelease.version} [skip ci]'
        }]
    ]
};