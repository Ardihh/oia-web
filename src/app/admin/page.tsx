export default function AdminRedirectPage() {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="refresh" content="0; url=/en/admin/" />
        <link rel="canonical" href="/en/admin/" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <title>Redirecting to Admin Portal - OIA Universitas Mataram</title>
      </head>
      <body className="bg-slate-50 flex items-center justify-center min-h-screen font-sans text-slate-700">
        <div className="text-center p-6">
          <p className="text-sm font-semibold">Memuat...</p>
          <p className="text-xs text-slate-500 mt-1">Opening UNRAM OIA Admin Dashboard...</p>
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `if (typeof window !== 'undefined') { window.location.replace('/en/admin/'); }`,
          }}
        />
      </body>
    </html>
  );
}
