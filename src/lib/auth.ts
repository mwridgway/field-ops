import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';
import { prisma } from './prisma';
import { loginSchema } from './validations';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        phoneNumber: { label: 'Phone Number', type: 'text' },
        pin: { label: 'PIN', type: 'password' },
      },
      async authorize(credentials) {
        // Validate input
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { phoneNumber, pin } = parsed.data;

        // Find employee by phone number
        const employee = await prisma.employee.findUnique({
          where: { phoneNumber },
          include: {
            devices: {
              where: { status: 'APPROVED' },
            },
          },
        });

        if (!employee || !employee.isActive) {
          return null;
        }

        // Verify PIN
        const isPinValid = await bcrypt.compare(pin, employee.pinHash);
        if (!isPinValid) {
          return null;
        }

        // Return user object
        return {
          id: employee.id,
          name: employee.name,
          phoneNumber: employee.phoneNumber,
          role: employee.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Add user info to token on sign in
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.phoneNumber = user.phoneNumber;
      }
      return token;
    },
    async session({ session, token }) {
      // Add custom fields to session
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.phoneNumber = token.phoneNumber as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
});
