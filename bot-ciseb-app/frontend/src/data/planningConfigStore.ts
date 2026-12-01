import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { getFirestoreDatabase } from '../firebase/client.ts';

export interface PlanningAreaOption {
  id: string;
  label: string;
  components: string[];
}

export interface PlanningWizardConfig {
  knowledgeAreas: PlanningAreaOption[];
  formativeTrails: string[];
}

const CONFIG_COLLECTION = 'config';
const PLANNING_WIZARD_DOC_ID = 'planningWizard';

export async function loadPlanningWizardConfig(): Promise<PlanningWizardConfig | null> {
  const db = await getFirestoreDatabase();
  if (!db) return null;
  const snapshot = await getDoc(doc(db, CONFIG_COLLECTION, PLANNING_WIZARD_DOC_ID));
  if (!snapshot.exists()) return null;

  const data = snapshot.data();
  const knowledgeAreas = Array.isArray(data?.knowledgeAreas)
    ? data.knowledgeAreas.filter(
        (item): item is PlanningAreaOption =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.label === 'string' &&
          Array.isArray(item.components) &&
          item.components.every((c: unknown) => typeof c === 'string'),
      )
    : [];

  const formativeTrails = Array.isArray(data?.formativeTrails)
    ? data.formativeTrails.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  if (knowledgeAreas.length === 0 && formativeTrails.length === 0) {
    return null;
  }

  return {
    knowledgeAreas,
    formativeTrails,
  };
}

export async function savePlanningWizardConfig(
  config: PlanningWizardConfig,
  updatedBy: string,
): Promise<void> {
  const db = await getFirestoreDatabase();
  if (!db) {
    throw new Error('Firestore não configurado.');
  }
  await setDoc(doc(db, CONFIG_COLLECTION, PLANNING_WIZARD_DOC_ID), {
    knowledgeAreas: config.knowledgeAreas,
    formativeTrails: config.formativeTrails,
    updatedBy,
    updatedAt: serverTimestamp(),
  });
}
