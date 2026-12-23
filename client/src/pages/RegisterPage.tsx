import { useState } from "react";
import { formStyle } from "../components/styles";
import type { Shop } from "../store/useShop";

function RegisterPage({ shop }: { shop: Shop }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <section style={formStyle}>
      <h2>Register</h2>
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password (8+ characters)" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <button onClick={() => shop.register(name, email, password)}>Create Account</button>
    </section>
  );
}

export default RegisterPage;
