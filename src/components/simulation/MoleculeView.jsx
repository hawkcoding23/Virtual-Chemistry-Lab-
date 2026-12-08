import { memo } from "react";

function MoleculeView({ reaction, progress = 0, language = "en" }) {
  const reactants = (reaction?.samples ?? []).slice(0, 4);
  const products = (reaction?.outcome?.products ?? reaction?.products ?? []).slice(0, 4);
  const productStage = progress >= 0.55;
  const items = productStage && products.length ? products : reactants;
  const getLabel = (item) => item?.formula || item?.chemical?.formula || item?.id || item?.chemical?.name || "Molecule";
  return <aside className="molecule-view-panel" aria-label={language === "hi" ? "अणु दृश्य" : "Molecule view"}>
    <div><small>{language === "hi" ? "आणविक दृश्य" : "MOLECULAR VIEW"}</small><strong>{productStage ? (language === "hi" ? "उत्पाद" : "Products") : (language === "hi" ? "अभिकारक" : "Reactants")}</strong></div>
    <svg viewBox="0 0 420 150" role="img" aria-label={items.map(getLabel).join(" + ")}>
      {items.map((item, index) => {
        const x = 72 + index * (276 / Math.max(1, items.length - 1));
        const tint = item.color || item.chemical?.color || (productStage ? "#f2bd64" : "#5ed6c2");
        return <g key={`${getLabel(item)}-${index}`} className="molecule-unit" style={{ "--molecule-delay": `${index * 80}ms` }}>
          <line x1={x - 22} y1="62" x2={x + 22} y2="62" stroke="#9bc6c3" strokeWidth="4" strokeLinecap="round" />
          <circle cx={x - 24} cy="62" r="13" fill={tint} opacity=".95" />
          <circle cx={x + 24} cy="62" r="13" fill="#e4f2ed" opacity=".9" />
          <circle cx={x} cy="62" r="19" fill={tint} stroke="#e8fffa" strokeWidth="2" />
          <text x={x} y="112" textAnchor="middle">{getLabel(item)}</text>
        </g>;
      })}
      {!items.length && <text x="210" y="77" textAnchor="middle">{reaction?.equation || "Reaction"}</text>}
    </svg>
    <code>{reaction?.equation}</code>
  </aside>;
}

export default memo(MoleculeView);
