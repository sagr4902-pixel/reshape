// Fallback for requests outside any locale (e.g. unknown top-level files).
export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '3rem', background: '#121110', color: '#F7F0E9' }}>
        <h1>الصفحة غير موجودة · Page not found</h1>
        <p>
          <a href="/ar" style={{ color: '#EC572E' }}>
            ريشيب الظهران
          </a>{' '}
          ·{' '}
          <a href="/en" style={{ color: '#EC572E' }}>
            RESHAPE Dhahran
          </a>
        </p>
      </body>
    </html>
  );
}
