import * as Sentry from '@sentry/nextjs';

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

// Only initialize Sentry if DSN is configured
if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NODE_ENV,
    
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    
    debug: false,

    // Filter out errors
    beforeSend(event, hint) {
      const error = hint.originalException;
      
      // Don't send MongoDB connection errors in development
      if (process.env.NODE_ENV === 'development' && 
          error?.message?.includes('ECONNREFUSED')) {
        return null;
      }
      
      return event;
    },
  });
}
