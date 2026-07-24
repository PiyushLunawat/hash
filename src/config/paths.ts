export const paths = {
  home: {
    path: "/",
    getHref: () => "/",
  },

  auth: {
    login: {
      path: "/auth/login",
      getHref: (redirectTo?: string | null | undefined) =>
        `/auth/login${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ""}`,
    },
  },

  app: {
    root: {
      path: "/",
      getHref: () => "",
    },
    drafts: {
      path: "/drafts",
      getHref: () => "/drafts",
    },
    draft: {
      path: "/drafts/:draftId",
      getHref: (id: string) => `/drafts/${id}`,
    },
    play_box: {
      path: "play-box",
      getHref: () => "/app/play-box",
    },
    tracer: {
      path: "tracer",
      getHref: () => "/app/tracer",
    },
  },
} as const;
