import { auth } from "@/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function ProtectedPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4">
      <main className="flex w-full max-w-md flex-col items-center gap-8 rounded-xl border bg-white p-8 shadow-sm dark:bg-zinc-950">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Protected Page</h1>
          <p className="text-muted-foreground text-sm">
            You are logged in as <span className="font-semibold">{session.user?.name || session.user?.email}</span>.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">Back to Home</Link>
        </Button>
      </main>
    </div>
  )
}
