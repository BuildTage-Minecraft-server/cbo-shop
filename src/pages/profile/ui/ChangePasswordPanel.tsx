import { PasswordForm } from "@/features/change-password";
import { Panel } from "@/shared/ui";

export function ChangePasswordPanel() {
  return (
    <Panel accent="blue" className="p-6">
      <h2 className="font-display text-2xl font-semibold uppercase tracking-wide text-white">Пароль</h2>
      <p className="mt-3 leading-7 text-body">Этот же пароль используется в лаунчере и на сайте.</p>
      <div className="mt-6">
        <PasswordForm />
      </div>
    </Panel>
  );
}
