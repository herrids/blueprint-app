"use server"

import { z } from "zod"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

const registerSchema = z.object({
    name: z.string().min(2, {
        message: "Name must be at least 2 characters.",
    }),
    email: z.string().email({
        message: "Please enter a valid email address.",
    }),
    password: z.string().min(6, {
        message: "Password must be at least 6 characters.",
    }),
})

export async function registerUser(values: z.infer<typeof registerSchema>) {
    try {
        const validatedData = registerSchema.safeParse(values)

        if (!validatedData.success) {
            return { error: "Invalid input fields." }
        }

        const { email, password, name } = validatedData.data

        // 1. Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        })

        if (existingUser) {
            return { error: "User with this email already exists." }
        }

        // 2. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10)

        // 3. Create the user
        await prisma.user.create({
            data: {
                email,
                name,
                password: hashedPassword,
            },
        })

        return { success: true }
    } catch (error) {
        console.error("Failed to register user:", error)
        return { error: "Something went wrong during registration." }
    }
}
