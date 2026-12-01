"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LogIn } from "lucide-react";
import { useState } from "react";
import crest from "@/assets/ceuma.png";

export function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const PasswordIcon = showPassword ? EyeOff : Eye;

  return <div className="login-page">
    <section className="login-card" aria-labelledby="login-title">
      <div className="login-brand">
        <Image className="login-crest" src={crest} alt="" width={62} height={61} />
        <h1 id="login-title">Ceuma Maps</h1>
        <p>Seu campus, seu caminho.</p>
      </div>

      <form className="login-form" onSubmit={(event) => event.preventDefault()} aria-describedby="admin-login-status">
        <p id="admin-login-status">A entrada administrativa ainda está indisponível.</p>
        <label className="field">E-mail
          <input type="email" autoComplete="username" placeholder="seu@email.com" required />
        </label>
        <div className="field">
          <label htmlFor="admin-password">Senha</label>
          <div className="login-password">
            <input id="admin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" required />
            <button type="button" className="login-password-toggle"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setShowPassword((visible) => !visible)}>
              <PasswordIcon size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
        <button className="primary" type="submit" disabled>
          <LogIn size={19} aria-hidden="true" /> Entrar
        </button>
      </form>
      <div className="login-divider">ou</div>
      <Link href="/inicio" className="secondary login-guest">
        Continuar como visitante <ArrowRight size={19} aria-hidden="true" />
      </Link>
    </section>
  </div>;
}
