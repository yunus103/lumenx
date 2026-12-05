"use client";

export default function GlobalError() {
  return (
    <html lang="tr">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          padding: 24,
          textAlign: "center",
          background: "#66142a",
          color: "#f3eadf",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ margin: 0, fontSize: 24 }}>Bir şeyler ters gitti</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>Sayfa yüklenirken beklenmedik bir hata oluştu. Lütfen sayfayı yenileyin.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{ padding: "12px 24px", border: "1px solid #f3eadf", background: "transparent", color: "#f3eadf", cursor: "pointer", font: "inherit" }}
        >
          Sayfayı yenile
        </button>
      </body>
    </html>
  );
}
