import { useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EXPERIMENT_APPARATUS_MAP, APPARATUS_DISPLAY_NAMES, getAlmirahForChemical } from '../../data/storageConfig';

const ALMIRAH_INFO = {
  'acids': { label: 'ACIDS', color: '#e53e3e', icon: '🧪', position: [-6, 0, -4] },
  'bases': { label: 'BASES', color: '#3182ce', icon: '🧪', position: [-6, 0, 0] },
  'salts': { label: 'SALTS', color: '#38a169', icon: '🧂', position: [-6, 0, 4] },
  'indicators': { label: 'INDICATORS', color: '#d69e2e', icon: '🎨', position: [6, 0, -4] },
  'organics': { label: 'ORGANICS', color: '#805ad5', icon: '🌿', position: [6, 0, 0] },
  'elements-gases': { label: 'ELEMENTS & GASES', color: '#dd6b20', icon: '⚗️', position: [6, 0, 4] },
};

export default function PreparationPanel({
  experiment,
  chemicals,
  requiredChemicals = [],
  requiredApparatus = [],
  collectedItems = [],
  inventory = [],
  onCollectChemical,
  onCollectApparatus,
  onRemoveItem,
  onStartExperiment,
  onCancelPreparation,
  currentStep = 0,
  totalSteps = 14,
  isInStorageRoom = false,
  highlightedCategory,
  setHighlightedCategory,
}) {
  const [expandedSections, setExpandedSections] = useState({
    chemicals: true,
    apparatus: true,
    collected: true,
    progress: true,
  });

  const [hoveredItem, setHoveredItem] = useState(null);
  const [showDetails, setShowDetails] = useState(null);

  // Calculate completion percentages
  const chemicalProgress = useMemo(() => {
    if (requiredChemicals.length === 0) return 100;
    const collectedChemicals = collectedItems.filter(i => i.type === 'chemical');
    return Math.round((collectedChemicals.length / requiredChemicals.length) * 100);
  }, [requiredChemicals, collectedItems]);

  const apparatusProgress = useMemo(() => {
    if (requiredApparatus.length === 0) return 100;
    const collectedApparatus = collectedItems.filter(i => i.type === 'apparatus');
    return Math.round((collectedApparatus.length / requiredApparatus.length) * 100);
  }, [requiredApparatus, collectedItems]);

  const overallProgress = useMemo(() => {
    const totalRequired = requiredChemicals.length + requiredApparatus.length;
    if (totalRequired === 0) return 100;
    return Math.round((collectedItems.length / totalRequired) * 100);
  }, [requiredChemicals, requiredApparatus, collectedItems]);

  const canProceed = overallProgress >= 100;

  // Get chemical details
  const getChemicalDetails = (chemId) => {
    const chem = chemicals[chemId];
    if (!chem) return null;
    const almirahId = getAlmirahForChemical(chem);
    const almirah = ALMIRAH_INFO[almirahId];
    return { ...chem, almirahId, almirahLabel: almirah?.label, almirahColor: almirah?.color };
  };

  // Get apparatus details
  const getApparatusDetails = (appId) => {
    return {
      id: appId,
      name: APPARATUS_DISPLAY_NAMES[appId] || appId,
      category: getApparatusCategory(appId),
    };
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleChemicalClick = (chemId) => {
    if (onCollectChemical) onCollectChemical(chemId);
  };

  const handleApparatusClick = (appId) => {
    if (onCollectApparatus) onCollectApparatus(appId);
  };

  const handleRemoveClick = (item) => {
    if (onRemoveItem) onRemoveItem(item);
  };

  if (!experiment) return null;

  return (
    <div className="preparation-panel" style={panelStyles.container}>
      {/* Header */}
      <div style={panelStyles.header}>
        <div style={panelStyles.titleRow}>
          <h2 style={panelStyles.title}>📋 Experiment Preparation</h2>
          <span style={panelStyles.badge}>{experiment.id}</span>
        </div>
        <p style={panelStyles.subtitle}>{experiment.name || experiment.title}</p>
        <div style={panelStyles.progressBar}>
          <div
            style={{
              ...panelStyles.progressFill,
              width: `${overallProgress}%`,
              background: overallProgress >= 100 ? 'linear-gradient(90deg, #48bb78, #38a169)' : 'linear-gradient(90deg, #67e5db, #589aff)',
            }}
          />
        </div>
        <div style={panelStyles.progressText}>
          <span>Overall: {overallProgress}%</span>
          <span>Step {currentStep} of {totalSteps}</span>
        </div>
      </div>

      {/* Chemicals Section */}
      <div style={panelStyles.section}>
        <button
          style={{ ...panelStyles.sectionHeader, borderColor: expandedSections.chemicals ? '#67e5db' : 'transparent' }}
          onClick={() => toggleSection('chemicals')}
          aria-expanded={expandedSections.chemicals}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>🧪</span>
            <strong>Chemicals Required</strong>
            <span style={panelStyles.countBadge}>
              {collectedItems.filter(i => i.type === 'chemical').length} / {requiredChemicals.length}
            </span>
            <span style={{ marginLeft: 'auto', transition: 'transform 0.2s', transform: expandedSections.chemicals ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              ▼
            </span>
          </span>
        </button>

        {expandedSections.chemicals && (
          <div style={panelStyles.sectionContent}>
            {requiredChemicals.length === 0 ? (
              <p style={panelStyles.emptyState}>No chemicals required for this experiment</p>
            ) : (
              requiredChemicals.map((chemReq, index) => {
                const details = getChemicalDetails(chemReq.id);
                const isCollected = collectedItems.some(i => i.type === 'chemical' && i.id === chemReq.id);
                const collectedItem = collectedItems.find(i => i.type === 'chemical' && i.id === chemReq.id);
                const quantity = chemReq.quantity || 'As needed';
                const almirah = details?.almirahLabel || 'Unknown';
                const almirahColor = details?.almirahColor || '#718096';

                return (
                  <div
                    key={chemReq.id}
                    style={{
                      ...panelStyles.itemRow,
                      opacity: isCollected ? 0.7 : 1,
                      background: isCollected ? 'rgba(72, 187, 120, 0.1)' : 'transparent',
                      borderLeft: `4px solid ${isCollected ? '#48bb78' : almirahColor}`,
                    }}
                    onMouseEnter={() => setHoveredItem({ type: 'chemical', id: chemReq.id })}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <div style={panelStyles.itemMain}>
                      <div style={panelStyles.itemIcon}>
                        {isCollected ? '✓' : details?.almirahIcon || '🧪'}
                      </div>
                      <div style={panelStyles.itemInfo}>
                        <div style={panelStyles.itemName}>{details?.name || chemReq.id}</div>
                        <div style={panelStyles.itemFormula}>{details?.formula || ''}</div>
                        <div style={{ ...panelStyles.itemMeta, color: almirahColor }}>
                          📍 {almirah} • 📦 {quantity}
                        </div>
                      </div>
                    </div>
                    <div style={panelStyles.itemActions}>
                      {isCollected ? (
                        <button
                          style={panelStyles.removeBtn}
                          onClick={(e) => { e.stopPropagation(); handleRemoveClick({ type: 'chemical', id: chemReq.id }); }}
                          title="Return to storage"
                        >
                          ↩ Return
                        </button>
                      ) : (
                        <button
                          style={{ ...panelStyles.collectBtn, background: almirahColor }}
                          onClick={(e) => { e.stopPropagation(); handleChemicalClick(chemReq.id); }}
                          disabled={isInStorageRoom && highlightedCategory !== almirah.toLowerCase().replace(' & ', '-').replace(' ', '-')}
                          title={isInStorageRoom && highlightedCategory !== almirah.toLowerCase().replace(' & ', '-').replace(' ', '-')
                            ? `Go to ${almirah} section in storage room`
                            : 'Collect from storage'}
                        >
                          {isInStorageRoom ? '📍 Locate' : '📦 Collect'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Apparatus Section */}
      <div style={panelStyles.section}>
        <button
          style={{ ...panelStyles.sectionHeader, borderColor: expandedSections.apparatus ? '#67e5db' : 'transparent' }}
          onClick={() => toggleSection('apparatus')}
          aria-expanded={expandedSections.apparatus}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>🔧</span>
            <strong>Apparatus Required</strong>
            <span style={panelStyles.countBadge}>
              {collectedItems.filter(i => i.type === 'apparatus').length} / {requiredApparatus.length}
            </span>
            <span style={{ marginLeft: 'auto', transition: 'transform 0.2s', transform: expandedSections.apparatus ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              ▼
            </span>
          </span>
        </button>

        {expandedSections.apparatus && (
          <div style={panelStyles.sectionContent}>
            {requiredApparatus.length === 0 ? (
              <p style={panelStyles.emptyState}>No apparatus required for this experiment</p>
            ) : (
              requiredApparatus.map((appReq, index) => {
                const details = getApparatusDetails(appReq.id);
                const isCollected = collectedItems.some(i => i.type === 'apparatus' && i.id === appReq.id);
                const quantity = appReq.quantity || 1;

                return (
                  <div
                    key={appReq.id}
                    style={{
                      ...panelStyles.itemRow,
                      opacity: isCollected ? 0.7 : 1,
                      background: isCollected ? 'rgba(72, 187, 120, 0.1)' : 'transparent',
                      borderLeft: `4px solid ${isCollected ? '#48bb78' : '#4a90d9'}`,
                    }}
                    onMouseEnter={() => setHoveredItem({ type: 'apparatus', id: appReq.id })}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <div style={panelStyles.itemMain}>
                      <div style={panelStyles.itemIcon}>
                        {isCollected ? '✓' : '🔧'}
                      </div>
                      <div style={panelStyles.itemInfo}>
                        <div style={panelStyles.itemName}>{details.name}</div>
                        <div style={{ ...panelStyles.itemMeta, color: '#4a90d9' }}>
                          📦 Qty: {quantity} • Category: {details.category}
                        </div>
                      </div>
                    </div>
                    <div style={panelStyles.itemActions}>
                      {isCollected ? (
                        <button
                          style={panelStyles.removeBtn}
                          onClick={(e) => { e.stopPropagation(); handleRemoveClick({ type: 'apparatus', id: appReq.id }); }}
                          title="Return to storage"
                        >
                          ↩ Return
                        </button>
                      ) : (
                        <button
                          style={panelStyles.collectBtn}
                          onClick={(e) => { e.stopPropagation(); handleApparatusClick(appReq.id); }}
                          title="Collect from equipment room"
                        >
                          📦 Collect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Collected Items / Inventory Section */}
      <div style={panelStyles.section}>
        <button
          style={{ ...panelStyles.sectionHeader, borderColor: expandedSections.collected ? '#67e5db' : 'transparent' }}
          onClick={() => toggleSection('collected')}
          aria-expanded={expandedSections.collected}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>🎒</span>
            <strong>Collected Items</strong>
            <span style={panelStyles.countBadge}>{collectedItems.length} items</span>
            <span style={{ marginLeft: 'auto', transition: 'transform 0.2s', transform: expandedSections.collected ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              ▼
            </span>
          </span>
        </button>

        {expandedSections.collected && (
          <div style={panelStyles.sectionContent}>
            {collectedItems.length === 0 ? (
              <p style={panelStyles.emptyState}>No items collected yet. Start by collecting chemicals and apparatus.</p>
            ) : (
              collectedItems.map((item, index) => (
                <div key={`${item.type}-${item.id}-${index}`} style={panelStyles.collectedRow}>
                  <span style={panelStyles.collectedIcon}>{item.type === 'chemical' ? '🧪' : '🔧'}</span>
                  <span style={panelStyles.collectedName}>
                    {item.type === 'chemical'
                      ? (chemicals[item.id]?.name || item.id)
                      : (APPARATUS_DISPLAY_NAMES[item.id] || item.id)
                    }
                  </span>
                  <button
                    style={panelStyles.removeSmallBtn}
                    onClick={(e) => { e.stopPropagation(); handleRemoveClick(item); }}
                    title="Return to storage"
                  >
                    ↩
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Progress & Actions */}
      <div style={panelStyles.section}>
        <div style={panelStyles.progressSection}>
          <div style={panelStyles.progressRow}>
            <div style={panelStyles.progressItem}>
              <div style={panelStyles.progressLabel}>Chemicals</div>
              <div style={panelStyles.progressBarSmall}>
                <div style={{ ...panelStyles.progressFillSmall, width: `${chemicalProgress}%`, background: chemicalProgress >= 100 ? '#48bb78' : '#67e5db' }} />
              </div>
              <span style={panelStyles.progressValue}>{chemicalProgress}%</span>
            </div>
            <div style={panelStyles.progressItem}>
              <div style={panelStyles.progressLabel}>Apparatus</div>
              <div style={panelStyles.progressBarSmall}>
                <div style={{ ...panelStyles.progressFillSmall, width: `${apparatusProgress}%`, background: apparatusProgress >= 100 ? '#48bb78' : '#4a90d9' }} />
              </div>
              <span style={panelStyles.progressValue}>{apparatusProgress}%</span>
            </div>
          </div>
        </div>

        <div style={panelStyles.actionBar}>
          <button
            style={{ ...panelStyles.cancelBtn, opacity: canProceed ? 1 : 0.5 }}
            onClick={onCancelPreparation}
            disabled={!canProceed && currentStep === 0}
          >
            ← Cancel Preparation
          </button>
          <button
            style={{
              ...panelStyles.startBtn,
              background: canProceed ? 'linear-gradient(135deg, #48bb78, #38a169)' : 'linear-gradient(135deg, #718096, #4a5568)',
              cursor: canProceed ? 'pointer' : 'not-allowed',
            }}
            onClick={onStartExperiment}
            disabled={!canProceed}
          >
            {canProceed ? '▶ Start Experiment' : `Collect ${requiredChemicals.length + requiredApparatus.length - collectedItems.length} more items`}
          </button>
        </div>

        {/* Step indicator */}
        <div style={panelStyles.stepIndicator}>
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              style={{
                ...panelStyles.stepDot,
                background: i < currentStep ? '#48bb78' : (i === currentStep ? '#67e5db' : '#4a5568'),
                transform: i === currentStep ? 'scale(1.3)' : 'scale(1)',
                boxShadow: i === currentStep ? '0 0 10px #67e5db' : 'none',
              }}
              title={`Step ${i + 1}`}
            />
          ))}
        </div>

      {/* Storage Room Navigation Hint */}
      {isInStorageRoom && (
        <div style={panelStyles.storageHint}>
          <strong>📍 In Storage Room:</strong> Walk to the highlighted almirah section.
          Required items glow with yellow rings. Click bottles to collect them.
          {highlightedCategory && (
            <span style={{ marginLeft: '12px', color: ALMIRAH_INFO[highlightedCategory]?.color || '#67e5db' }}>
              ◀ Currently at: {ALMIRAH_INFO[highlightedCategory]?.label}
            </span>
          )}
        </div>
      )}
      </div>
    </div>
  );
}

// Helper function to determine apparatus category
function getApparatusCategory(apparatusId) {
  const cats = {
    glassware: ['beaker-50ml','beaker-100ml','beaker-250ml','beaker-500ml','beaker-1000ml','test-tube','test-tube-rack','boiling-tube','conical-flask-50ml','conical-flask-100ml','conical-flask-250ml','conical-flask-500ml','volumetric-flask-50ml','volumetric-flask-100ml','volumetric-flask-250ml','volumetric-flask-500ml','volumetric-flask-1000ml','measuring-cylinder-10ml','measuring-cylinder-25ml','measuring-cylinder-50ml','measuring-cylinder-100ml','measuring-cylinder-250ml','measuring-cylinder-500ml','measuring-cylinder-1000ml','reagent-bottle-100ml','reagent-bottle-250ml','reagent-bottle-500ml','reagent-bottle-1000ml','dropping-bottle-30ml','dropping-bottle-60ml','dropping-bottle-125ml','pipette-graduated-10ml','pipette-graduated-25ml','pipette-volumetric-10ml','pipette-volumetric-25ml','pipette-volumetric-50ml','burette-25ml','burette-50ml','funnel-50mm','funnel-75mm','funnel-100mm','separating-funnel-100ml','separating-funnel-250ml','separating-funnel-500ml','glass-rod-200mm','glass-rod-300mm','watch-glass-50mm','watch-glass-75mm','watch-glass-100mm','evaporating-dish-60mm','evaporating-dish-80mm','evaporating-dish-100mm','crucible-25ml','crucible-50ml','crucible-lid','mortar-pestle-80mm','mortar-pestle-120mm','petri-dish-90mm','petri-dish-100mm','dropper-glass','dropper-plastic','wash-bottle-250ml','wash-bottle-500ml'],
    heating: ['bunsen-burner','spirit-lamp','tripod-stand','wire-gauze','heat-mat','test-tube-holder','tongs-crucible','tongs-beaker','clamp-universal','clamp-burette','clamp-test-tube','retort-stand','retort-stand-base','boss-head','lighter-piezo','lighter-flint'],
    tools: ['tweezers-pointed','tweezers-blunt','forceps','spatula-metal','spatula-porcelain','scoopula','thermometer-mercury-110','thermometer-mercury-360','thermometer-digital','balance-digital-200g','balance-digital-500g','balance-analytical','timer-digital','stopwatch','ph-meter','conductivity-meter'],
    safety: ['fume-hood','eyewash-station','safety-shower','fire-extinguisher-abc','fire-extinguisher-co2','fire-blanket','safety-goggles','lab-coat','gloves-nitrile','gloves-latex','gloves-heat','face-shield','spill-kit-acid','spill-kit-base','spill-kit-solvent','waste-container-sharps','waste-container-chemical','waste-container-bio'],
    furniture: ['workbench-island','workbench-wall','workbench-corner','cabinet-base','cabinet-wall','cabinet-corner','storage-rack-chemical','storage-rack-glassware','drawer-unit-3','drawer-unit-4','drawer-unit-5','sink-single','sink-double','tap-single','tap-double','tap-eyewash','stool-lab','chair-lab','chair-office','door-lab','window-lab','light-led-panel','light-emergency'],
  };
  for (const [cat, items] of Object.entries(cats)) {
    if (items.includes(apparatusId)) return cat;
  }
  return 'glassware';
}


  
const panelStyles = {
  container: {
    position: 'fixed',
    top: '80px',
    right: '20px',
    width: '420px',
    maxHeight: 'calc(100vh - 120px)',
    background: 'rgba(15, 15, 26, 0.98)',
    border: '1px solid rgba(103, 229, 219, 0.3)',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(103, 229, 219, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px)',
    color: '#eaf7f8',
    fontFamily: '"Inter", "Segoe UI", sans-serif',
    overflow: 'auto',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '20px',
  },
  header: {
    borderBottom: '1px solid rgba(103, 229, 219, 0.2)',
    paddingBottom: '16px',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '800',
    letterSpacing: '0.02em',
    background: 'linear-gradient(100deg, #9df1e1, #67d8de 54%, #96a9ff)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  badge: {
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.1em',
    padding: '4px 10px',
    background: 'rgba(103, 229, 219, 0.2)',
    border: '1px solid rgba(103, 229, 219, 0.4)',
    borderRadius: '6px',
    color: '#67e5db',
    textTransform: 'uppercase',
  },
  subtitle: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    color: 'rgba(234, 247, 248, 0.7)',
    lineHeight: 1.4,
  },
  progressBar: {
    height: '6px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '3px',
    overflow: 'hidden',
    marginBottom: '8px',
  },
  progressFill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.3s ease, background 0.3s ease',
    boxShadow: '0 0 10px rgba(103, 229, 219, 0.5)',
  },
  progressText: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: 'rgba(234, 247, 248, 0.6)',
  },
  section: {
    border: '1px solid rgba(103, 229, 219, 0.15)',
    borderRadius: '12px',
    overflow: 'hidden',
    background: 'rgba(255, 255, 255, 0.02)',
  },
  sectionHeader: {
    width: '100%',
    padding: '14px 16px',
    background: 'transparent',
    border: 'none',
    color: '#eaf7f8',
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '0.02em',
    textAlign: 'left',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.2s ease',
    borderBottom: '1px solid transparent',
  },
  countBadge: {
    fontSize: '11px',
    fontWeight: '700',
    padding: '2px 8px',
    background: 'rgba(103, 229, 219, 0.2)',
    borderRadius: '10px',
    color: '#67e5db',
    marginLeft: '8px',
  },
  sectionContent: {
    padding: '12px 16px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  emptyState: {
    padding: '16px',
    textAlign: 'center',
    color: 'rgba(234, 247, 248, 0.4)',
    fontSize: '13px',
    fontStyle: 'italic',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: '10px',
    transition: 'all 0.2s ease',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  itemMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
    minWidth: 0,
  },
  itemIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: 'rgba(103, 229, 219, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    flexShrink: 0,
    border: '1px solid rgba(103, 229, 219, 0.2)',
  },
  itemInfo: {
    minWidth: 0,
  },
  itemName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#eaf7f8',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  itemFormula: {
    fontSize: '12px',
    color: '#67e5db',
    fontFamily: '"JetBrains Mono", monospace',
    marginTop: '2px',
  },
  itemMeta: {
    fontSize: '11px',
    marginTop: '4px',
    fontWeight: '500',
  },
  itemActions: {
    flexShrink: 0,
  },
  collectBtn: {
    padding: '8px 14px',
    border: 'none',
    borderRadius: '8px',
    color: '#0f0f1a',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
  },
  removeBtn: {
    padding: '8px 14px',
    border: '1px solid rgba(229, 62, 62, 0.5)',
    borderRadius: '8px',
    color: '#e53e3e',
    background: 'rgba(229, 62, 62, 0.1)',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  collectedRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 12px',
    background: 'rgba(72, 187, 120, 0.1)',
    border: '1px solid rgba(72, 187, 120, 0.2)',
    borderRadius: '8px',
  },
  collectedIcon: {
    fontSize: '16px',
  },
  collectedName: {
    flex: 1,
    fontSize: '13px',
    color: '#eaf7f8',
  },
  removeSmallBtn: {
    padding: '4px 10px',
    border: '1px solid rgba(229, 62, 62, 0.4)',
    borderRadius: '6px',
    color: '#e53e3e',
    background: 'rgba(229, 62, 62, 0.1)',
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  progressSection: {
    padding: '4px 0',
  },
  progressRow: {
    display: 'flex',
    gap: '16px',
  },
  progressItem: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  progressLabel: {
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    color: 'rgba(234, 247, 248, 0.6)',
  },
  progressBarSmall: {
    height: '6px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFillSmall: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.3s ease',
  },
  progressValue: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#67e5db',
    textAlign: 'right',
  },
  actionBar: {
    display: 'flex',
    gap: '12px',
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid rgba(103, 229, 219, 0.15)',
  },
  cancelBtn: {
    flex: 1,
    padding: '12px 20px',
    border: '1px solid rgba(103, 229, 219, 0.3)',
    borderRadius: '10px',
    background: 'transparent',
    color: '#67e5db',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  startBtn: {
    flex: 1,
    padding: '14px 20px',
    border: 'none',
    borderRadius: '10px',
    color: '#0f0f1a',
    fontSize: '14px',
    fontWeight: '800',
    letterSpacing: '0.02em',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 20px rgba(72, 187, 120, 0.4)',
  },
  stepIndicator: {
    display: 'flex',
    justifyContent: 'center',
    gap: '6px',
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid rgba(103, 229, 219, 0.1)',
  },
  stepDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    transition: 'all 0.3s ease',
  },
  storageHint: {
    padding: '12px 16px',
    background: 'rgba(103, 229, 219, 0.1)',
    border: '1px solid rgba(103, 229, 219, 0.3)',
    borderRadius: '10px',
    fontSize: '12px',
    color: '#eaf7f8',
    lineHeight: 1.5,
  },
};

export { ALMIRAH_INFO };