export const learningUnits = [
  {
    id: "workspace",
    title: "Find your way around",
    desc: "Learn how navigation, projects, and updates fit together.",
    time: "3 min",
    icon: "compass",
    steps: [
      {
        title: "Start with your overview",
        body: "Overview brings together project health, proposals awaiting review, and recent engineering activity. Use it to decide what needs your attention first.",
        tip: "The overview is a summary. Open a project to see its detailed roadmap, tasks, and team.",
        view: 0,
        to: "discover",
        action: "Open overview",
      },
      {
        title: "Open a project workspace",
        body: "Choose Luma, Open Canvas, or Fieldnotes from the sidebar. A project groups its brief, milestones, tasks, code, designs, and conversations.",
        tip: "The project tabs keep each discipline close to the same delivery context.",
        view: 0,
        to: "space/overview",
        action: "Explore a project",
      },
      {
        title: "Keep your updates in view",
        body: "Use the notification bell for mentions and assignments. Use the Inbox for conversations, calls, and engineering assistance.",
        tip: "Notification preferences let you choose what reaches you and how often.",
        view: 2,
        to: "notifications",
        action: "View notifications",
      },
    ],
  },
  {
    id: "sprint",
    title: "Plan your first sprint",
    desc: "Turn a project objective into owned, trackable work.",
    time: "4 min",
    icon: "grid",
    steps: [
      {
        title: "Agree on the release objective",
        body: "Start in the roadmap. Define the outcome and target date, then break the milestone into tasks the team can deliver.",
        tip: "A release objective should describe an outcome, rather than a list of features.",
        view: 0,
        to: "space/roadmap",
        action: "Open roadmap",
      },
      {
        title: "Add a task with clear ownership",
        body: "On the Tasks tab, choose New task. Give the task a specific title, choose an area, and add enough context for someone to start.",
        tip: "Try “Implement project intake validation” rather than “Work on forms.”",
        view: 1,
        to: "space/tasks",
        action: "Open task board",
      },
      {
        title: "Keep the board current",
        body: "Move tasks from To do to In progress to Done. On mobile, open a task and change its status from the detail dialog.",
        tip: "Task updates are saved to the project so your team can follow progress.",
        view: 1,
        to: "space/tasks",
        action: "Practice on the board",
      },
    ],
  },
  {
    id: "code",
    title: "Connect engineering context",
    desc: "Bring repositories, design files, and review decisions together.",
    time: "4 min",
    icon: "code",
    steps: [
      {
        title: "Find the repository view",
        body: "The Build tab shows the repository structure, recent commits, and pull requests in the context of your project.",
        tip: "Connect a repository your project team has permission to access.",
        view: 2,
        to: "space/build",
        action: "Open Build",
      },
      {
        title: "Add the design reference",
        body: "Use the Design tab to keep the current Figma file and review context available to both engineering and product.",
        tip: "A link is easier to trust when the team knows what it contains and when it was updated.",
        view: 0,
        to: "space/design",
        action: "Open Design",
      },
      {
        title: "Close the loop with your team",
        body: "Share the implementation decision in the project conversation, then update the relevant task so the board reflects the latest state.",
        tip: "Capture the decision and its reason, so the next reviewer has the context.",
        view: 2,
        to: "space/collaborate",
        action: "Open project discussion",
      },
    ],
  },
  {
    id: "team",
    title: "Bring your team onboard",
    desc: "Create a project and understand contributor access.",
    time: "3 min",
    icon: "users",
    steps: [
      {
        title: "Create a project",
        body: "Give the project a name, a category, and a clear objective. Choose whether it is private or discoverable.",
        tip: "Keep a private project limited to the contributors who need access.",
        view: 0,
        to: "create/1",
        action: "Start project setup",
      },
      {
        title: "Invite contributors",
        body: "Open the Team tab, choose Invite people, enter an email address, and select the appropriate role.",
        tip: "Members contribute to work, admins help manage the project, and viewers follow progress.",
        view: 0,
        to: "space/team",
        action: "Open project members",
      },
      {
        title: "Review roles and invitations",
        body: "Review the member list and pending invitations before work begins. Keep ownership clear as the project changes.",
        tip: "Review pending invitations and confirm each recipient before sharing project access.",
        view: 2,
        to: "space/team",
        action: "Review the team",
      },
    ],
  },
  {
    id: "decisions",
    title: "Keep decisions connected",
    desc: "Use planning notes, project conversations, and summaries.",
    time: "3 min",
    icon: "chat",
    steps: [
      {
        title: "Map the open questions",
        body: "Use the Planning canvas for architecture questions, assumptions, and options before they become committed tasks.",
        tip: "Distinguish a question from a decision so your team knows what still needs discussion.",
        view: 0,
        to: "space/planning",
        action: "Open planning canvas",
      },
      {
        title: "Discuss in the project room",
        body: "Keep conversations alongside the project they belong to. Use a call when the team needs a focused discussion.",
        tip: "A short written summary makes a call useful to teammates who could not attend.",
        view: 2,
        to: "inbox/messages",
        action: "Open conversations",
      },
      {
        title: "Review suggested next steps",
        body: "Engineering assist can demonstrate a summary or task breakdown. Review suggestions before turning them into work.",
        tip: "Review assistant output before turning suggestions into committed work.",
        view: 1,
        to: "inbox/assist",
        action: "Explore assist",
      },
    ],
  },
  {
    id: "preferences",
    title: "Set up your workspace",
    desc: "Tune appearance, notifications, and account preferences.",
    time: "2 min",
    icon: "settings",
    steps: [
      {
        title: "Choose light or dark",
        body: "Use the theme button in the lower-right corner. Your choice stays saved in this browser as you move through the app.",
        tip: "Both themes share the same information hierarchy and controls.",
        view: 0,
        to: "settings/general",
        action: "Open workspace settings",
      },
      {
        title: "Choose the right notifications",
        body: "Control mentions, task updates, email notifications, and the weekly summary from Settings.",
        tip: "Prioritize updates that need an action from you.",
        view: 2,
        to: "settings/notifications",
        action: "Adjust notifications",
      },
      {
        title: "Review your profile and access",
        body: "Keep your role and skills current. Review privacy and safety controls before inviting the rest of your team.",
        tip: "Review your security settings and enable two-factor authentication for additional account protection.",
        view: 2,
        to: "settings/privacy",
        action: "Review privacy controls",
      },
    ],
  },
];

export function lessonHref(route: string) {
  if (route.startsWith("space/")) return "/spaces?tab=" + route.split("/")[1];
  if (route.startsWith("create/")) return "/spaces/create";
  if (route.startsWith("settings/"))
    return "/settings?tab=" + route.split("/")[1];
  if (route.startsWith("inbox/")) return "/inbox?tab=" + route.split("/")[1];
  return "/" + route;
}
