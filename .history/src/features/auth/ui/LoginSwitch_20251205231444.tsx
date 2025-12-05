// // src/features/auth/ui/LoginSwitch.tsx
// import { verifySession } from "@shared/lib/auth";
// import { LoginButton } from "./LoginButton";
// import { LogoutButton } from "./LogoutButton";

// interface Props {
//   className?: string;
// }

// export async function LoginSwitch({ className }: Props) {
//   const session = await verifySession();
//   const isLoggedIn = session.status === "authenticated";

//   return isLoggedIn ? <LogoutButton className={className} /> : <LoginButton className={className} />;
// }
