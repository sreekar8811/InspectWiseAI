import { Defect, DefectType, RiskLevel, RepairSuggestion, ProfessionalContact, ProfessionalType, LocationType } from '@/types/inspection';
import { v4 as uuidv4 } from 'uuid';

const defectKeywords: Record<DefectType, string[]> = {
  crack: ['crack', 'cracked', 'fracture', 'split', 'fissure', 'broken', 'break'],
  damp: ['damp', 'wet', 'moisture', 'humid', 'condensation', 'water stain', 'soggy'],
  exposed_wiring: ['wire', 'wiring', 'electrical', 'exposed', 'cable', 'socket', 'spark', 'outlet'],
  poor_finishing: ['uneven', 'rough', 'poor finish', 'sloppy', 'incomplete', 'patchy', 'peeling'],
  structural_damage: ['structural', 'foundation', 'load bearing', 'beam', 'column', 'sag', 'tilting', 'settling'],
  water_damage: ['leak', 'leaking', 'water damage', 'flood', 'stain', 'seepage', 'drip', 'dripping'],
  mold: ['mold', 'mould', 'fungus', 'black spot', 'green growth', 'mildew', 'musty'],
  ok: ['good', 'fine', 'ok', 'okay', 'no issue', 'satisfactory', 'clean', 'perfect'],
};

const severityMap: Record<DefectType, RiskLevel> = {
  ok: 'low',
  poor_finishing: 'low',
  damp: 'medium',
  water_damage: 'medium',
  mold: 'high',
  crack: 'high',
  structural_damage: 'critical',
  exposed_wiring: 'critical',
};

const defectDescriptions: Record<DefectType, string[]> = {
  crack: [
    'Visible crack detected in the surface',
    'Hairline fracture identified',
    'Significant cracking pattern observed',
  ],
  damp: [
    'Moisture presence detected',
    'Damp patches visible on surface',
    'Signs of water condensation',
  ],
  exposed_wiring: [
    'Exposed electrical wiring detected - safety hazard',
    'Uncovered electrical cables identified',
    'Improper electrical installation observed',
  ],
  poor_finishing: [
    'Substandard finishing work detected',
    'Uneven surface treatment observed',
    'Incomplete finishing identified',
  ],
  structural_damage: [
    'Potential structural compromise detected',
    'Signs of foundation issues observed',
    'Load-bearing element damage identified',
  ],
  water_damage: [
    'Water damage marks visible',
    'Historical water ingress detected',
    'Water staining patterns identified',
  ],
  mold: [
    'Mold growth detected - health concern',
    'Fungal presence identified',
    'Mildew formation observed',
  ],
  ok: [
    'No issues detected',
    'Area appears in good condition',
    'Satisfactory condition observed',
  ],
};

