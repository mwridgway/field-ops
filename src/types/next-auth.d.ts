import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
      phoneNumber: string;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    name: string;
    phoneNumber: string;
    role: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
    phoneNumber: string;
  }
}
