"use client";

/*
 * Sign in. Mock only: a regular email + password form (demo accounts, password demo1234),
 * plus one-click demo roles so every role's view is one click away.
 * Design system: Input, PasswordField, Button, RadioCards (from @/components/ui).
 */
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Building2, ClipboardList, ShieldCheck, UserRound, Users } from "lucide-react";
import { Button, Input, PasswordField, RadioCards } from "@/components/ui";
import { DEMO_PASSWORD, findUser, findUserByEmail, users } from "@/mock";
import { ROLE_LABEL } from "@/lib/roles";
import { useSession } from "@/lib/session";
import type { User } from "@/types/domain";
import styles from "./login.module.css";

const ROLE_ICON = { "platform-admin": ShieldCheck, "org-admin": Building2, cxo: BarChart3, manager: Users, engineer: ClipboardList } as const;

function roleTitle(user: User) {
  if (user.role === "engineer") return `Engineer · ${user.facilityIds.length === 1 ? "one facility" : `${user.facilityIds.length} facilities`}`;
  return ROLE_LABEL[user.role];
}

export default function LoginPage() {
  const router = useRouter();
  const { user, ready, signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [demo, setDemo] = useState<string | null>("u-oa1");

  useEffect(() => { if (ready && user) router.replace("/"); }, [ready, user, router]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const match = findUserByEmail(email);
    if (!match || password !== DEMO_PASSWORD) { setError("That email and password don't match a demo account."); return; }
    signIn(match.id);
  }

  const chosen = findUser(demo);

  return <div className={styles.page}>
    <aside className={`${styles.brandPanel} on-dark`}>
      <Image src="/images/sustainable-district-v2.webp" alt="" fill priority sizes="(max-width: 960px) 100vw, 45vw" className={styles.brandImage} />
      <div className={styles.brandScrim} aria-hidden="true" />
      <div className={styles.brandTop}><Image src="/images/sa-nest-symbol.png" alt="" width={32} height={32} className={styles.logo} />SA Nest</div>
      <div className={styles.brandCopy}>
        <h1>Carbon accounting for Scope 1 and Scope 2.</h1>
        <p>Collect each facility&rsquo;s monthly data, see your footprint, and report with confidence.</p>
      </div>
    </aside>

    <main className={styles.formSide}>
      <div className={styles.formWrap}>
        <div className={styles.prototype}>Prototype · mock data and demo accounts only</div>
        <h2 className={styles.title}>Sign in</h2>
        <p className={styles.lead}>Use a demo account (password <code>{DEMO_PASSWORD}</code>) or pick a role below.</p>

        <form className={styles.form} onSubmit={submit} noValidate>
          <Input label="Email" type="email" autoComplete="email" placeholder="name@company.com" value={email} onChange={e => { setEmail(e.target.value); setError(undefined); }} error={error} />
          <PasswordField label="Password" autoComplete="current-password" value={password} onChange={e => { setPassword(e.target.value); setError(undefined); }} />
          <Button type="submit" variant="primary" className={styles.full}>Sign in</Button>
        </form>

        <div className={styles.or}><span>or continue with a demo role</span></div>

        <RadioCards
          name="demo-role"
          aria-label="Demo role"
          value={demo}
          onValueChange={setDemo}
          minColumnWidth={200}
          options={users.map(u => {
            const Icon = ROLE_ICON[u.role] ?? UserRound;
            return { value: u.id, icon: <Icon size={18} aria-hidden="true" />, label: roleTitle(u), description: u.summary, meta: u.name };
          })}
        />
        <Button variant="primary" className={styles.full} disabled={!chosen} onClick={() => chosen && signIn(chosen.id)}>
          {chosen ? `Continue as ${chosen.firstName} · ${roleTitle(chosen)}` : "Choose a role"}
        </Button>
      </div>
    </main>
  </div>;
}
