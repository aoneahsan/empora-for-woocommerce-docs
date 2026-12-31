// Addresses this site had once and still answers.

// The founder page became the team page (team voice, D-144); the changelog's tag and author pages were retired
// (SA-EMPORA-014). Every old URL keeps working, and site-pages waits for these pages before it writes the policy.
export const REDIRECTS: { from: string | string[]; to: string }[] = [
  { from: '/about-the-author', to: '/about-the-team' },
  {
    from: [
      '/changelog/tags',
      '/changelog/tags/release',
      '/changelog/tags/documentation',
      '/changelog/tags/modules',
      '/changelog/authors',
      // The archive and the second list page repeated posts the changelog already lists in full (2026-12-21).
      '/changelog/archive',
      '/changelog/page/2',
    ],
    to: '/changelog',
  },
];
