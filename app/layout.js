import './globals.css';

export const metadata = {
  title: 'AI Investment Dashboard',
  description: 'Visualize AI investment datasets as aligned line charts.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="app-body">{children}</body>
    </html>
  );
}
