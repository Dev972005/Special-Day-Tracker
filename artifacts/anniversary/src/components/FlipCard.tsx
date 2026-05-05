import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

export interface FlipCardProps {
  index: number;
  date: string;
  title: string;
  quote: string;
  note: string;
  gradient: string;
  position: "left" | "right";
}

export function FlipCard({ index, date, title, quote, note, gradient }: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px" }}
      transition={{ duration: 0.8, ease: "easeOut", delay: index * 0.08 }}
      style={{ width: "100%", maxWidth: "360px" }}
    >
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        style={{
          perspective: "1200px",
          cursor: "pointer",
          width: "100%",
          aspectRatio: "3/4",
          position: "relative",
        }}
        className="group"
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            position: "relative",
            transformStyle: "preserve-3d",
            transition: "transform 0.75s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            borderRadius: "1rem",
            boxShadow: isFlipped
              ? "0 20px 60px rgba(232,82,106,0.35)"
              : "0 4px 24px rgba(0,0,0,0.5)",
          }}
          className="group-hover:-translate-y-2"
        >
          {/* Front Side */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              borderRadius: "1rem",
              overflow: "hidden",
              border: "1px solid rgba(232,82,106,0.25)",
              background: `linear-gradient(to bottom, rgba(8,8,16,0.1) 0%, rgba(8,8,16,0.85) 70%, rgba(8,8,16,0.97) 100%), ${gradient}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: "1.5rem",
            }}
          >
            <div style={{ position: "absolute", top: "1rem", right: "1rem", opacity: 0.5 }}>
              <div style={{
                width: "2rem", height: "2rem", borderRadius: "50%",
                background: "rgba(255,255,255,0.08)", backdropFilter: "blur(8px)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Heart size={14} color="white" />
              </div>
            </div>
            <div style={{ position: "relative", zIndex: 10 }}>
              <p style={{
                color: "rgba(255,255,255,0.55)",
                fontFamily: "'Playfair Display', serif",
                fontSize: "0.7rem",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
              }}>
                {date}
              </p>
              <h3 style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "1.6rem",
                fontWeight: 700,
                color: "white",
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}>
                {title}
              </h3>
            </div>
            <div style={{
              position: "absolute",
              bottom: 0, left: 0, right: 0,
              height: "3px",
              background: "linear-gradient(90deg, transparent, rgba(232,82,106,0.6), transparent)",
            }} />
          </div>

          {/* Back Side */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              borderRadius: "1rem",
              border: "1px solid rgba(232,82,106,0.3)",
              background: "rgba(10,6,14,0.97)",
              backdropFilter: "blur(12px)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "2rem",
              textAlign: "center",
            }}
          >
            <Heart size={22} color="rgba(232,82,106,0.5)" fill="rgba(232,82,106,0.15)" style={{ marginBottom: "1.5rem" }} />
            <p style={{
              fontFamily: "'Playfair Display', serif",
              fontStyle: "italic",
              fontSize: "1.1rem",
              color: "rgba(255,255,255,0.9)",
              lineHeight: 1.7,
              marginBottom: "1.25rem",
            }}>
              "{quote}"
            </p>
            <div style={{ width: "3rem", height: "1px", background: "rgba(232,82,106,0.35)", marginBottom: "1.25rem" }} />
            <p style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "0.85rem",
              color: "rgba(255,255,255,0.45)",
              lineHeight: 1.6,
            }}>
              {note}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
