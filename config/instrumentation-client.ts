// instrumentation-client.ts
export function register() {
  if (typeof window !== 'undefined') {
    // Client-side instrumentation
    console.log('Client instrumentation loaded');
  }
}
