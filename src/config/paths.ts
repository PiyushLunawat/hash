export const paths = {
  home: {
    path: "/",
    getHref: () => "/",
  },
  live: {
    path: "/live",
    getHref: () => "/live",
  },
  drafts: {
    root: {
      path: "/drafts",
      getHref: () => "/drafts",
    },
    draft: {
      path: "/drafts/:draftId",
      getHref: (id: string) => `/drafts/${id}`,
    },
  },
} as const;
