import "./globals.css";

export const metadata = {
  title: "Школьная информационная система",
  description: "Административная система управления школьной базой данных"
};

export default function RootLayout({ children }) {
  return <html lang="ru"><body>{children}</body></html>;
}
