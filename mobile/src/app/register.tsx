import { useRouter } from "expo-router";
import Register from "../pages/Register";

export default function RegisterRoute() {
  const router = useRouter();

  return (
    <Register
      onLogin={() => router.replace("/login")}
      onVerified={() => router.replace("/")}
    />
  );
}
