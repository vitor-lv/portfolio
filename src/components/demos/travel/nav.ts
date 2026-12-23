import type { Nav } from "../journey/nav";

export type ScreenId = "home" | "destinations" | "disney" | "concierge" | "chat" | "decolar" | "flights" | "enjoy" | "planning" | "trip" | "vip";
export type TravelNav = Nav<ScreenId>;
