import { useState } from "react";
import { formStyle } from "../components/styles";
import type { Shop } from "../store/useShop";

function LoginPage({ shop }: { shop: Shop }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <section style={formStyle}>
      <h2>Login</h2>
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <button onClick={() => shop.login(email, password)}>Login</button>
    </section>
  );
}

export default LoginPage;
