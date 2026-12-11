import { GoogleIcon } from "@/icons";
import { type SocialAuthProvider } from "./types";

export const socialProviders: SocialAuthProvider[] = [
  {
    id: "google",
    name: "Google",
    icon: <GoogleIcon className="size-5" />,
  },
];

export const socialAuthData = socialProviders;
