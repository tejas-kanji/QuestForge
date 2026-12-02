import { SignupForm } from "@/app/(auth)/signup/signup-form";
import { QuestForgeHeader } from "@/components/questforge-header/questforge-header";

export default function SignupPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <QuestForgeHeader />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6 py-12">
        <SignupForm />
      </main>
    </div>
  );
}