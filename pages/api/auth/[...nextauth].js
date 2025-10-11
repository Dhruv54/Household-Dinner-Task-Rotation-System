import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { AuditService } from '@/services/auditService';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        try {
          await connectDB();

          const user = await User.findOne({ email: credentials.email }).select(
            '+password'
          );

          if (!user) {
            await AuditService.log({
              user: { _id: null },
              action: 'FAILED_LOGIN',
              resource: 'Auth',
              details: { email: credentials.email, reason: 'User not found' },
              ipAddress: req.headers?.['x-forwarded-for'] || null,
              userAgent: req.headers?.['user-agent'] || null,
              status: 'failure',
            });
            throw new Error('Invalid email or password');
          }

          if (!user.isActive) {
            await AuditService.log({
              user: user._id,
              action: 'FAILED_LOGIN',
              resource: 'Auth',
              details: { reason: 'Account inactive' },
              ipAddress: req.headers?.['x-forwarded-for'] || null,
              userAgent: req.headers?.['user-agent'] || null,
              status: 'failure',
            });
            throw new Error('Account is inactive');
          }

          const isPasswordValid = await user.comparePassword(
            credentials.password
          );

          if (!isPasswordValid) {
            await AuditService.log({
              user: user._id,
              action: 'FAILED_LOGIN',
              resource: 'Auth',
              details: { reason: 'Invalid password' },
              ipAddress: req.headers?.['x-forwarded-for'] || null,
              userAgent: req.headers?.['user-agent'] || null,
              status: 'failure',
            });
            throw new Error('Invalid email or password');
          }

          // Update last login
          user.lastLogin = new Date();
          await user.save();

          await AuditService.log({
            user: user._id,
            action: 'LOGIN',
            resource: 'Auth',
            ipAddress: req.headers?.['x-forwarded-for'] || null,
            userAgent: req.headers?.['user-agent'] || null,
            status: 'success',
          });

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (error) {
          throw new Error(error.message);
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};

export default NextAuth(authOptions);

