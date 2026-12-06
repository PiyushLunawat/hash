export const paths = {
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
