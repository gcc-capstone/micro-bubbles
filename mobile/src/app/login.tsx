import { useRouter } from "expo-router";
import Login from "../pages/Login";

export default function LoginRoute() {
  const router = useRouter();

  return (
    <Login
      onRegister={() => router.replace("/register")}
      onVerify={email => router.replace({ pathname: "/register", params: { email } })}
      onSignedIn={() => router.replace("/")}
    />
  );
}
