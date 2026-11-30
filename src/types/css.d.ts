// Type declarations for the CSS files the Expo template imports on web.
// React Native itself does not use these, but TypeScript must resolve them.

declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

declare module '@/global.css';