const repairSuggestionsMap: Record<DefectType, RepairSuggestion[]> = {
  crack: [
    { id: uuidv4(), step: 'Clean the crack area thoroughly', isDIY: true, priority: 1 },
    { id: uuidv4(), step: 'Apply crack filler or cement putty', isDIY: true, priority: 2 },
    { id: uuidv4(), step: 'Allow to cure for 24-48 hours', isDIY: true, priority: 3 },
    { id: uuidv4(), step: 'Sand smooth and repaint the area', isDIY: true, priority: 4 },
  ],
  damp: [
    { id: uuidv4(), step: 'Identify and fix the source of moisture', isDIY: false, priority: 1 },
    { id: uuidv4(), step: 'Allow the wall to dry completely', isDIY: true, priority: 2 },
    { id: uuidv4(), step: 'Apply waterproof cement coating', isDIY: true, priority: 3 },
    { id: uuidv4(), step: 'Repaint with anti-fungal paint', isDIY: true, priority: 4 },
  ],
  exposed_wiring: [
    { id: uuidv4(), step: '⚠️ Do NOT touch the exposed wires', isDIY: false, priority: 1 },
    { id: uuidv4(), step: 'Turn off main power immediately if possible', isDIY: true, priority: 2 },
    { id: uuidv4(), step: 'Keep children and pets away from the area', isDIY: true, priority: 3 },
    { id: uuidv4(), step: 'Contact a licensed electrician immediately', isDIY: false, priority: 4 },
  ],
  poor_finishing: [
    { id: uuidv4(), step: 'Sand the uneven surface lightly', isDIY: true, priority: 1 },
    { id: uuidv4(), step: 'Apply primer coat evenly', isDIY: true, priority: 2 },
    { id: uuidv4(), step: 'Add finishing coat with proper technique', isDIY: true, priority: 3 },
  ],
  structural_damage: [
    { id: uuidv4(), step: '⚠️ Evacuate if damage appears severe', isDIY: false, priority: 1 },
    { id: uuidv4(), step: 'Do not load or stress the affected area', isDIY: true, priority: 2 },
    { id: uuidv4(), step: 'Document the damage with photos', isDIY: true, priority: 3 },
    { id: uuidv4(), step: 'Contact a structural engineer immediately', isDIY: false, priority: 4 },
  ],
  water_damage: [
    { id: uuidv4(), step: 'Stop the water source if active leak', isDIY: true, priority: 1 },
    { id: uuidv4(), step: 'Remove standing water and dry the area', isDIY: true, priority: 2 },
    { id: uuidv4(), step: 'Use dehumidifier or fans to speed drying', isDIY: true, priority: 3 },
    { id: uuidv4(), step: 'Check for hidden damage behind walls', isDIY: false, priority: 4 },
  ],
  mold: [
    { id: uuidv4(), step: 'Wear protective mask and gloves', isDIY: true, priority: 1 },
    { id: uuidv4(), step: 'Ventilate the area well', isDIY: true, priority: 2 },
    { id: uuidv4(), step: 'Clean with mold-killing solution', isDIY: true, priority: 3 },
    { id: uuidv4(), step: 'Fix underlying moisture problem', isDIY: false, priority: 4 },
    { id: uuidv4(), step: 'Consider professional mold remediation for large areas', isDIY: false, priority: 5 },
  ],
  ok: [
    { id: uuidv4(), step: 'No repairs needed - area is in good condition', isDIY: true, priority: 1 },
    { id: uuidv4(), step: 'Continue regular maintenance', isDIY: true, priority: 2 },
  ],
};

const professionalContactsMap: Record<DefectType, ProfessionalContact[]> = {
  crack: [
    { type: 'mason', title: 'Mason', reason: 'Professional crack repair and assessment', urgent: false },
  ],
  damp: [
    { type: 'plumber', title: 'Plumber', reason: 'Identify and fix water source', urgent: false },
  ],
  exposed_wiring: [
    { type: 'electrician', title: 'Licensed Electrician', reason: 'Electrical hazard - requires immediate professional attention', urgent: true },
  ],
  poor_finishing: [
    { type: 'general_contractor', title: 'General Contractor', reason: 'Quality finishing work', urgent: false },
  ],
  structural_damage: [
    { type: 'structural_engineer', title: 'Structural Engineer', reason: 'Critical structural assessment required', urgent: true },
    { type: 'general_contractor', title: 'General Contractor', reason: 'Structural repairs after assessment', urgent: false },
  ],
  water_damage: [
    { type: 'plumber', title: 'Plumber', reason: 'Locate and repair water source', urgent: true },
  ],
  mold: [
    { type: 'general_contractor', title: 'Mold Remediation Specialist', reason: 'Professional mold removal for health safety', urgent: false },
  ],
  ok: [],
};

export function analyzeNotes(notes: string, sourceId: string): Defect[] {
  const lowerNotes = notes.toLowerCase();
  const detectedDefects: Defect[] = [];
  
  for (const [defectType, keywords] of Object.entries(defectKeywords)) {
    for (const keyword of keywords) {
      if (lowerNotes.includes(keyword)) {
        const type = defectType as DefectType;
        if (type === 'ok' && detectedDefects.length > 0) continue;
        
        const existingDefect = detectedDefects.find(d => d.type === type);
        if (!existingDefect) {
          detectedDefects.push({
            id: uuidv4(),
            type,
            confidence: Math.random() * 0.3 + 0.7,
            severity: severityMap[type],
            description: defectDescriptions[type][Math.floor(Math.random() * defectDescriptions[type].length)],
            source: 'text',
            sourceId,
          });
        }
        break;
      }
    }
  }
  
  if (detectedDefects.length === 0 && notes.trim().length > 0) {
    detectedDefects.push({
      id: uuidv4(),
      type: 'ok',
      confidence: 0.95,
      severity: 'low',
      description: 'No issues detected in the inspection notes',
      source: 'text',
      sourceId,
    });
  }
  
  return detectedDefects;
}

