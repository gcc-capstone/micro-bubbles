import { useRouter } from "expo-router";
import Login from "../pages/Login";

export default function LoginRoute() {
  const router = useRouter();

  return (
    <Login
      onRegister={() => router.push("/register")}
      onSignedIn={() => router.replace("/")}
    />
  );
}
