"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LogIn, LockKeyhole, Mail, Users } from "lucide-react";
import { useState } from "react";
import crest from "@/assets/ceuma.png";

export function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const PasswordIcon = showPassword ? EyeOff : Eye;

  return <div className="login-page">
    <section className="login-card" aria-labelledby="login-title">
      <div className="login-brand">
        <Image className="login-crest" src={crest} alt="CEUMA Universidade" width={62} height={61} />
        <h1 id="login-title"><span>Ceuma</span> <span className="login-title-maps">Maps</span></h1>
        <p>Seu campus, seu caminho.</p>
      </div>

      <form className="login-form" onSubmit={(event) => event.preventDefault()}>
        <div className="field login-field">
          <label htmlFor="admin-email">E-mail</label>
          <div className="login-input-wrap">
            <Mail size={19} aria-hidden="true" />
            <input id="admin-email" type="email" autoComplete="username" placeholder="Seu e-mail institucional" required />
          </div>
        </div>
        <div className="field">
          <label htmlFor="admin-password">Senha</label>
          <div className="login-password">
            <LockKeyhole size={19} aria-hidden="true" />
            <input id="admin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Sua senha" required />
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
        <Users size={20} aria-hidden="true" /> Continuar como visitante <ArrowRight size={19} aria-hidden="true" />
      </Link>
    </section>
  </div>;
}
