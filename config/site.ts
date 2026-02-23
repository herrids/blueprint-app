export const siteConfig = {
    name: "Blueprint App",
    description: "A modern full-stack blueprint built with Next.js",
    url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    theme: {
        primaryColor: "#0f172a",
        radius: "0.5rem",
        backgroundColor: "#ffffff",
        foregroundColor: "#0f172a",
    },
    typography: {
        fontSans: "Inter",
        fontMono: "Fira Code",
    },
    links: {
        github: "https://github.com/yourusername/blueprint-app",
    },
}

export type SiteConfig = typeof siteConfig
