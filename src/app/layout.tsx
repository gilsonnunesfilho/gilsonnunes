import './globals.css'

export const metadata = {
  title: 'Gilson Nunes',
  description: 'Lead designer and developer at Fluido',
}

export default function RootLayout({
  children,
}: // details,
{
  children: React.ReactNode
  // details: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-white text-black dark:bg-black dark:text-white">
        {children}
        {/* {details} */}
      </body>
    </html>
  )
}
