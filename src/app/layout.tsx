import "@fontsource-variable/inter/index.css";
import "./globals.css";

export const metadata = { title: { default: "JatraFlow", template: "%s | JatraFlow" } };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
