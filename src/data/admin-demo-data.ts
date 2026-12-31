export type DemoUserStatus = "Active" | "Suspended";

export type DemoAdminUser = {
  id: number;
  name: string;
  email: string;
  registeredDate: string;
  status: DemoUserStatus;
};

export const demoAdminUsers: DemoAdminUser[] = [
  {
    id: 1,
    name: "Maya Desai",
    email: "maya.desai@example.com",
    registeredDate: "Dec 18, 2026",
    status: "Active",
  },
  {
    id: 2,
    name: "Aarav Shah",
    email: "aarav.shah@example.com",
    registeredDate: "Dec 12, 2026",
    status: "Active",
  },
  {
    id: 3,
    name: "Noah Kim",
    email: "noah.kim@example.com",
    registeredDate: "Nov 29, 2026",
    status: "Suspended",
  },
  {
    id: 4,
    name: "Priya Nair",
    email: "priya.nair@example.com",
    registeredDate: "Nov 21, 2026",
    status: "Active",
  },
];

export const demoRecentActivity = [
  {
    id: 1,
    message: "Maya Desai submitted an application",
    time: "Dec 19, 2026",
  },
  {
    id: 2,
    message: "A demo listing was added to Technology",
    time: "Dec 18, 2026",
  },
  {
    id: 3,
    message: "Noah Kim was shortlisted for a role",
    time: "Dec 14, 2026",
  },
];
