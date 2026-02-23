import { auth, signOut } from "@/auth"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function Home() {
  const session = await auth()

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4">
      <main className="flex w-full max-w-md flex-col items-center gap-8 rounded-xl border bg-white p-8 shadow-sm dark:bg-zinc-950">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Blueprint App</h1>
          <p className="text-muted-foreground text-sm">Welcome to your authentication blueprint.</p>
        </div>

        <div className="w-full space-y-4">
          {session ? (
            <div className="space-y-4 text-center">
              <p className="text-lg">
                Hello, <span className="font-semibold">{session.user?.name || session.user?.email}</span>!
              </p>
              <div className="flex flex-col gap-2">
                <form
                  action={async () => {
                    "use server"
                    await signOut()
                  }}
                >
                  <Button variant="outline" className="w-full">
                    Logout
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-center text-muted-foreground">You are not logged in.</p>
              <div className="grid grid-cols-2 gap-4">
                <Button asChild variant="default">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
