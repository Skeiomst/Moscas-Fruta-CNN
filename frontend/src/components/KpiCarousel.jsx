import React, { useRef } from "react";
import "../styles/kpiCarousel.css";

export default function KpiCarousel({ kpis }) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const scrollAmount = direction === "left" ? -clientWidth / 2 : clientWidth / 2;
    scrollRef.current.scrollTo({
      left: scrollLeft + scrollAmount,
      behavior: "smooth",
    });
  };

  const renderKpiCard = (label, data) => {
    return (
      <div className="kpi-card" key={label}>
        <h3>{label}</h3>
        <p className="kpi-value">{data.value}</p>

        {/* Cambio porcentual (solo para capturas/promedio) */}
        {typeof data.change !== "undefined" && (
          <span className={data.change >= 0 ? "positive" : "negative"}>
            {data.change > 0 ? "▲" : "▼"} {data.change}%
          </span>
        )}

        {/* Día de máximo/mínimo */}
        {data.date && <small className="kpi-date">({data.date})</small>}
      </div>
    );
  };

  return (
    <div className="kpi-carousel-container">
      <button className="carousel-btn left" onClick={() => scroll("left")}>◀</button>

      <div className="kpi-carousel" ref={scrollRef}>
        {Object.entries(kpis).map(([label, data]) => renderKpiCard(label, data))}
      </div>

      <button className="carousel-btn right" onClick={() => scroll("right")}>▶</button>
    </div>
  );
}
