import './globals.css'

type Props = {
  children: React.ReactNode
  // details: React.ReactNode
}

export const metadata = {
  title: 'Gilson Nunes',
  description: 'Lead designer and developer at Fluido',
}

export default function RootLayout({
  children,
}: // details,
Props) {
  return (
    <html lang="en">
      <body className="bg-white text-neutral-600 dark:bg-black dark:text-neutral-400">
        {children}
        {/* {details} */}
      </body>
    </html>
  )
}
