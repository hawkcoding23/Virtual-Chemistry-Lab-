import { useState, useCallback, useMemo, useEffect } from 'react';
import { buildExperimentConfig, classifyReactionCategory, EXPERIMENT_CATEGORIES } from '../components/simulation/simulationEngine';
import { EXPERIMENT_APPARATUS_MAP, getAlmirahForChemical } from '../data/storageConfig';

/**
 * 14-Step Experiment Preparation Workflow
 *
 * Steps:
 * 1. SELECT_EXPERIMENT - User chooses experiment from menu
 * 2. VIEW_REQUIREMENTS - System analyzes and shows required chemicals/apparatus
 * 3. ENTER_STORAGE_ROOM - Transition to chemical storage room
 * 4. LOCATE_CHEMICALS - Find required chemicals in categorized almirahs
 * 5. COLLECT_CHEMICALS - Physically pick up chemical bottles
 * 6. VERIFY_CHEMICALS - Confirm correct chemicals and quantities
 * 7. ENTER_EQUIPMENT_ROOM - Transition to equipment storage
 * 8. LOCATE_APPARATUS - Find required apparatus in categorized sections
 * 9. COLLECT_APPARATUS - Physically pick up equipment
 * 10. VERIFY_APPARATUS - Confirm correct equipment
 * 11. RETURN_TO_LAB - Transition back to laboratory workstation
 * 12. ARRANGE_WORKSTATION - Place items on bench with snap-to-grid
 * 13. VALIDATE_SETUP - System validates arrangement matches experiment needs
 * 14. START_EXPERIMENT - Begin actual experiment simulation
 */

export const PREPARATION_STEPS = [
  { id: 'SELECT_EXPERIMENT', label: 'Select Experiment', icon: '📋', description: 'Choose an experiment from the curriculum' },
  { id: 'VIEW_REQUIREMENTS', label: 'View Requirements', icon: '📝', description: 'Review required chemicals and apparatus' },
  { id: 'ENTER_STORAGE_ROOM', label: 'Enter Storage Room', icon: '🚪', description: 'Go to chemical storage room' },
  { id: 'LOCATE_CHEMICALS', label: 'Locate Chemicals', icon: '🔍', description: 'Find chemicals in categorized almirahs' },
  { id: 'COLLECT_CHEMICALS', label: 'Collect Chemicals', icon: '📦', description: 'Pick up required chemical bottles' },
  { id: 'VERIFY_CHEMICALS', label: 'Verify Chemicals', icon: '✅', description: 'Confirm correct chemicals and quantities' },
  { id: 'ENTER_EQUIPMENT_ROOM', label: 'Enter Equipment Room', icon: '🚪', description: 'Go to apparatus storage room' },
  { id: 'LOCATE_APPARATUS', label: 'Locate Apparatus', icon: '🔍', description: 'Find equipment in categorized sections' },
  { id: 'COLLECT_APPARATUS', label: 'Collect Apparatus', icon: '📦', description: 'Pick up required equipment' },
  { id: 'VERIFY_APPARATUS', label: 'Verify Apparatus', icon: '✅', description: 'Confirm correct equipment' },
  { id: 'RETURN_TO_LAB', label: 'Return to Lab', icon: '🚪', description: 'Go back to laboratory workstation' },
  { id: 'ARRANGE_WORKSTATION', label: 'Arrange Workstation', icon: '🏗️', description: 'Place items on bench with snap-to-grid' },
  { id: 'VALIDATE_SETUP', label: 'Validate Setup', icon: '✅', description: 'System validates arrangement' },
  { id: 'START_EXPERIMENT', label: 'Start Experiment', icon: '▶️', description: 'Begin experiment simulation' },
];

export const STEP_ORDER = PREPARATION_STEPS.map(s => s.id);

