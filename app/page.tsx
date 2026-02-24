import { auth, signOut } from "@/auth"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default async function Home() {
  const session = await auth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4">
      <main className="flex w-full max-w-2xl flex-col items-center gap-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Blueprint App</h1>
          <p className="text-muted-foreground text-lg">Select an example page to view.</p>
        </div>

        <div className="grid w-full gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Authentication</CardTitle>
              <CardDescription>Login and Register flows.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/login">Login Page</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/register">Register Page</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Example Pages</CardTitle>
              <CardDescription>Public and Protected routes.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/public">Public Page</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/protected">Protected Page</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {session?.user && (
          <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm dark:bg-zinc-950 text-center space-y-4">
            <p className="text-lg">
              Logged in as <span className="font-semibold">{session.user?.name || session.user?.email}</span>
            </p>
            <form
              action={async () => {
                "use server"
                await signOut()
              }}
            >
              <Button variant="destructive" className="w-full">
                Logout
              </Button>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}