export function analyzeImage(imageId: string): Defect[] {
  const possibleDefects: DefectType[] = ['crack', 'damp', 'poor_finishing', 'mold', 'water_damage', 'ok'];
  const weights = [0.25, 0.2, 0.15, 0.1, 0.15, 0.15];
  
  const random = Math.random();
  let cumulative = 0;
  let selectedType: DefectType = 'ok';
  
  for (let i = 0; i < possibleDefects.length; i++) {
    cumulative += weights[i];
    if (random < cumulative) {
      selectedType = possibleDefects[i];
      break;
    }
  }
  
  const defects: Defect[] = [{
    id: uuidv4(),
    type: selectedType,
    confidence: Math.random() * 0.25 + 0.75,
    severity: severityMap[selectedType],
    description: defectDescriptions[selectedType][Math.floor(Math.random() * defectDescriptions[selectedType].length)],
    source: 'image',
    sourceId: imageId,
  }];

  // Sometimes detect a second issue
  if (selectedType !== 'ok' && Math.random() > 0.7) {
    const secondType = possibleDefects.filter(t => t !== selectedType && t !== 'ok')[Math.floor(Math.random() * 3)];
    if (secondType) {
      defects.push({
        id: uuidv4(),
        type: secondType,
        confidence: Math.random() * 0.2 + 0.6,
        severity: severityMap[secondType],
        description: defectDescriptions[secondType][Math.floor(Math.random() * defectDescriptions[secondType].length)],
        source: 'image',
        sourceId: imageId,
      });
    }
  }
  
  return defects;
}

export function calculateRiskScore(defects: Defect[]): { score: number; level: RiskLevel } {
  if (defects.length === 0) return { score: 0, level: 'low' };
  
  const severityScores: Record<RiskLevel, number> = {
    low: 10,
    medium: 35,
    high: 65,
    critical: 100,
  };
  
  let totalScore = 0;
  let maxSeverity: RiskLevel = 'low';
  
  for (const defect of defects) {
    if (defect.type === 'ok') continue;
    
    const score = severityScores[defect.severity] * defect.confidence;
    totalScore += score;
    
    if (severityScores[defect.severity] > severityScores[maxSeverity]) {
      maxSeverity = defect.severity;
    }
  }
  
  const relevantDefects = defects.filter(d => d.type !== 'ok');
  const averageScore = relevantDefects.length > 0 ? totalScore / relevantDefects.length : 0;
  
  let level: RiskLevel;
  if (averageScore >= 80 || maxSeverity === 'critical') {
    level = 'critical';
  } else if (averageScore >= 55 || maxSeverity === 'high') {
    level = 'high';
  } else if (averageScore >= 25 || maxSeverity === 'medium') {
    level = 'medium';
  } else {
    level = 'low';
  }
  
  return { score: Math.round(averageScore), level };
}

export function getRepairSuggestions(defects: Defect[]): RepairSuggestion[] {
  const suggestions: RepairSuggestion[] = [];
  const seenSteps = new Set<string>();
  
  for (const defect of defects) {
    const defectSuggestions = repairSuggestionsMap[defect.type] || [];
    for (const suggestion of defectSuggestions) {
      if (!seenSteps.has(suggestion.step)) {
        seenSteps.add(suggestion.step);
        suggestions.push({ ...suggestion, id: uuidv4() });
      }
    }
  }
  
  return suggestions.sort((a, b) => a.priority - b.priority);
}

export function getProfessionalContacts(defects: Defect[]): ProfessionalContact[] {
  const contacts: ProfessionalContact[] = [];
  const seenTypes = new Set<ProfessionalType>();
  
  // Sort defects by severity to prioritize urgent contacts
  const sortedDefects = [...defects].sort((a, b) => {
    const order: Record<RiskLevel, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return order[a.severity] - order[b.severity];
  });
  
  for (const defect of sortedDefects) {
    const defectContacts = professionalContactsMap[defect.type] || [];
    for (const contact of defectContacts) {
      if (!seenTypes.has(contact.type)) {
        seenTypes.add(contact.type);
        contacts.push(contact);
      }
    }
  }
  
  // Sort to show urgent contacts first
  return contacts.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0));
}

