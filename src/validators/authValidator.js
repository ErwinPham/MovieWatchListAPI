const { z } = require('zod');

const registSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters"),
    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Please provide a valid email")
        .toLowerCase(),
    password: z
        .string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
});

const logInSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Please provide a valid email")
        .toLowerCase(),
    password: z.string().min(1, "Password is required"),
});

module.exports = {
    registSchema,
    logInSchema
} 