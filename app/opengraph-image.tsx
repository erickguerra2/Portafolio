import { ImageResponse } from "next/og";

export const alt = "Erick Guerra — Un viaje por el código y el espacio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

/** Imagen para redes: cielo nocturno con el nombre en estilo editorial. */
export default function Image() {
  const stars = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 337) % 1200,
    y: (i * 211) % 630,
    r: 1 + (i % 3),
    o: 0.25 + ((i * 7) % 10) / 16,
  }));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse at 50% 120%, #1d2a4a 0%, #05070d 60%)",
          color: "#eef0f3",
          position: "relative",
        }}
      >
        {stars.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              width: s.r,
              height: s.r,
              borderRadius: 999,
              background: "white",
              opacity: s.o,
            }}
          />
        ))}
        <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 10, opacity: 0.6 }}>
          <div
            style={{
              width: 12,
              height: 12,
              border: "1.5px solid white",
              transform: "rotate(45deg)",
              marginRight: 22,
            }}
          />
          PORTAFOLIO
        </div>
        <div style={{ fontSize: 96, letterSpacing: 24, marginTop: 24 }}>ERICK GUERRA</div>
        <div style={{ width: 120, height: 1, background: "rgba(255,255,255,0.35)", margin: "36px 0" }} />
        <div style={{ fontSize: 26, letterSpacing: 8, opacity: 0.75 }}>
          UN VIAJE POR EL CÓDIGO Y EL ESPACIO
        </div>
      </div>
    ),
    size,
  );
}
