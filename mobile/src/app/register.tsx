import { useLocalSearchParams, useRouter } from "expo-router";
import Register from "../pages/Register";

export default function RegisterRoute() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();

  return (
    <Register
      verifyAddress={typeof email === "string" ? email : undefined}
      onLogin={() => router.replace("/login")}
      onVerified={() => router.replace("/")}
    />
  );
}