export function generateAIExplanation(
  defects: Defect[], 
  riskLevel: RiskLevel, 
  location: LocationType,
  hasImage: boolean,
  hasNotes: boolean
): string {
  const relevantDefects = defects.filter(d => d.type !== 'ok');
  
  if (relevantDefects.length === 0) {
    return `Based on ${hasImage ? 'the photo' : ''}${hasImage && hasNotes ? ' and ' : ''}${hasNotes ? 'your description' : ''} of the ${location.replace('_', ' ')}, no significant issues were detected. The area appears to be in satisfactory condition. Continue with regular maintenance to keep it this way.`;
  }
  
  const defectNames = relevantDefects.map(d => d.type.replace('_', ' ')).join(', ');
  const highestSeverity = relevantDefects.reduce((max, d) => {
    const order: Record<RiskLevel, number> = { critical: 3, high: 2, medium: 1, low: 0 };
    return order[d.severity] > order[max.severity] ? d : max;
  }, relevantDefects[0]);
  
  let explanation = `The AI analyzed ${hasImage ? 'the photo' : ''}${hasImage && hasNotes ? ' and ' : ''}${hasNotes ? 'your description' : ''} of the ${location.replace('_', ' ')} and detected: ${defectNames}.\n\n`;
  
  explanation += `**Why this risk level?**\n`;
  explanation += `The ${riskLevel} risk assessment is based on:\n`;
  
  for (const defect of relevantDefects) {
    explanation += `• ${defect.type.replace('_', ' ')}: ${Math.round(defect.confidence * 100)}% confidence, ${defect.severity} severity\n`;
  }
  
  if (riskLevel === 'critical' || riskLevel === 'high') {
    explanation += `\n⚠️ **Important:** This issue requires immediate attention. ${highestSeverity.type === 'exposed_wiring' ? 'Electrical hazards can cause fires or electrocution.' : highestSeverity.type === 'structural_damage' ? 'Structural issues can worsen rapidly and pose safety risks.' : 'Delaying repairs may lead to more extensive damage and higher costs.'}`;
  }
  
  return explanation;
}

export function generateSummary(propertyName: string, rooms: { name: string; riskLevel: RiskLevel; defects: Defect[] }[]): string {
  const criticalRooms = rooms.filter(r => r.riskLevel === 'critical');
  const highRiskRooms = rooms.filter(r => r.riskLevel === 'high');
  const allDefects = rooms.flatMap(r => r.defects).filter(d => d.type !== 'ok');
  
  const dampRooms = rooms.filter(r => r.defects.some(d => d.type === 'damp' || d.type === 'water_damage'));
  const wiringIssues = rooms.filter(r => r.defects.some(d => d.type === 'exposed_wiring'));
  
  let summary = `Inspection Summary for ${propertyName}:\n\n`;
  
  if (criticalRooms.length > 0 || wiringIssues.length > 0) {
    summary += `⚠️ CRITICAL ALERT: `;
    if (wiringIssues.length > 0) {
      summary += `Exposed wiring detected in ${wiringIssues.map(r => r.name).join(', ')}. Immediate electrical inspection required. `;
    }
    if (criticalRooms.length > wiringIssues.length) {
      summary += `Critical structural concerns identified in ${criticalRooms.length} room(s). `;
    }
    summary += '\n\n';
  }
  
  if (highRiskRooms.length > 0) {
    summary += `🔴 HIGH RISK: ${highRiskRooms.length} room(s) require immediate attention. `;
    const crackRooms = highRiskRooms.filter(r => r.defects.some(d => d.type === 'crack'));
    if (crackRooms.length > 0) {
      summary += `Significant cracking observed in ${crackRooms.map(r => r.name).join(', ')}. `;
    }
    summary += '\n\n';
  }
  
  if (dampRooms.length > 0) {
    summary += `💧 MOISTURE CONCERN: Visible dampness or water damage detected in ${dampRooms.length} out of ${rooms.length} rooms. Consider waterproofing assessment.\n\n`;
  }
  
  if (allDefects.length === 0) {
    summary += `✅ GOOD CONDITION: No significant issues detected during inspection. Property appears to be in satisfactory condition.\n\n`;
  }
  
  summary += `Total defects identified: ${allDefects.length}\n`;
  summary += `Rooms inspected: ${rooms.length}\n`;
  
  if (criticalRooms.length > 0 || highRiskRooms.length > 0) {
    summary += `\n📋 RECOMMENDATION: Professional assessment recommended before proceeding with purchase or tenancy.`;
  } else if (allDefects.length > 0) {
    summary += `\n📋 RECOMMENDATION: Minor repairs may be needed. Overall property condition is acceptable.`;
  } else {
    summary += `\n📋 RECOMMENDATION: Property is in good condition for occupancy.`;
  }
  
  return summary;
}