const STORAGE_ROOM_STEPS = ['ENTER_STORAGE_ROOM', 'LOCATE_CHEMICALS', 'COLLECT_CHEMICALS', 'VERIFY_CHEMICALS'];
const EQUIPMENT_ROOM_STEPS = ['ENTER_EQUIPMENT_ROOM', 'LOCATE_APPARATUS', 'COLLECT_APPARATUS', 'VERIFY_APPARATUS'];
const LAB_STEPS = ['RETURN_TO_LAB', 'ARRANGE_WORKSTATION', 'VALIDATE_SETUP', 'START_EXPERIMENT'];

export function useExperimentPreparation({
  experiments,
  chemicals,
  selectedExperimentId,
  onStepChange,
  onComplete,
  onCancel,
}) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [collectedItems, setCollectedItems] = useState([]); // { id, type: 'chemical'|'apparatus', quantity }
  const [verifiedChemicals, setVerifiedChemicals] = useState(false);
  const [verifiedApparatus, setVerifiedApparatus] = useState(false);
  const [workstationItems, setWorkstationItems] = useState([]); // Items placed on workstation with positions
  const [validationResult, setValidationResult] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [currentRoom, setCurrentRoom] = useState('menu'); // 'menu', 'storage', 'equipment', 'lab'
  const [highlightedCategory, setHighlightedCategory] = useState(null);
  const [errors, setErrors] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [stepHistory, setStepHistory] = useState([]);

  // Get current experiment
  const experiment = useMemo(() =>
    experiments?.find(e => e.id === selectedExperimentId),
    [experiments, selectedExperimentId]
  );

  // Analyze experiment requirements using existing simulation engine
  const requirements = useMemo(() => {
    if (!experiment) return { chemicals: [], apparatus: [] };

    try {
      const config = buildExperimentConfig(experiment);
      const category = classifyReactionCategory(experiment);

      // Get required chemicals from reactants
      const requiredChemicals = (config.reactants || []).map((reactant, index) => ({
        id: reactant.id || reactant.chemicalId || `reactant-${index}`,
        name: reactant.name,
        formula: reactant.formula,
        quantity: reactant.amount || reactant.quantity || 'As needed',
        concentration: reactant.concentration,
        role: 'reactant',
        almirahCategory: getAlmirahForChemical(reactant),
      }));

      // Get apparatus from experiment category
      const apparatusList = EXPERIMENT_APPARATUS_MAP[category] || EXPERIMENT_APPARATUS_MAP['qualitative-analysis'] || [];
      const requiredApparatus = apparatusList.map((appId, index) => ({
        id: appId,
        name: appId,
        quantity: 1,
        category: getApparatusCategory(appId),
        role: getApparatusRole(appId, category),
      }));

      return { chemicals: requiredChemicals, apparatus: requiredApparatus, category, config };
    } catch (e) {
      console.warn('Failed to build experiment config:', e);
      return { chemicals: [], apparatus: [] };
    }
  }, [experiment]);

  // Helper to determine apparatus role
  function getApparatusRole(appId, category) {
    if (appId.includes('burette') || appId.includes('pipette')) return 'measurement';
    if (appId.includes('burner') || appId.includes('lamp') || appId.includes('tripod') || appId.includes('gauze')) return 'heating';
    if (appId.includes('clamp') || appId.includes('stand') || appId.includes('holder')) return 'support';
    if (appId.includes('test-tube') || appId.includes('beaker') || appId.includes('flask')) return 'container';
    if (appId.includes('thermometer') || appId.includes('balance') || appId.includes('meter')) return 'measurement';
    if (appId.includes('goggle') || appId.includes('glove') || appId.includes('coat')) return 'safety';
    return 'general';
  }

  // Helper to get apparatus category
  function getApparatusCategory(appId) {
    const cats = {
      'glassware': ['beaker', 'test-tube', 'flask', 'cylinder', 'bottle', 'pipette', 'burette', 'funnel', 'rod', 'watch-glass', 'dish', 'crucible', 'mortar', 'petri', 'dropper', 'wash-bottle'],
      'heating': ['burner', 'lamp', 'tripod', 'gauze', 'mat', 'holder', 'tongs', 'clamp', 'stand', 'boss', 'lighter'],
      'tools': ['tweezers', 'forceps', 'spatula', 'scoopula', 'thermometer', 'balance', 'timer', 'stopwatch', 'meter'],
      'safety': ['hood', 'eyewash', 'shower', 'extinguisher', 'blanket', 'goggle', 'coat', 'glove', 'shield', 'spill-kit', 'waste'],
      'furniture': ['bench', 'cabinet', 'rack', 'drawer', 'sink', 'tap', 'stool', 'chair', 'door', 'window', 'light'],
    };
    for (const [cat, keywords] of Object.entries(cats)) {
      if (keywords.some(k => appId.includes(k))) return cat;
    }
    return 'glassware';
  }

  // Current step info
  const currentStep = useMemo(() => PREPARATION_STEPS[currentStepIndex], [currentStepIndex]);
  const progress = useMemo(() => ((currentStepIndex + 1) / PREPARATION_STEPS.length) * 100, [currentStepIndex]);
  const canProceed = useMemo(() => checkCanProceed(), [currentStepIndex, collectedItems, requirements, verifiedChemicals, verifiedApparatus, validationResult]);

  // Check if user can proceed to next step
  function checkCanProceed() {
    const step = currentStep.id;
    const req = requirements;

    switch (step) {
      case 'SELECT_EXPERIMENT':
        return !!experiment;
      case 'VIEW_REQUIREMENTS':
        return true;
      case 'ENTER_STORAGE_ROOM':
        return true;
      case 'LOCATE_CHEMICALS':
        return true;
      case 'COLLECT_CHEMICALS':
        return collectedItems.filter(i => i.type === 'chemical').length >= req.chemicals.length;
      case 'VERIFY_CHEMICALS':
        return verifiedChemicals;
      case 'ENTER_EQUIPMENT_ROOM':
        return true;
      case 'LOCATE_APPARATUS':
        return true;
      case 'COLLECT_APPARATUS':
        return collectedItems.filter(i => i.type === 'apparatus').length >= req.apparatus.length;
      case 'VERIFY_APPARATUS':
        return verifiedApparatus;
      case 'RETURN_TO_LAB':
        return true;
      case 'ARRANGE_WORKSTATION':
        return workstationItems.length >= (req.chemicals.length + req.apparatus.length);
      case 'VALIDATE_SETUP':
        return validationResult?.valid === true;
      case 'START_EXPERIMENT':
        return validationResult?.valid === true;
      default:
        return false;
    }
  }

  // Navigation
  const goToStep = useCallback((stepIndex) => {
    if (stepIndex < 0 || stepIndex >= PREPARATION_STEPS.length) return;

    setStepHistory(prev => [...prev, { step: currentStepIndex, timestamp: Date.now() }]);
    setCurrentStepIndex(stepIndex);

    // Update room based on step
    if (STORAGE_ROOM_STEPS.includes(STEP_ORDER[stepIndex])) {
      setCurrentRoom('storage');
    } else if (EQUIPMENT_ROOM_STEPS.includes(STEP_ORDER[stepIndex])) {
      setCurrentRoom('equipment');
    } else if (LAB_STEPS.includes(STEP_ORDER[stepIndex])) {
      setCurrentRoom('lab');
    } else {
      setCurrentRoom('menu');
    }

    onStepChange?.(STEP_ORDER[stepIndex], stepIndex);
  }, [currentStepIndex, onStepChange]);

  const nextStep = useCallback(() => {
    if (canProceed && currentStepIndex < PREPARATION_STEPS.length - 1) {
      goToStep(currentStepIndex + 1);
    }
  }, [canProceed, currentStepIndex, goToStep]);

  const previousStep = useCallback(() => {
    if (currentStepIndex > 0) {
      goToStep(currentStepIndex - 1);
    }
  }, [currentStepIndex, goToStep]);

  // Chemical collection
  const collectChemical = useCallback((chemicalId) => {
    const req = requirements.chemicals.find(c => c.id === chemicalId);
    if (!req) return;

    const alreadyCollected = collectedItems.some(i => i.type === 'chemical' && i.id === chemicalId);
    if (alreadyCollected) return;

    setCollectedItems(prev => [...prev, {
      id: chemicalId,
      type: 'chemical',
      quantity: req.quantity,
      concentration: req.concentration,
      timestamp: Date.now(),
    }]);

    // Auto-advance highlight to next needed chemical's category
    const remaining = requirements.chemicals.filter(c =>
      !collectedItems.some(i => i.type === 'chemical' && i.id === c.id) && c.id !== chemicalId
    );
    if (remaining.length > 0) {
      setHighlightedCategory(getAlmirahForChemical(remaining[0]));
    } else {
      setHighlightedCategory(null);
    }

    addNotification(`Collected ${req.name}`, 'success');
  }, [collectedItems, requirements]);

  const collectApparatus = useCallback((apparatusId) => {
    const req = requirements.apparatus.find(a => a.id === apparatusId);
    if (!req) return;

    const alreadyCollected = collectedItems.some(i => i.type === 'apparatus' && i.id === apparatusId);
    if (alreadyCollected) return;

    setCollectedItems(prev => [...prev, {
      id: apparatusId,
      type: 'apparatus',
      quantity: req.quantity,
      timestamp: Date.now(),
    }]);

    addNotification(`Collected ${req.name || apparatusId}`, 'success');
  }, [collectedItems, requirements]);

  const removeItem = useCallback((item) => {
    setCollectedItems(prev => prev.filter(i => !(i.id === item.id && i.type === item.type)));
    if (item.type === 'chemical') setVerifiedChemicals(false);
    if (item.type === 'apparatus') setVerifiedApparatus(false);
    setValidationResult(null);
    addNotification(`Returned ${item.id}`, 'info');
  }, []);

  const verifyChemicals = useCallback(() => {
    const missing = requirements.chemicals.filter(c =>
      !collectedItems.some(i => i.type === 'chemical' && i.id === c.id)
    );
    if (missing.length > 0) {
      addNotification(`Missing ${missing.length} chemicals`, 'error');
      return false;
    }
    setVerifiedChemicals(true);
    addNotification('All chemicals verified ✓', 'success');
    return true;
  }, [requirements, collectedItems]);

  const verifyApparatus = useCallback(() => {
    const missing = requirements.apparatus.filter(a =>
      !collectedItems.some(i => i.type === 'apparatus' && i.id === a.id)
    );
    if (missing.length > 0) {
      addNotification(`Missing ${missing.length} apparatus items`, 'error');
      return false;
    }
    setVerifiedApparatus(true);
    addNotification('All apparatus verified ✓', 'success');
    return true;
  }, [requirements, collectedItems]);

  // Workstation arrangement
  const placeOnWorkstation = useCallback((item, position, rotation = 0) => {
    setWorkstationItems(prev => {
      const exists = prev.find(w => w.id === item.id && w.type === item.type);
      if (exists) {
        return prev.map(w => w.id === item.id && w.type === item.type ? { ...w, position, rotation } : w);
      }
      return [...prev, { ...item, position, rotation, placedAt: Date.now() }];
    });
  }, []);

  const removeFromWorkstation = useCallback((itemId, type) => {
    setWorkstationItems(prev => prev.filter(w => !(w.id === itemId && w.type === type)));
  }, []);

  const validateSetup = useCallback(() => {
    const req = requirements;
    const errors = [];
    const warnings = [];

    // Check all chemicals placed
    req.chemicals.forEach(chem => {
      const placed = workstationItems.find(w => w.type === 'chemical' && w.id === chem.id);
      if (!placed) {
        errors.push(`Missing chemical: ${chem.name}`);
      }
    });

    // Check all apparatus placed
    req.apparatus.forEach(app => {
      const placed = workstationItems.find(w => w.type === 'apparatus' && w.id === app.id);
      if (!placed) {
        errors.push(`Missing apparatus: ${app.name || app.id}`);
      }
    });

    // Check heating setup if needed
    const needsHeating = req.apparatus.some(a =>
      a.id.includes('burner') || a.id.includes('lamp') || a.id.includes('tripod') || a.id.includes('gauze')
    );
    if (needsHeating) {
      const hasBurner = workstationItems.some(w => w.type === 'apparatus' && w.id.includes('burner'));
      const hasTripod = workstationItems.some(w => w.type === 'apparatus' && w.id.includes('tripod'));
      const hasGauze = workstationItems.some(w => w.type === 'apparatus' && w.id.includes('gauze'));
      if (!hasBurner) warnings.push('No heat source detected');
      if (!hasTripod) warnings.push('Tripod stand recommended for heating');
      if (!hasGauze) warnings.push('Wire gauze recommended for even heating');
    }

    // Check titration setup if needed
    const isTitration = req.category?.includes('titration');
    if (isTitration) {
      const hasBurette = workstationItems.some(w => w.type === 'apparatus' && w.id.includes('burette'));
      const hasStand = workstationItems.some(w => w.type === 'apparatus' && w.id.includes('stand'));
      const hasClamp = workstationItems.some(w => w.type === 'apparatus' && w.id.includes('clamp'));
      if (!hasBurette) errors.push('Burette required for titration');
      if (!hasStand) warnings.push('Retort stand recommended for burette');
      if (!hasClamp) warnings.push('Burette clamp recommended');
    }

    const valid = errors.length === 0;
    setValidationResult({ valid, errors, warnings, timestamp: Date.now() });

    if (valid) {
      addNotification('Setup validated successfully! ✓', 'success');
    } else {
      addNotification(`${errors.length} error(s) in setup`, 'error');
    }

    return { valid, errors, warnings };
  }, [requirements, workstationItems]);

  const startExperiment = useCallback(() => {
    const validation = validateSetup();
    if (!validation.valid) return false;

    // Prepare experiment data for the simulation engine
    const experimentData = {
      experimentId: experiment.id,
      experiment,
      chemicals: collectedItems.filter(i => i.type === 'chemical').map(i => ({
        id: i.id,
        quantity: i.quantity,
        concentration: i.concentration,
      })),
      apparatus: collectedItems.filter(i => i.type === 'apparatus').map(i => i.id),
      workstationLayout: workstationItems,
      preparationTime: Date.now(),
    };

    onComplete?.(experimentData);
    addNotification('Experiment started! 🚀', 'success');
    return true;
  }, [experiment, collectedItems, workstationItems, validateSetup, onComplete]);

  const cancelPreparation = useCallback(() => {
    setCollectedItems([]);
    setVerifiedChemicals(false);
    setVerifiedApparatus(false);
    setWorkstationItems([]);
    setValidationResult(null);
    setCurrentStepIndex(0);
    setCurrentRoom('menu');
    setHighlightedCategory(null);
    onCancel?.();
  }, [onCancel]);

  // Notification system
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { id, message, type, timestamp: Date.now() }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Reset when experiment changes
  useEffect(() => {
    if (experiment) {
      setCurrentStepIndex(0);
      setCollectedItems([]);
      setVerifiedChemicals(false);
      setVerifiedApparatus(false);
      setWorkstationItems([]);
      setValidationResult(null);
      setCurrentRoom('menu');
      setHighlightedCategory(null);
      setStepHistory([]);
    }
  }, [selectedExperimentId]);

  return {
    // State
    currentStep,
    currentStepIndex,
    progress,
    requirements,
    experiment,
    collectedItems,
    workstationItems,
    validationResult,
    verifiedChemicals,
    verifiedApparatus,
    currentRoom,
    highlightedCategory,
    setHighlightedCategory,
    canProceed,
    notifications,

    // Navigation
    nextStep,
    previousStep,
    goToStep,

    // Actions
    collectChemical,
    collectApparatus,
    removeItem,
    verifyChemicals,
    verifyApparatus,
    placeOnWorkstation,
    removeFromWorkstation,
    validateSetup,
    startExperiment,
    cancelPreparation,
    dismissNotification,

    // Constants
    PREPARATION_STEPS,
    STEP_ORDER,
    STORAGE_ROOM_STEPS,
    EQUIPMENT_ROOM_STEPS,
    LAB_STEPS,
  };
}