import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { getFirestoreDatabase } from '../firebase/client.ts';

export interface PlanningAreaOption {
  id: string;
  label: string;
  components: string[];
}

export interface PlanningFormatOption {
  id: string;
  title: string;
  desc: string;
}

export interface PlanningResourceGroup {
  groupLabel: string;
  options: Array<{ label: string; value: string }>;
}

export interface PlanningWizardConfig {
  knowledgeAreas: PlanningAreaOption[];
  formativeTrails: string[];
  modalities?: string[];
  formats?: PlanningFormatOption[];
  resourceGroups?: PlanningResourceGroup[];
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

  const modalities = Array.isArray(data?.modalities)
    ? data.modalities.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : undefined;

  const formats = Array.isArray(data?.formats)
    ? data.formats.filter(
        (item): item is PlanningFormatOption =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.desc === 'string',
      )
    : undefined;

  const resourceGroups = Array.isArray(data?.resourceGroups)
    ? data.resourceGroups.filter(
        (group): group is PlanningResourceGroup =>
          Boolean(group) &&
          typeof group === 'object' &&
          typeof group.groupLabel === 'string' &&
          Array.isArray(group.options) &&
          group.options.every(
            (opt: unknown) =>
              Boolean(opt) &&
              typeof opt === 'object' &&
              typeof (opt as { label?: unknown }).label === 'string' &&
              typeof (opt as { value?: unknown }).value === 'string',
          ),
      )
    : undefined;

  if (knowledgeAreas.length === 0 && formativeTrails.length === 0) {
    return null;
  }

  return {
    knowledgeAreas,
    formativeTrails,
    ...(modalities ? { modalities } : {}),
    ...(formats ? { formats } : {}),
    ...(resourceGroups ? { resourceGroups } : {}),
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
    ...(config.modalities ? { modalities: config.modalities } : {}),
    ...(config.formats ? { formats: config.formats } : {}),
    ...(config.resourceGroups ? { resourceGroups: config.resourceGroups } : {}),
    updatedBy,
    updatedAt: serverTimestamp(),
  });
}
