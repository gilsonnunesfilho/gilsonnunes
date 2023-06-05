import './globals.css'

export const metadata = {
  title: 'Gilson Nunes',
  description: 'Lead designer and developer at Fluido',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='en'>
      <body className=''>{children}</body>
    </html>
  )
}
