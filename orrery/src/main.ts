import { fetchNodes, ProjectionCompatibilityError } from "./api";
import {
  EVIDENCE_BUNDLE,
  EvidenceBundleCompatibilityError,
  createEvidenceBundleIndex,
  type EvidenceBundleRecord,
} from "./evidence-bundle";
import {
  OrreryAudioEngine,
  formatPitchClasses,
  isAudioSourceCompatible,
  isAudioVoicingMode,
  loadVoicingMode,
  saveVoicingMode,
  type AudioEngineState,
  type AudioSelection,
  type ProgressionStepView,
} from "./audio";
import { DEGREE_GOVERNORS, isChordSize, type ChordSize } from "./harmony";
import {
  isGoldenPathBridgeId,
  isParallelMinorRoute,
  planAndalusianCadenceReplay,
  planDerivedPathReplay,
  planFivefoldOrbitReplay,
  planGoldenPathCadenceReplay,
  planOrreryRouteReplay,
  planParallelMinorModulationReplay,
  toReplayVoices,
} from "./path-replay";
import {
  DERIVED_PATH_GRAPH,
  findDerivedPaths,
  type DerivedPathSearchResult,
} from "./path-find";
import {
  COURT_POLE_ORDER,
  COURT_POSITIONS,
  courtPositionById,
  formatCourtRatio,
  isAdjacentCourtPosition,
  type CourtPosition,
} from "./court";
import { composeSceneParameters, type SceneQuality } from "./scene-composer";
import {
  landformPoolLabel,
  landformPoolNote,
  landformProvenance,
} from "./landform-provenance";
import {
  OVERLAY_DISCLAIMER,
  PHOTONIC_OVERLAY_BUNDLE,
  VARIANT_A,
  VARIANT_B,
  type PhotonicOverlayRecord,
} from "./photonic-overlay";
import {
  FIELD_DERIVATION_BUNDLE,
  observationViews,
  type ObservationView,
} from "./field-derivation";
import {
  filterTaxonomyRecords,
  taxonomyRecordById,
  type TaxonomyFilter,
  type TaxonomyRecord,
} from "./taxonomy-read-model";
import { dTierDatasetView, type DTierViewRecord } from "./d-tier-taxonomy-dataset";
import { taxonomyReadModelView } from "./taxonomy-read-model";
import { explainTaxonomyRecord, renderTaxonomyExplanation, taxonomySourceLink } from "./taxonomy-explain";
import {
  ProvenanceCompatibilityError,
  ProvenanceExplainError,
  fetchNamedQuery,
  isProvenanceQueryId,
  provenancePathSteps,
  type LegalMoveContext,
  type NamedQueryResponse,
  type ProvenancePathRow,
  type ProvenanceQueryId,
  type RuleExplanation,
} from "./provenance-explain";
import { createOrreryScene, type OrreryScene } from "./scene";
import {
  applySessionLegalMove,
  buildAnchorShareUrl,
  clearSessionSelection,
  clearSessionRoute,
  createSession,
  dismissTutorial,
  isTutorialDismissed,
  loadSession,
  markSessionObjectivesCompleted,
  parseUrlAnchorSelection,
  resetOrrerySession,
  saveSession,
  selectSessionAnchor,
  selectSessionCourtPosition,
  selectSessionLegalMove,
  startSessionRoute,
  sourceFromResponse,
  type OrrerySession,
  type StorageLike,
} from "./session";
import {
  LEGAL_MOVE_CATALOG,
  catalogIdentity,
  createLegalMoveCatalogIndex,
  legalMovesForSource,
  type LegalMove,
  type LegalMoveCatalogIndex,
} from "./moves";
import { LOCAL_OBJECTIVE_IDS, newlyCompletedObjectiveIds, scoreObjectives } from "./objectives";
import { GOVERNOR_META, TIERS, TIER_META, formatRatio, type OrreryNode } from "./types";
import {
  TEMPORAL_BENCHMARK_KEYS,
  TEMPORAL_OBSERVATORY_BUNDLE,
  allTemporalMaskRecords,
  compileRouteTemporalSchedule,
  encodeTemporalMidi,
  liftNodeSchedule,
  parseTemporalObservatory,
  routeHopsFromAnchors,
  type TemporalBenchmarkKey,
  type TemporalMaskRecord,
  type TemporalObservatoryBundle,
  type TemporalSchedule,
} from "./temporal-observatory";
import {
  TemporalObservatoryAudioPlayer,
  createSharedAudioRuntime,
} from "./temporal-observatory-audio";
import "./style.css";

function requiredElement<Element extends HTMLElement>(selector: string): Element {
  const element = document.querySelector<Element>(selector);
  if (!element) {
    throw new Error(`The Harmonic Orrery document is missing ${selector}`);
  }
  return element;
}

const canvas = requiredElement<HTMLCanvasElement>("#orrery-canvas");
const sceneFrame = requiredElement<HTMLElement>("#scene-frame");
const labelRoot = requiredElement<HTMLElement>("#anchor-labels");
const apiStatus = requiredElement<HTMLElement>("#api-status");
const sceneMessage = requiredElement<HTMLElement>("#scene-message");
const sceneCount = requiredElement<HTMLElement>("#scene-count");
const sceneQualityMode = requiredElement<HTMLSelectElement>("#scene-quality");
const sceneQualityStatus = requiredElement<HTMLElement>("#scene-quality-status");
const scenePresentationStatus = requiredElement<HTMLElement>("#scene-presentation-status");
const indexCount = requiredElement<HTMLElement>("#index-count");
const anchorList = requiredElement<HTMLElement>("#anchor-list");
const inspectorHeading = requiredElement<HTMLElement>("#inspector-heading");
const selectedIdentity = requiredElement<HTMLElement>("#selected-identity");
const selectedGovernor = requiredElement<HTMLElement>("#selected-governor");
const selectedTier = requiredElement<HTMLElement>("#selected-tier");
const selectedWavelength = requiredElement<HTMLElement>("#selected-wavelength");
const selectedPhotonicCompression = requiredElement<HTMLElement>("#selected-photonic-compression");
const selectedWeight = requiredElement<HTMLElement>("#selected-weight");
const selectedProfile = requiredElement<HTMLElement>("#selected-profile");
const selectedLandforms = requiredElement<HTMLUListElement>("#selected-landforms");
const selectedLandformsLabel = requiredElement<HTMLParagraphElement>("#selected-landforms-label");
const selectedLandformsNote = requiredElement<HTMLParagraphElement>("#selected-landforms-note");
const selectedQs = requiredElement<HTMLOListElement>("#selected-qs");
const selectedWWording = requiredElement<HTMLElement>("#selected-w-wording");
const selectedCertificateStatus = requiredElement<HTMLElement>("#selected-certificate-status");
const selectedCertificateMargin = requiredElement<HTMLElement>("#selected-certificate-margin");
const selectedCertificateSlack = requiredElement<HTMLElement>("#selected-certificate-slack");
const selectedCertificateTightSet = requiredElement<HTMLElement>("#selected-certificate-tightset");
const selectedCHGuard = requiredElement<HTMLElement>("#selected-c-h-guard");
const selectedAudioPalette = requiredElement<HTMLElement>("#selected-audio-palette");
const selectedAudioNote = requiredElement<HTMLElement>("#selected-audio-note");
const selectedCourtFilter = requiredElement<HTMLElement>("#selected-court-filter");
const sessionSelected = requiredElement<HTMLElement>("#session-selected");
const sessionVisited = requiredElement<HTMLElement>("#session-visited");
const sessionCourt = requiredElement<HTMLElement>("#session-court");
const sessionApiHealth = requiredElement<HTMLElement>("#session-api-health");
const sessionMessage = requiredElement<HTMLElement>("#session-message");
const sessionAnnounce = requiredElement<HTMLElement>("#session-announce");
const clearLinkSelectionButton = requiredElement<HTMLButtonElement>("#clear-link-selection");
const reloadProjectionButton = requiredElement<HTMLButtonElement>("#reload-projection");
const copyAnchorLinkButton = requiredElement<HTMLButtonElement>("#copy-anchor-link");
const shareAnchorLinkButton = requiredElement<HTMLButtonElement>("#share-anchor-link");
const resetOrreryButton = requiredElement<HTMLButtonElement>("#reset-orrery");
const onboarding = requiredElement<HTMLElement>("#onboarding");
const onboardingDismissButton = requiredElement<HTMLButtonElement>("#onboarding-dismiss");
const onboardingStartLydianButton = requiredElement<HTMLButtonElement>("#onboarding-start-lydian");
const objectiveAnnounce = requiredElement<HTMLElement>("#objective-announce");
const moveStatus = requiredElement<HTMLElement>("#move-status");
const moveRoutePosition = requiredElement<HTMLElement>("#move-route-position");
const moveInspectedAnchor = requiredElement<HTMLElement>("#move-inspected-anchor");
const moveProvenance = requiredElement<HTMLElement>("#move-provenance");
const moveTargetPreview = requiredElement<HTMLElement>("#move-target-preview");
const moveTargetPitchClasses = requiredElement<HTMLElement>("#move-target-pitch-classes");
const moveTargetCh = requiredElement<HTMLElement>("#move-target-ch");
const legalMoveList = requiredElement<HTMLElement>("#legal-move-list");
const routeHistory = requiredElement<HTMLOListElement>("#route-history");
const objectiveList = requiredElement<HTMLElement>("#objective-list");
const startRouteButton = requiredElement<HTMLButtonElement>("#start-route");
const resumeRouteButton = requiredElement<HTMLButtonElement>("#resume-route");
const clearRouteButton = requiredElement<HTMLButtonElement>("#clear-route");
const applyLegalMoveButton = requiredElement<HTMLButtonElement>("#apply-legal-move");
const replayRouteButton = requiredElement<HTMLButtonElement>("#replay-route");
const replayQOrbitButton = requiredElement<HTMLButtonElement>("#replay-q-orbit");
const replayAndalusianButton = requiredElement<HTMLButtonElement>("#replay-andalusian");
const replayGoldenPathButton = requiredElement<HTMLButtonElement>("#replay-golden-path");
const goldenPathBridgeSelect = requiredElement<HTMLSelectElement>("#golden-path-bridge");
const replayParallelMinorButton = requiredElement<HTMLButtonElement>("#replay-parallel-minor");
const parallelMinorRouteSelect = requiredElement<HTMLSelectElement>("#parallel-minor-route");
const parallelMinorTriadOverlay = requiredElement<HTMLInputElement>("#parallel-minor-triad-overlay");
const derivedPathFromSelect = requiredElement<HTMLSelectElement>("#derived-path-from");
const derivedPathToSelect = requiredElement<HTMLSelectElement>("#derived-path-to");
const derivedPathAdmittedBridges = requiredElement<HTMLInputElement>("#derived-path-admitted-bridges");
const replayDerivedPathButton = requiredElement<HTMLButtonElement>("#replay-derived-path");
const derivedPathResultSelect = requiredElement<HTMLSelectElement>("#derived-path-result");
const derivedPathCoverage = requiredElement<HTMLElement>("#derived-path-coverage");
const replayBucketOverlay = requiredElement<HTMLInputElement>("#replay-bucket-overlay");
const replayStatus = requiredElement<HTMLElement>("#replay-status");
const audioEnableButton = requiredElement<HTMLButtonElement>("#audio-enable");
const audioPauseButton = requiredElement<HTMLButtonElement>("#audio-pause");
const audioMuteButton = requiredElement<HTMLButtonElement>("#audio-mute");
const audioVolume = requiredElement<HTMLInputElement>("#audio-volume");
const audioVolumeValue = requiredElement<HTMLOutputElement>("#audio-volume-value");
const audioVoicingSelect = requiredElement<HTMLSelectElement>("#audio-voicing");
const audioVisualOnly = requiredElement<HTMLInputElement>("#audio-visual-only");
const harmonySize = requiredElement<HTMLSelectElement>("#harmony-size");
const harmonyToggle = requiredElement<HTMLButtonElement>("#harmony-toggle");
const harmonyReseed = requiredElement<HTMLButtonElement>("#harmony-reseed");
const harmonyReadout = requiredElement<HTMLOListElement>("#harmony-readout");
const audioPalette = requiredElement<HTMLElement>("#audio-palette");
const audioStatus = requiredElement<HTMLElement>("#audio-status");
const courtControls = requiredElement<HTMLElement>("#court-controls");
const courtRouteStatus = requiredElement<HTMLElement>("#court-route-status");
const courtCurrent = requiredElement<HTMLElement>("#court-current");
const courtStrategy = requiredElement<HTMLElement>("#court-strategy");
const courtMask = requiredElement<HTMLElement>("#court-mask");
const courtPitchClasses = requiredElement<HTMLElement>("#court-pitch-classes");
const courtRatio = requiredElement<HTMLElement>("#court-ratio");
const courtPoles = requiredElement<HTMLElement>("#court-poles");
const courtMercury = requiredElement<HTMLElement>("#court-mercury");
const provenanceQuery = requiredElement<HTMLSelectElement>("#provenance-query");
const provenanceIdentifier = requiredElement<HTMLInputElement>("#provenance-identifier");
const provenanceRun = requiredElement<HTMLButtonElement>("#provenance-run");
const provenanceStatus = requiredElement<HTMLElement>("#provenance-status");
const provenanceResults = requiredElement<HTMLOListElement>("#provenance-results");
const fieldDerivationAuthorityNote = requiredElement<HTMLElement>("#field-derivation-authority-note");
const fieldDerivationList = requiredElement<HTMLElement>("#field-derivation-list");
const taxonomyAuthorityNote = requiredElement<HTMLElement>("#taxonomy-authority-note");
const taxonomyRole = requiredElement<HTMLSelectElement>("#taxonomy-role");
const taxonomyTier = requiredElement<HTMLSelectElement>("#taxonomy-tier");
const taxonomyForte = requiredElement<HTMLSelectElement>("#taxonomy-forte");
const taxonomyOfficeStatus = requiredElement<HTMLSelectElement>("#taxonomy-office-status");
const taxonomyAuthority = document.createElement("select");
taxonomyAuthority.id = "taxonomy-authority";
const taxonomyAuthorityLabel = document.createElement("label");
taxonomyAuthorityLabel.textContent = "Source authority";
taxonomyAuthorityLabel.append(taxonomyAuthority);
taxonomyOfficeStatus.closest("label")!.after(taxonomyAuthorityLabel);
let taxonomyView = taxonomyReadModelView("loading");
let taxonomyDataset: unknown = null;
let taxonomyContext: unknown = null;
const taxonomyStateId = requiredElement<HTMLInputElement>("#taxonomy-state-id");
const taxonomyStatus = requiredElement<HTMLElement>("#taxonomy-status");
const taxonomyRecordList = requiredElement<HTMLElement>("#taxonomy-record-list");
const taxonomyInspector = requiredElement<HTMLElement>("#taxonomy-inspector");
const dTierTaxonomyStatus = requiredElement<HTMLElement>("#d-tier-taxonomy-status");
const dTierTaxonomyList = requiredElement<HTMLElement>("#d-tier-taxonomy-list");
const photonicDisclaimer = requiredElement<HTMLElement>("#photonic-disclaimer");
const photonicVariant = requiredElement<HTMLSelectElement>("#photonic-variant");
const photonicChannelStatus = requiredElement<HTMLElement>("#photonic-channel-status");
const photonicList = requiredElement<HTMLElement>("#photonic-list");
const temporalAuthorityNote = requiredElement<HTMLElement>("#temporal-observatory-authority-note");
const temporalStateSelect = requiredElement<HTMLSelectElement>("#temporal-observatory-state");
const temporalPhaseSelect = requiredElement<HTMLSelectElement>("#temporal-observatory-phase");
const temporalKSelect = requiredElement<HTMLSelectElement>("#temporal-observatory-k");
const temporalBenchmarkSelect = requiredElement<HTMLSelectElement>("#temporal-observatory-benchmark");
const temporalPlayButton = requiredElement<HTMLButtonElement>("#temporal-observatory-play");
const temporalStopButton = requiredElement<HTMLButtonElement>("#temporal-observatory-stop");
const temporalReplayRouteButton = requiredElement<HTMLButtonElement>("#temporal-observatory-replay-route");
const temporalPlayBenchmarkButton = requiredElement<HTMLButtonElement>("#temporal-observatory-play-benchmark");
const temporalExportMidiButton = requiredElement<HTMLButtonElement>("#temporal-observatory-export-midi");
const temporalStatus = requiredElement<HTMLElement>("#temporal-observatory-status");
const temporalNode = requiredElement<HTMLElement>("#temporal-observatory-node");
const temporalDwellDuration = requiredElement<HTMLElement>("#temporal-observatory-dwell-duration");
const temporalSingleton = requiredElement<HTMLElement>("#temporal-observatory-singleton");
const temporalTransitDuration = requiredElement<HTMLElement>("#temporal-observatory-transit-duration");
const temporalDwellMeter = requiredElement<HTMLElement>("#temporal-observatory-dwell-meter");
const temporalTransitMeters = requiredElement<HTMLElement>("#temporal-observatory-transit-meters");
const temporalFocalClass = requiredElement<HTMLElement>("#temporal-observatory-focal-class");
const temporalMirror = requiredElement<HTMLElement>("#temporal-observatory-mirror");
const temporalPlaybackStatus = requiredElement<HTMLElement>("#temporal-observatory-playback-status");

let scene: OrreryScene | undefined;
let session: OrrerySession | undefined;
let progressStorage: StorageLike | undefined;
let nodesById = new Map<number, OrreryNode>();
let profileRegistryReleaseId: string | undefined;
let legalMoveCatalog: LegalMoveCatalogIndex | undefined;
let legalMoveCatalogNotice: string | undefined;
let evidenceRecords: Map<number, EvidenceBundleRecord> | undefined;
let evidenceBundleNotice: string | undefined;
let selectedTaxonomyRecord: TaxonomyRecord | null = null;
type DerivedPathSearch = Extract<DerivedPathSearchResult, { kind: "ok" }>;
let derivedPathSearch: DerivedPathSearch | null = null;
let temporalBundle: TemporalObservatoryBundle | null = null;
let temporalSelectedMask: TemporalMaskRecord | null = null;
let temporalLastSchedule: TemporalSchedule | null = null;
let temporalLastScheduleName = "temporal-observatory";
const anchorButtons = new Map<number, HTMLButtonElement>();
const courtButtons = new Map<CourtPosition, HTMLButtonElement>();
const sharedAudio = createSharedAudioRuntime();
const audioEngine = new OrreryAudioEngine(sharedAudio.runtime);
const temporalAudioPlayer = new TemporalObservatoryAudioPlayer({
  getContext: () => sharedAudio.getContext(),
  getOutputState: () => audioEngine.snapshot(),
  stopLegacyPlayback: stopLegacyPlaybackForTemporal,
  onDetail: (detail) => {
    temporalPlaybackStatus.textContent = detail;
    syncTemporalControls();
  },
});
const localObjectiveIds = new Set<string>(LOCAL_OBJECTIVE_IDS);

const HARMONY_SIZE_STORAGE_KEY = "seven-governors.harmonic-orrery.harmony-size";
let harmonyEnabled = false;

function loadHarmonySize(storage: StorageLike | undefined): ChordSize {
  if (!storage) {
    return 3;
  }
  try {
    const value = Number(storage.getItem(HARMONY_SIZE_STORAGE_KEY));
    return isChordSize(value) ? value : 3;
  } catch {
    return 3;
  }
}

function saveHarmonySize(storage: StorageLike | undefined, size: ChordSize): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(HARMONY_SIZE_STORAGE_KEY, String(size));
  } catch {
    // Harmony preference is non-critical; ignore write failures.
  }
}

function renderHarmonyReadout(plan: readonly ProgressionStepView[]): void {
  if (plan.length === 0) {
    const item = document.createElement("li");
    item.textContent = "Select an anchor and enable sound to generate a progression.";
    harmonyReadout.replaceChildren(item);
    return;
  }

  harmonyReadout.replaceChildren(
    ...plan.map((step) => {
      const item = document.createElement("li");
      const degreeGovernor = DEGREE_GOVERNORS[step.rootDegree - 1];
      item.textContent = `Step ${step.index + 1} · d${step.rootDegree} ${degreeGovernor} · ${step.weightLabel} gravity · ${step.qualityLabel} · ${formatPitchClasses(step.voicedPitchClasses)}`;
      return item;
    }),
  );
}

function syncHarmonyControls(state: AudioEngineState): void {
  const prepared =
    (state.readiness === "ready" || state.readiness === "degraded") &&
    !state.visualOnly &&
    state.transport !== "stopped" &&
    legalMoveCatalog !== undefined;
  harmonyToggle.disabled = !prepared;
  harmonyReseed.disabled = !prepared;
  harmonyToggle.setAttribute("aria-pressed", String(state.progression));
  harmonyToggle.textContent = state.progression ? "Stop progression" : "Play progression";
}

function selectedHarmonySize(): ChordSize {
  const value = Number(harmonySize.value);
  return isChordSize(value) ? value : 3;
}

function startHarmonyProgression(seed?: number): void {
  stopGovernedForLegacy();
  const plan = audioEngine.startProgression({ steps: 8, chordSize: selectedHarmonySize(), seed });
  harmonyEnabled = plan.length > 0;
  renderHarmonyReadout(plan);
}

function stopHarmonyProgression(notice: string): void {
  audioEngine.stopProgression();
  harmonyEnabled = false;
  renderHarmonyReadout([]);
  announceSession(notice);
}

function supportsWebGl(): boolean {
  try {
    const testCanvas = document.createElement("canvas");
    return Boolean(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function showWebGlFallback(): void {
  canvas.hidden = true;
  sceneMessage.hidden = false;
  sceneMessage.textContent = "WebGL is unavailable. Use the keyboard-accessible anchor index to inspect the live projection.";
  sceneMessage.dataset.state = "notice";
}

function setApiHealth(text: string, state: "ready" | "error"): void {
  apiStatus.textContent = text;
  apiStatus.dataset.state = state;
  sessionApiHealth.textContent = text;
  sessionApiHealth.dataset.state = state;
}

function setSessionNotice(message?: string, action?: "clear-link" | "reload"): void {
  sessionMessage.hidden = message === undefined;
  sessionMessage.textContent = message ?? "";
  clearLinkSelectionButton.hidden = action !== "clear-link";
  reloadProjectionButton.hidden = action !== "reload";
}

function announceSession(message: string): void {
  sessionAnnounce.textContent = message;
  // Force re-announcement for identical consecutive messages.
  void sessionAnnounce.offsetHeight;
}

function updateShareButtons(): void {
  const anchorId = session?.selectedAnchorId ?? null;
  const hasSelection = anchorId !== null && nodesById.has(anchorId);
  copyAnchorLinkButton.disabled = !hasSelection;
  shareAnchorLinkButton.disabled = !hasSelection;
  copyAnchorLinkButton.setAttribute("aria-disabled", String(!hasSelection));
  shareAnchorLinkButton.setAttribute("aria-disabled", String(!hasSelection));
  const shareSupported = typeof navigator !== "undefined" && typeof (navigator as { share?: unknown }).share === "function";
  shareAnchorLinkButton.hidden = !shareSupported;
}

function shareUrlForAnchor(anchorId: number | null): string {
  return new URL(buildAnchorShareUrl(anchorId, window.location.href), window.location.origin).toString();
}

async function copyAnchorLink(): Promise<void> {
  const anchorId = session?.selectedAnchorId ?? null;
  if (anchorId === null || !nodesById.has(anchorId)) {
    setSessionNotice("Select an anchor before copying its link.");
    return;
  }
  const url = shareUrlForAnchor(anchorId);
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      setSessionNotice(`Copied ${url} — Court, route, and objectives stay local-only.`);
      announceSession(`Copied anchor link ${anchorId}`);
      return;
    }
    throw new Error("Clipboard unavailable");
  } catch {
    window.prompt("Copy this anchor link (Court and route stay local-only):", url);
    setSessionNotice("Anchor link ready to copy — Court, route, and objectives stay local-only.");
  }
}

async function shareAnchorLink(): Promise<void> {
  const anchorId = session?.selectedAnchorId ?? null;
  if (anchorId === null || !nodesById.has(anchorId)) {
    setSessionNotice("Select an anchor before sharing.");
    return;
  }
  const url = shareUrlForAnchor(anchorId);
  const nav = navigator as unknown as { share?: (data: { title?: string; text?: string; url?: string }) => Promise<void> };
  if (typeof nav.share === "function") {
    try {
      await nav.share({ title: "Harmonic Orrery", text: `Harmonic Orrery anchor ${anchorId}`, url });
      setSessionNotice(`Shared ${url} — Court, route, and objectives stay local-only.`);
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
    }
  }
  await copyAnchorLink();
}

function resetLocalOrrery(): void {
  if (!session) {
    return;
  }
  const source = session.source;
  const result = resetOrrerySession(progressStorage, source);
  session = result.session;
  if (temporalAudioPlayer.isPlaying()) {
    temporalAudioPlayer.stop();
  }
  temporalSelectedMask = null;
  temporalLastSchedule = null;
  audioEngine.clearSelection();
  harmonyEnabled = false;
  renderHarmonyReadout([]);
  renderTemporalObservatoryReadout();
  syncTemporalControls();
  updateAnchorUrl(null);
  clearInspector();
  clearScenePresentation();
  renderSessionHud();
  renderMoveConsole();
  renderCourtSurface();
  updateShareButtons();
  for (const button of anchorButtons.values()) {
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  }
  const storageNotice = saveSession(progressStorage, session);
  const baseNotice = "Local Orrery state reset. Neo4j and canonical data were not affected.";
  const combinedNotice = [baseNotice, result.notice, storageNotice].filter(Boolean).join(" ");
  setSessionNotice(combinedNotice || baseNotice);
  announceSession("Local Orrery state reset");
  anchorList.querySelector<HTMLButtonElement>(".anchor-button")?.focus();
}

function setupHelpTooltips(): void {
  const pairs: Array<[string, string]> = [
    ["#help-session", "#help-session-tip"],
    ["#help-moves", "#help-moves-tip"],
    ["#help-court", "#help-court-tip"],
    ["#help-audio", "#help-audio-tip"],
    ["#help-scene", "#help-scene-tip"],
  ];
  for (const [triggerSelector, tipSelector] of pairs) {
    const trigger = document.querySelector<HTMLButtonElement>(triggerSelector);
    const tip = document.querySelector<HTMLElement>(tipSelector);
    if (!trigger || !tip) continue;
    let pinned = false;
    const show = () => {
      tip.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
    };
    const hide = () => {
      if (pinned) return;
      tip.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    };
    const togglePinned = () => {
      pinned = !pinned;
      tip.hidden = !pinned;
      trigger.setAttribute("aria-expanded", String(pinned));
    };
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("mouseenter", () => {
      if (!pinned) show();
    });
    trigger.addEventListener("mouseleave", hide);
    trigger.addEventListener("focus", () => {
      if (!pinned) show();
    });
    trigger.addEventListener("blur", hide);
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      togglePinned();
    });
  }
}

function showOnboardingIfNeeded(): void {
  if (!progressStorage || isTutorialDismissed(progressStorage)) {
    onboarding.hidden = true;
    return;
  }
  onboarding.hidden = false;
}

function dismissOnboarding(): void {
  onboarding.hidden = true;
  dismissTutorial(progressStorage);
}

function renderAudioState(state: AudioEngineState): void {
  const sourceCompatible =
    profileRegistryReleaseId !== undefined && isAudioSourceCompatible(profileRegistryReleaseId);
  const prepared = state.readiness === "ready" || state.readiness === "degraded";
  const enableUnavailable =
    !sourceCompatible ||
    state.visualOnly ||
    state.readiness === "loading" ||
    state.readiness === "unsupported" ||
    state.transport === "playing";

  audioEnableButton.disabled = enableUnavailable;
  audioEnableButton.textContent =
    state.readiness === "loading"
      ? "Preparing sound"
      : state.readiness === "degraded"
        ? "Retry loops & play"
        : "Enable & play sound";
  audioPauseButton.disabled = !prepared || state.visualOnly || state.transport === "stopped";
  audioPauseButton.textContent = state.transport === "playing" ? "Pause sound" : "Resume sound";
  audioMuteButton.disabled = !prepared || state.visualOnly;
  audioMuteButton.textContent = state.muted ? "Unmute sound" : "Mute sound";
  audioMuteButton.setAttribute("aria-pressed", String(state.muted));
  audioVolume.disabled = !prepared || state.visualOnly;
  audioVolume.value = String(state.volume);
  audioVolumeValue.value = `${Math.round(state.volume * 100)}%`;
  audioVisualOnly.checked = state.visualOnly;
  audioStatus.textContent = state.detail;
  audioStatus.dataset.state = state.readiness;
  syncHarmonyControls(state);
  syncReplayControls();
  if ((state.visualOnly || state.transport !== "playing") && temporalAudioPlayer.isPlaying()) {
    temporalAudioPlayer.stop();
  } else {
    temporalAudioPlayer.applyOutputState();
  }
}

function renderAudioPalette(selection: AudioSelection): void {
  const retainedPitchClasses = formatPitchClasses(selection.retainedPitchClasses);
  if (selection.voicingMode === "heptatonic") {
    selectedAudioPalette.textContent = `${selection.selectedStateName} / heptatonic voicing / ${retainedPitchClasses}`;
    selectedAudioNote.textContent = `Heptatonic voicing plays the inspected anchor's own seven-note scale; its timbre inherits the authored ${selection.office} A0 preset.`;
    selectedCourtFilter.textContent = `Court ${selection.court.positionId} / ${selection.court.scaleName} does not filter pitch content in heptatonic voicing.`;
    audioPalette.textContent = `Current voiced palette: Heptatonic / ${retainedPitchClasses}`;
    return;
  }

  const sourcePitchClasses = formatPitchClasses(selection.palette.pitchClasses);
  const paletteLabel = `${selection.office} A0 / ${selection.palette.mode} / source ${sourcePitchClasses}`;
  selectedAudioPalette.textContent = paletteLabel;
  selectedAudioNote.textContent = selection.inheritedOfficePalette
    ? `${selection.selectedStateName} remains an ${selection.selectedTier} state; its timbre inherits the authored ${selection.office} A0 preset (presentation, not a pitch claim).`
    : `${selection.selectedStateName} is the canonical A0 state for this authored palette.`;
  selectedCourtFilter.textContent = `Voicing: Court ${selection.court.positionId} / ${selection.court.scaleName}'s own five mask pitches ${retainedPitchClasses} (canon, per CRT-302/CRT-309). Timbre: ${selection.office} preset (presentation, not a pitch claim). Pitch-color associations, if shown, are hypothesis-layer (bucket overlay), toggleable and unasserted.`;
  audioPalette.textContent = `Current voiced palette: Court ${selection.court.positionId} ${retainedPitchClasses} / timbre ${selection.office} A0 (presentation)`;
}

function syncReplayControls(): void {
  const audio = audioEngine.snapshot();
  const soundReady = audio.transport === "playing" && !audio.visualOnly;
  const routeReady = Boolean(session && legalMoveCatalog && session.modalRoute.moveIds.length > 0);
  replayRouteButton.disabled = !soundReady || !routeReady;
  replayQOrbitButton.disabled = !soundReady;
  replayAndalusianButton.disabled = !soundReady;
  replayGoldenPathButton.disabled = !soundReady;
  goldenPathBridgeSelect.disabled = !soundReady;
  replayParallelMinorButton.disabled = !soundReady;
  parallelMinorRouteSelect.disabled = !soundReady;
  parallelMinorTriadOverlay.disabled = !soundReady;
  derivedPathFromSelect.disabled = !soundReady;
  derivedPathToSelect.disabled = !soundReady;
  derivedPathAdmittedBridges.disabled = !soundReady;
  replayDerivedPathButton.disabled = !soundReady;
  derivedPathResultSelect.disabled = !soundReady || derivedPathSearch === null;
  replayBucketOverlay.disabled = !soundReady;
  if (!soundReady) {
    replayStatus.textContent = "Enable & play sound to replay paths.";
  }
  syncTemporalControls();
}

function stopLegacyPlaybackForTemporal(): void {
  audioEngine.clearSelection();
  harmonyEnabled = false;
  renderHarmonyReadout([]);
  if (session && session.selectedAnchorId !== null) {
    const node = nodesById.get(session.selectedAnchorId);
    if (node) {
      audioEngine.select(node, session.courtPresentationPosition, false);
    }
  }
}

function syncTemporalControls(): void {
  const audio = audioEngine.snapshot();
  const soundReady = audio.transport === "playing" && !audio.visualOnly;
  const hasMask = temporalSelectedMask !== null && temporalBundle !== null;
  const hasRoute = Boolean(session && legalMoveCatalog && session.modalRoute.moveIds.length > 0);
  temporalPlayButton.disabled = !hasMask;
  temporalStopButton.disabled = !temporalAudioPlayer.isPlaying();
  temporalReplayRouteButton.disabled = !temporalBundle || !soundReady || !hasRoute;
  temporalPlayBenchmarkButton.disabled = !temporalBundle || !soundReady;
  const exportReady = temporalSelectedMask !== null
    ? temporalSelectedMask.playable
    : temporalBundle !== null;
  temporalExportMidiButton.disabled = !temporalBundle || !exportReady;
}

function stopTemporalPlayback(notice?: string): void {
  if (temporalAudioPlayer.isPlaying()) {
    temporalAudioPlayer.stop();
  }
  if (notice !== undefined) {
    temporalPlaybackStatus.textContent = notice;
  }
  syncTemporalControls();
}

function displayNameForStateId(stateId: number): string | null {
  const anchorName = nodesById.get(stateId)?.state.name;
  if (anchorName) return anchorName;
  const taxonomyRecord = taxonomyView.model?.records.find((record) => record.stateId === stateId);
  return taxonomyRecord?.name ?? null;
}

function scheduleForSelectedTemporalMask(): TemporalSchedule | null {
  if (!temporalBundle || !temporalSelectedMask || !temporalSelectedMask.playable) return null;
  const phaseValue = Number(temporalPhaseSelect.value);
  const kValue = Number(temporalKSelect.value);
  const phase = Number.isInteger(phaseValue) ? phaseValue : 0;
  const k = Number.isInteger(kValue) ? kValue : 12;
  return liftNodeSchedule(temporalSelectedMask.stateId, phase, k, 0, {
    label: `l42-${temporalSelectedMask.stateId}@${phase}-k${k}`,
  });
}

function renderTemporalObservatoryReadout(): void {
  if (!temporalBundle) {
    temporalNode.textContent = "unavailable / incompatible";
    temporalDwellDuration.textContent = "-";
    temporalSingleton.textContent = "-";
    temporalTransitDuration.textContent = "-";
    temporalDwellMeter.textContent = "-";
    temporalTransitMeters.textContent = "-";
    temporalFocalClass.textContent = "-";
    temporalMirror.textContent = "-";
    temporalStatus.textContent = "Temporal observatory data is unavailable or incompatible. No nearby record is substituted.";
    temporalPlaybackStatus.textContent = "Read-only tempo map unavailable";
    return;
  }
  const mask = temporalSelectedMask;
  if (!mask) {
    temporalNode.textContent = "-";
    temporalDwellDuration.textContent = "-";
    temporalSingleton.textContent = "-";
    temporalTransitDuration.textContent = "-";
    temporalDwellMeter.textContent = "-";
    temporalTransitMeters.textContent = "-";
    temporalFocalClass.textContent = "-";
    temporalMirror.textContent = "-";
    temporalStatus.textContent = "Select an anchor or taxonomy state to inspect its L40–L41 rhythmic signature.";
    temporalPlaybackStatus.textContent = "Read-only tempo map pending";
    return;
  }
  const phaseValue = Number(temporalPhaseSelect.value);
  const phase = Number.isInteger(phaseValue) ? phaseValue : 0;
  temporalStateSelect.value = String(mask.stateId);
  temporalNode.textContent = `${mask.stateId}@${phase} / ${mask.role} / ${mask.office ?? "office withheld"}${mask.playable ? "" : " / boundary (playback withheld)"}`;
  temporalDwellDuration.textContent = `[${mask.dwellDuration.join(", ")}] (sum ${mask.dwellDuration.reduce((sum, value) => sum + value, 0)})`;
  temporalSingleton.textContent = mask.isDwellSingleton
    ? `1 of 462 singleton / transit cluster of ${mask.transitClusterSize}`
    : `cluster of ${mask.dwellClusterSize} / transit cluster of ${mask.transitClusterSize}`;
  temporalTransitDuration.textContent = `[${mask.transitDuration.join(", ")}] (sum ${mask.transitDuration.reduce((sum, value) => sum + value, 0)})`;
  temporalDwellMeter.textContent = `12/8 ${mask.dwellMeter.accentGroupCount} x ${mask.dwellMeter.accentSubdivisionTicks} / K=8 4/4 ${mask.dwellK8Meter.accentGroupCount} x ${mask.dwellK8Meter.accentSubdivisionTicks} / K=16 8/4 ${mask.dwellK16Meter.accentGroupCount} x ${mask.dwellK16Meter.accentSubdivisionTicks}`;
  temporalTransitMeters.textContent = `K=5 ${mask.transitMeter.meter} ${mask.transitMeter.accentGroupCount} x ${mask.transitMeter.accentSubdivisionTicks} / K=6 ${mask.transitK6Meter.meter} ${mask.transitK6Meter.accentGroupCount} x ${mask.transitK6Meter.accentSubdivisionTicks} / legacy ${mask.transitLegacyMeter.meter} ${mask.transitLegacyMeter.accentGroupCount} x ${mask.transitLegacyMeter.accentSubdivisionTicks}`;
  temporalFocalClass.textContent = `${mask.focalSetClass} / ${mask.focalSelectionMode}`;
  const mirrorRecord = temporalBundle.masks[String(mask.i0MirrorMask)];
  const mirrorName = displayNameForStateId(mask.i0MirrorMask);
  temporalMirror.textContent = mask.i0MirrorMask === mask.stateId
    ? `${mask.i0MirrorMask}${mirrorName ? ` ${mirrorName}` : ""} / achiral self-mirror`
    : `${mask.i0MirrorMask}${mirrorName ? ` ${mirrorName}` : ""} / ${mirrorRecord?.chirality ?? "chiral"} partner`;
  if (!mask.playable) {
    temporalLastSchedule = null;
    temporalLastScheduleName = `boundary-${mask.stateId}@${phase}`;
    if (!temporalAudioPlayer.isPlaying()) {
      temporalPlaybackStatus.textContent = `Boundary state ${mask.stateId}@${phase}: office withheld; governed playback fails closed.`;
    }
    temporalStatus.textContent = `Boundary state ${mask.stateId}@${phase} is withheld (no office palette). Rhythmic taxonomy is displayed read-only; playback fails closed.`;
    return;
  }
  const schedule = scheduleForSelectedTemporalMask();
  if (!schedule) {
    temporalLastSchedule = null;
    return;
  }
  temporalLastSchedule = schedule;
  temporalLastScheduleName = `l42-${mask.stateId}@${phase}-k${schedule.bars[0].k}`;
  if (!temporalAudioPlayer.isPlaying()) {
    const bar = schedule.bars[0];
    temporalPlaybackStatus.textContent = `${mask.stateId}@${phase} / K=${bar.k} / ${bar.meter.meter} / ${bar.durationTicks} ticks / ${bar.durationMs} ms / 12-phase lift ready`;
  }
  temporalStatus.textContent = `Ready: ${mask.stateId}@${phase} / ${mask.role} / ${mask.office ?? "office withheld"}. Governed groove and .mid export use the lifted L41 integer schedule.`;
}

function setTemporalSelectedMask(maskId: number): void {
  if (!temporalBundle) return;
  const record = temporalBundle.masks[String(maskId)] ?? null;
  temporalSelectedMask = record;
  if (record) {
    temporalStateSelect.value = String(record.stateId);
  }
  renderTemporalObservatoryReadout();
  syncTemporalControls();
}

function initializeTemporalObservatory(): void {
  try {
    temporalBundle = parseTemporalObservatory(TEMPORAL_OBSERVATORY_BUNDLE);
  } catch {
    temporalBundle = null;
  }
  if (!temporalBundle) {
    temporalAuthorityNote.textContent = "Temporal observatory data is unavailable or incompatible. No nearby record is substituted.";
    temporalStateSelect.replaceChildren();
    temporalPhaseSelect.replaceChildren();
    temporalKSelect.replaceChildren();
    temporalBenchmarkSelect.replaceChildren();
    temporalSelectedMask = null;
    temporalLastSchedule = null;
    renderTemporalObservatoryReadout();
    syncTemporalControls();
    return;
  }
  temporalAuthorityNote.textContent = `${temporalBundle.authorityBoundary} / authored presentation / harmonic.C_H remains unresolved (null). ${temporalBundle.authorityNote}`;
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "— choose a state —";
  temporalStateSelect.replaceChildren(
    placeholder,
    ...allTemporalMaskRecords().map((mask) => {
      const option = document.createElement("option");
      option.value = String(mask.stateId);
      option.textContent = `${mask.stateId} / ${mask.role} / ${mask.office ?? "office withheld"}`;
      return option;
    }),
  );
  temporalPhaseSelect.replaceChildren(
    ...Array.from({ length: 12 }, (_, phase) => {
      const option = document.createElement("option");
      option.value = String(phase);
      option.textContent = `phase ${phase}`;
      return option;
    }),
  );
  temporalPhaseSelect.value = "0";
  temporalKSelect.replaceChildren(
    ...[5, 6, 8, 12, 16].map((k) => {
      const option = document.createElement("option");
      option.value = String(k);
      option.textContent = `K=${k}`;
      return option;
    }),
  );
  temporalKSelect.value = "12";
  temporalBenchmarkSelect.replaceChildren(
    ...TEMPORAL_BENCHMARK_KEYS.map((key) => {
      const entry = temporalBundle?.benchmarks[key];
      const option = document.createElement("option");
      option.value = key;
      option.textContent = `${key} — ${entry?.label ?? "benchmark"} (${entry?.schedule.bars.length ?? 0} bars)`;
      return option;
    }),
  );
  temporalBenchmarkSelect.value = TEMPORAL_BENCHMARK_KEYS[0];
  renderTemporalObservatoryReadout();
  syncTemporalControls();
}

function playSelectedTemporalGroove(): void {
  if (!temporalBundle || !temporalSelectedMask) return;
  const phaseValue = Number(temporalPhaseSelect.value);
  const phase = Number.isInteger(phaseValue) ? phaseValue : 0;
  if (!temporalSelectedMask.playable) {
    const message = `Boundary state ${temporalSelectedMask.stateId}@${phase} has no office palette; governed playback is withheld (fail closed).`;
    temporalStatus.textContent = message;
    temporalPlaybackStatus.textContent = message;
    temporalLastSchedule = null;
    syncTemporalControls();
    return;
  }
  const schedule = scheduleForSelectedTemporalMask();
  if (!schedule) return;
  temporalLastSchedule = schedule;
  temporalLastScheduleName = `l42-${temporalSelectedMask.stateId}@${phase}-k${schedule.bars[0].k}`;
  const started = temporalAudioPlayer.playSchedule(schedule);
  if (!started) {
    temporalStatus.textContent = temporalAudioPlayer.currentDetail();
  } else {
    temporalStatus.textContent = `Playing governed groove for ${schedule.bars[0].node} (K=${schedule.bars[0].k}, ${schedule.bars[0].meter.meter}).`;
    temporalPlaybackStatus.textContent = temporalAudioPlayer.currentDetail();
  }
  syncTemporalControls();
}

function playTemporalBenchmark(): void {
  if (!temporalBundle) return;
  const key = temporalBenchmarkSelect.value as TemporalBenchmarkKey;
  const entry = temporalBundle.benchmarks[key];
  if (!entry) return;
  temporalLastSchedule = entry.schedule;
  temporalLastScheduleName = `l42-benchmark-${key}`;
  const started = temporalAudioPlayer.playSchedule(entry.schedule);
  if (!started) {
    temporalStatus.textContent = temporalAudioPlayer.currentDetail();
  } else {
    temporalStatus.textContent = `Playing L41 benchmark ${key} (${entry.label}, ${entry.schedule.bars.length} bars).`;
    temporalPlaybackStatus.textContent = temporalAudioPlayer.currentDetail();
  }
  syncTemporalControls();
}

function activeRouteStateIds(): number[] {
  if (!session || !legalMoveCatalog) return [];
  const route = session.modalRoute;
  if (route.startAnchorId === null || route.moveIds.length === 0) return [];
  const ids = [route.startAnchorId];
  let expected = route.startAnchorId;
  for (const moveId of route.moveIds) {
    const move = legalMoveCatalog.movesById.get(moveId);
    if (!move || move.sourceId !== expected) return [];
    ids.push(move.targetId);
    expected = move.targetId;
  }
  return ids;
}

function replayGovernedRoute(): void {
  if (!temporalBundle) return;
  const ids = activeRouteStateIds();
  if (ids.length === 0) {
    temporalStatus.textContent = "No local route is recorded. Start a route and apply declared moves before replaying a governed route.";
    return;
  }
  const hops = routeHopsFromAnchors(ids);
  const schedule = compileRouteTemporalSchedule(hops, { label: "l42-governed-route" });
  temporalLastSchedule = schedule;
  temporalLastScheduleName = "l42-governed-route";
  const started = temporalAudioPlayer.playSchedule(schedule);
  if (!started) {
    temporalStatus.textContent = temporalAudioPlayer.currentDetail();
  } else {
    temporalStatus.textContent = `Playing governed D2-A route through ${ids.length} anchors (${schedule.bars.length} bars, ${schedule.summary.microStepCount} steps, S_16 carry).`;
    temporalPlaybackStatus.textContent = temporalAudioPlayer.currentDetail();
  }
  syncTemporalControls();
}

function exportTemporalMidi(): void {
  if (temporalSelectedMask !== null && !temporalSelectedMask.playable) {
    temporalStatus.textContent = "Boundary state has no office palette; no .mid export is produced (fail closed).";
    return;
  }
  let schedule = temporalLastSchedule;
  let name = temporalLastScheduleName;
  if (!schedule && temporalSelectedMask?.playable) {
    const selectedSchedule = scheduleForSelectedTemporalMask();
    if (selectedSchedule) {
      schedule = selectedSchedule;
      name = `l42-${temporalSelectedMask.stateId}@${Number(temporalPhaseSelect.value) || 0}-k${selectedSchedule.bars[0].k}`;
    }
  }
  if (!schedule && temporalBundle) {
    const key = temporalBenchmarkSelect.value as TemporalBenchmarkKey;
    const entry = temporalBundle.benchmarks[key];
    if (entry) {
      schedule = entry.schedule;
      name = `l42-benchmark-${key}`;
    }
  }
  if (!schedule) {
    temporalStatus.textContent = "No governed schedule is available to export.";
    return;
  }
  const bytes = encodeTemporalMidi(schedule, name);
  const blob = new Blob([bytes.slice().buffer], { type: "audio/midi" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.mid`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  temporalStatus.textContent = `Exported ${name}.mid (${bytes.length} bytes).`;
  syncTemporalControls();
}

function stopGovernedForLegacy(): void {
  if (temporalAudioPlayer.isPlaying()) {
    temporalAudioPlayer.stop();
  }
}

function replayRouteSound(): void {
  if (!session || !legalMoveCatalog) {
    replayStatus.textContent = "The legal-move catalog is unavailable for this projection.";
    return;
  }
  stopGovernedForLegacy();
  const plan = planOrreryRouteReplay({
    startAnchorId: session.modalRoute.startAnchorId,
    moveIds: session.modalRoute.moveIds,
    catalog: legalMoveCatalog,
    nodesById,
    courtPosition: session.courtPresentationPosition,
    voicingMode: audioEngine.currentVoicingMode(),
  });
  if (plan.kind === "invalid") {
    replayStatus.textContent = plan.message;
    setMoveStatus(plan.message, "error");
    return;
  }
  const started = audioEngine.replayPath(toReplayVoices(plan), {
    onHop: (voice, index, total) => {
      replayStatus.textContent = `Route hop ${index + 1} / ${total}: ${voice.label}`;
    },
  });
  if (!started) {
    replayStatus.textContent = "Enable & play sound before replaying a path.";
    return;
  }
  setMoveStatus(`Replaying ${plan.hops.length} recorded route hops as sound.`, "ready");
}

function replayQOrbitSound(): void {
  stopGovernedForLegacy();
  const mapping = replayBucketOverlay.checked ? "bucket-overlay" : "cursor";
  const plan = planFivefoldOrbitReplay({ mapping });
  if (plan.kind === "invalid") {
    replayStatus.textContent = plan.message;
    return;
  }
  const started = audioEngine.replayPath(toReplayVoices(plan), {
    onHop: (voice, index, total) => {
      replayStatus.textContent = `Q hop ${index + 1} / ${total}: ${voice.label}`;
    },
  });
  if (!started) {
    replayStatus.textContent = "Enable & play sound before replaying a path.";
    return;
  }
  replayStatus.textContent =
    mapping === "cursor"
      ? `Replaying the Q orbit (${plan.hops.length} hops, cursor layer: admitted).`
      : `Replaying the Q orbit (${plan.hops.length} hops, bucket overlay: hypothesis, not canonical).`;
}

function replayAndalusianSound(): void {
  stopGovernedForLegacy();
  const plan = planAndalusianCadenceReplay();
  if (plan.kind === "invalid") {
    replayStatus.textContent = plan.message;
    return;
  }
  const started = audioEngine.replayPath(toReplayVoices(plan), {
    stepSeconds: 1.6,
    onHop: (voice, index, total) => {
      replayStatus.textContent = `Cadence ${index + 1} / ${total}: ${voice.label}`;
    },
  });
  if (!started) {
    replayStatus.textContent = "Enable & play sound before replaying a path.";
    return;
  }
  replayStatus.textContent = `Replaying the Andalusian cadence (seam crossing at hop ${plan.seamHopIndex + 1}; admitted bridge CRT-302/CRT-304).`;
}

function replayGoldenPathSound(): void {
  stopGovernedForLegacy();
  const bridgeValue = goldenPathBridgeSelect.value;
  const plan = planGoldenPathCadenceReplay(
    isGoldenPathBridgeId(bridgeValue) ? { bridge: bridgeValue } : {},
  );
  if (plan.kind === "invalid") {
    replayStatus.textContent = plan.message;
    return;
  }
  const started = audioEngine.replayPath(toReplayVoices(plan), {
    stepSeconds: 1.6,
    onHop: (voice, index, total) => {
      replayStatus.textContent = `Golden path ${index + 1} / ${total}: ${voice.label}`;
    },
  });
  if (!started) {
    replayStatus.textContent = "Enable & play sound before replaying a path.";
    return;
  }
  replayStatus.textContent = `Replaying the golden path (C Aeolian -> C harmonic minor; bridge ${plan.bridgeNodeId} at hop ${plan.bridgeHopIndex + 1}, seam crossing at hop ${plan.seamHopIndex + 1}).`;
}

function replayParallelMinorSound(): void {
  stopGovernedForLegacy();
  const routeValue = parallelMinorRouteSelect.value;
  const plan = planParallelMinorModulationReplay({
    route: isParallelMinorRoute(routeValue) ? routeValue : undefined,
    includeTriadOverlay: parallelMinorTriadOverlay.checked,
  });
  if (plan.kind === "invalid") {
    replayStatus.textContent = plan.message;
    return;
  }
  const started = audioEngine.replayPath(toReplayVoices(plan), {
    stepSeconds: 1.6,
    onHop: (voice, index, total) => {
      replayStatus.textContent = `Parallel-minor ${index + 1} / ${total}: ${voice.label}`;
    },
  });
  if (!started) {
    replayStatus.textContent = "Enable & play sound before replaying a path.";
    return;
  }
  const demonstrationNote =
    plan.variant === "m-demonstration"
      ? " The M hop is an audit demonstration, not a catalog-legal move."
      : "";
  replayStatus.textContent = `Replaying the parallel-minor golden path (C Ionian <-> C Aeolian; set-class 7-35 preserved, tonic pc 0 fixed).${demonstrationNote}`;
}

function derivedPathEndpointLabel(nodeId: string): string {
  const node = DERIVED_PATH_GRAPH.nodes.get(nodeId);
  if (!node) {
    return `${nodeId}: unknown node.`;
  }
  if (node.kind === "heptatonic") {
    if (node.operatorCovered) {
      return `${nodeId}: A-anchor — full operator coverage (catalog R/L) and containment reachability.`;
    }
    if (node.boundaryAnchor) {
      return `${nodeId}: D-anchor — reachable-to via containment; no operator departure (no catalog coverage).`;
    }
    return `${nodeId}: heptatonic ${node.setClassId} — reachability by containment crossings only.`;
  }
  if (node.admittedBridge) {
    return `${nodeId}: pentatonic ${node.setClassId} — admitted-bridge vocabulary; containment reachability.`;
  }
  if (node.isBridge) {
    return `${nodeId}: pentatonic ${node.setClassId} — census bridge; containment reachability.`;
  }
  return `${nodeId}: pentatonic ${node.setClassId} — containment reachability only.`;
}

function updateDerivedPathCoverage(): void {
  derivedPathCoverage.textContent = `${derivedPathEndpointLabel(derivedPathFromSelect.value)} ${derivedPathEndpointLabel(derivedPathToSelect.value)}`;
}

function populateDerivedPathSelectors(): void {
  const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const heptatonic = [...DERIVED_PATH_GRAPH.heptatonicNodes.values()].sort(byId);
  const pentatonic = [...DERIVED_PATH_GRAPH.pentatonicNodes.values()].sort(byId);
  for (const select of [derivedPathFromSelect, derivedPathToSelect]) {
    const heptatonicGroup = document.createElement("optgroup");
    heptatonicGroup.label = `Heptatonic (${heptatonic.length})`;
    for (const node of heptatonic) {
      const option = document.createElement("option");
      option.value = node.id;
      option.textContent = node.operatorCovered
        ? `${node.id} — ${node.tier ?? "?"} anchor`
        : node.boundaryAnchor
          ? `${node.id} — ${node.tier ?? "D"} anchor (containment-only)`
          : `${node.id} — ${node.setClassId}`;
      heptatonicGroup.append(option);
    }
    const pentatonicGroup = document.createElement("optgroup");
    pentatonicGroup.label = `Pentatonic (${pentatonic.length})`;
    for (const node of pentatonic) {
      const option = document.createElement("option");
      option.value = node.id;
      option.textContent = node.admittedBridge
        ? `${node.id} — admitted bridge`
        : node.isBridge
          ? `${node.id} — bridge`
          : node.id;
      pentatonicGroup.append(option);
    }
    select.append(heptatonicGroup, pentatonicGroup);
  }
  derivedPathFromSelect.value = "7-35:3";
  derivedPathToSelect.value = "7-32:0";
  updateDerivedPathCoverage();
}

function replayDerivedPathOption(): void {
  if (!derivedPathSearch) {
    replayStatus.textContent = "Derive a path first.";
    return;
  }
  stopGovernedForLegacy();
  const index = Number(derivedPathResultSelect.value);
  const path = derivedPathSearch.paths[index];
  if (!path) {
    return;
  }
  const plan = planDerivedPathReplay(path);
  if (plan.kind !== "ok") {
    replayStatus.textContent = plan.message;
    return;
  }
  const started = audioEngine.replayPath(toReplayVoices(plan), {
    onHop: (voice, hopIndex, total) => {
      replayStatus.textContent = `Derived path ${index + 1} / ${derivedPathSearch?.paths.length ?? 1}, hop ${hopIndex + 1} / ${total}: ${voice.label}`;
    },
  });
  if (!started) {
    replayStatus.textContent = "Enable & play sound before replaying a path.";
    return;
  }
  const filterNote = derivedPathSearch.admittedBridgesOnly ? " with the admitted-bridge filter" : "";
  const truncationNote = derivedPathSearch.truncated
    ? ` More than ${derivedPathSearch.paths.length} minimal paths exist; showing ${derivedPathSearch.paths.length}.`
    : "";
  const shortcutNote =
    plan.mShortcuts.length > 0
      ? ` M shortcut available: ${plan.mShortcuts.map((shortcut) => shortcut.applicationId).join(", ")} (audit demonstration only).`
      : "";
  replayStatus.textContent = `Replaying derived path ${index + 1} / ${derivedPathSearch.paths.length}${filterNote}: ${plan.hopCount} hops${plan.crossesBridge ? ", bridge crossing" : ""}.${shortcutNote}${truncationNote}`;
}

function replayDerivedPathSound(): void {
  const admittedBridgesOnly = derivedPathAdmittedBridges.checked;
  const result = findDerivedPaths(
    DERIVED_PATH_GRAPH,
    derivedPathFromSelect.value,
    derivedPathToSelect.value,
    { admittedBridgesOnly, maxPaths: 3 },
  );
  derivedPathResultSelect.replaceChildren();
  derivedPathSearch = null;
  if (result.kind === "invalid" || result.kind === "none") {
    replayStatus.textContent = result.message;
    syncReplayControls();
    return;
  }
  derivedPathSearch = result;
  for (const [index, path] of result.paths.entries()) {
    const option = document.createElement("option");
    option.value = String(index);
    const crossings = path.nodes.filter((node) => node.kind === "pentatonic").map((node) => node.id);
    option.textContent = `path ${index + 1}: ${path.hopCount} hops${crossings.length > 0 ? ` via ${crossings.join(", ")}` : ""}`;
    derivedPathResultSelect.append(option);
  }
  derivedPathResultSelect.value = "0";
  syncReplayControls();
  replayDerivedPathOption();
}

function showProjectionUnavailable(error: unknown): void {
  const detail = error instanceof Error ? error.message : "Unknown projection error";
  setApiHealth("Projection unavailable", "error");
  sceneMessage.hidden = false;
  sceneMessage.textContent = `The live anchor projection could not be loaded: ${detail}`;
  sceneMessage.dataset.state = "error";
  canvas.hidden = true;
  profileRegistryReleaseId = undefined;
  renderAudioState(audioEngine.snapshot());
  setSessionNotice("The live anchor projection is unavailable. Reload to try again.", "reload");
}

function showProjectionIncompatible(error: unknown): void {
  const detail = error instanceof Error ? error.message : "Unknown projection contract error";
  setApiHealth("Projection update required", "error");
  sceneMessage.hidden = false;
  sceneMessage.textContent = `This browser cannot safely read the live anchor projection: ${detail}`;
  sceneMessage.dataset.state = "error";
  canvas.hidden = true;
  profileRegistryReleaseId = undefined;
  renderAudioState(audioEngine.snapshot());
  setSessionNotice("The local app and projection releases are incompatible. Reload after they are updated together.", "reload");
}

function browserStorage(): StorageLike | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function renderLandforms(node: OrreryNode): void {
  const provenance = landformProvenance(node);
  selectedLandformsLabel.textContent = landformPoolLabel(provenance);
  selectedLandformsNote.textContent = landformPoolNote(provenance, node.state.tier);
  selectedLandforms.replaceChildren(
    ...provenance.landforms.map((landform) => {
      const item = document.createElement("li");
      item.textContent = landform;
      return item;
    }),
  );
}

function autoSceneQuality(): SceneQuality {
  return window.matchMedia("(max-width: 680px), (pointer: coarse)").matches ? "reduced" : "full";
}

function selectedSceneQuality(): SceneQuality {
  return sceneQualityMode.value === "reduced" ? "reduced" : autoSceneQuality();
}

function renderSceneQuality(): SceneQuality {
  const quality = selectedSceneQuality();
  scene?.setQuality(quality);
  sceneFrame.dataset.quality = quality;
  sceneQualityStatus.textContent =
    sceneQualityMode.value === "auto"
      ? `Auto quality / ${quality === "full" ? "full detail" : "reduced detail"}`
      : "Reduced quality / lower render cost";
  return quality;
}

function clearScenePresentation(): void {
  scene?.clearSelection();
  scenePresentationStatus.dataset.state = "idle";
  scenePresentationStatus.textContent = "Choose an anchor to compose a local authored presentation interpretation.";
}

function renderScenePresentation(node: OrreryNode): void {
  if (!session) {
    return;
  }

  const court = courtPositionById(session.courtPresentationPosition);
  const parameters = composeSceneParameters(node, court);
  scene?.select(node, parameters);
  scenePresentationStatus.dataset.state = "ready";
  scenePresentationStatus.textContent = `${node.state.name} / Court ${court.positionId} / reference prompt only: ${parameters.source.landformReference}. The local mesh, particles, light, surface pattern, and framing are authored presentation choices.`;
}

function clearInspector(): void {
  inspectorHeading.textContent = "Choose an anchor";
  selectedIdentity.textContent = "Select an anchor from the index or three-dimensional view.";
  selectedGovernor.textContent = "-";
  selectedGovernor.style.color = "";
  selectedTier.textContent = "-";
  selectedWavelength.textContent = "-";
  selectedPhotonicCompression.textContent = "-";
  selectedWeight.textContent = "-";
  selectedProfile.textContent = "-";

  selectedLandformsLabel.textContent = "Baseline A0 landform reference pool";
  selectedLandformsNote.textContent = "";
  const item = document.createElement("li");
  item.textContent = "Select an anchor to view its reference pool.";
  selectedLandforms.replaceChildren(item);
  const qsItem = document.createElement("li");
  qsItem.textContent = "Select an anchor to enumerate its Q(S) positions.";
  selectedQs.replaceChildren(qsItem);
  selectedWWording.textContent = evidenceBundleNotice
    ? `Evidence bundle unavailable: ${evidenceBundleNotice}`
    : "W_A012 wording: unique max-margin optimum under the declared objective; method.uniquenessClaim=false remains true outside it.";
  selectedCertificateStatus.textContent = "-";
  selectedCertificateMargin.textContent = "-";
  selectedCertificateSlack.textContent = "-";
  selectedCertificateTightSet.textContent = "-";
  selectedCHGuard.textContent = evidenceBundleNotice
    ? "Global harmonic.C_H guard is unavailable while the evidence bundle is incompatible."
    : EVIDENCE_BUNDLE.globalAggregate.guardLiteral;
  selectedAudioPalette.textContent = "Select an anchor to inspect its office A0 palette.";
  selectedAudioNote.textContent = "Audio is an optional presentation layer.";
  selectedCourtFilter.textContent = "Select an anchor to inspect its local Court filter.";
  audioPalette.textContent = "Select an anchor to inspect its A0 office palette.";
}

function renderEvidenceBlock(node: OrreryNode): void {
  const evidence = evidenceRecords?.get(node.state.stateId);
  if (!evidence) {
    const item = document.createElement("li");
    item.textContent = evidenceBundleNotice ?? "Evidence record unavailable for this anchor.";
    selectedQs.replaceChildren(item);
    selectedWWording.textContent = "W_A012 wording is unavailable while the evidence bundle is incompatible.";
    selectedCertificateStatus.textContent = "-";
    selectedCertificateMargin.textContent = "-";
    selectedCertificateSlack.textContent = "-";
    selectedCertificateTightSet.textContent = "-";
    selectedCHGuard.textContent = "Global harmonic.C_H guard is unavailable while the evidence bundle is incompatible.";
    return;
  }

  selectedQs.replaceChildren(
    ...evidence.triadicCompressionSignature.map((value, index) => {
      const cell = document.createElement("li");
      cell.dataset.position = String(index + 1);
      cell.dataset.qClass = String(value);
      const position = document.createElement("span");
      position.textContent = `d${index + 1}`;
      const qValue = document.createElement("strong");
      qValue.textContent = String(value);
      cell.append(position, qValue);
      return cell;
    }),
  );
  selectedWWording.textContent =
    `W_A012 ${evidence.weightedProjection.numerator}/${evidence.weightedProjection.denominator} is the ${evidence.wA012Wording}. ` +
    "method.uniquenessClaim=false remains true outside that objective.";
  selectedCertificateStatus.textContent =
    `${EVIDENCE_BUNDLE.certificate.optimalityClaim} / ${EVIDENCE_BUNDLE.certificate.activeSetLabel}`;
  selectedCertificateMargin.textContent =
    `${EVIDENCE_BUNDLE.certificate.epsilonStar.numerator}/${EVIDENCE_BUNDLE.certificate.epsilonStar.denominator}`;
  selectedCertificateSlack.textContent =
    `${EVIDENCE_BUNDLE.certificate.nextTightestSlack.numerator}/${EVIDENCE_BUNDLE.certificate.nextTightestSlack.denominator} / ${EVIDENCE_BUNDLE.certificate.nextTightestSlack.pair}`;
  selectedCertificateTightSet.textContent = EVIDENCE_BUNDLE.certificate.tightSet.join(" · ");
  selectedCHGuard.textContent = EVIDENCE_BUNDLE.globalAggregate.guardLiteral;
}

function renderSessionHud(): void {
  const selectedNode =
    session?.selectedAnchorId === null || session?.selectedAnchorId === undefined
      ? undefined
      : nodesById.get(session.selectedAnchorId);
  sessionSelected.textContent = selectedNode
    ? `${selectedNode.state.name} / ${selectedNode.state.nodeId}`
    : "No anchor selected";
  sessionVisited.textContent = `${session?.visitedAnchorIds.length ?? 0} / ${nodesById.size} visited`;
  const court = session ? courtPositionById(session.courtPresentationPosition) : undefined;
  sessionCourt.textContent = court
    ? `${court.positionId} / ${court.scaleName} / local-only`
    : "Awaiting local session";
  updateShareButtons();
}

function setMoveStatus(message: string, state: "ready" | "notice" | "error" | "unavailable"): void {
  moveStatus.textContent = message;
  moveStatus.dataset.state = state;
}

function nodeLabel(node: OrreryNode | undefined): string {
  return node ? `${node.state.name} / ${node.state.nodeId}` : "No anchor";
}

function operatorLabel(operatorId: LegalMove["operatorId"]): { title: string; detail: string } {
  const operator = legalMoveCatalog?.catalog.operators.find((item) => item.operatorId === operatorId);
  if (operator && typeof operator.degree === "number") {
    return {
      title: `${operatorId} / ${operator.name}`,
      detail: `Degree ${operator.degree} / ${operator.degreeGovernor} / ${operator.direction}`,
    };
  }
  return { title: `${operatorId} / Parallel move`, detail: "Operator metadata unavailable" };
}

function renderMoveTargetPreview(selectedLegalMoveId: string | null | undefined): void {
  const selectedMove = selectedLegalMoveId
    ? legalMoveCatalog?.movesById.get(selectedLegalMoveId)
    : undefined;
  const targetNode = selectedMove ? nodesById.get(selectedMove.targetId) : undefined;
  if (!targetNode) {
    moveTargetPreview.hidden = true;
    moveTargetPitchClasses.textContent = "-";
    moveTargetCh.textContent = "-";
    return;
  }

  moveTargetPreview.hidden = false;
  moveTargetPitchClasses.textContent = `${formatPitchClasses(targetNode.state.pitchClasses)} / mask ${targetNode.state.pitchMask}`;
  moveTargetCh.textContent = formatRatio(targetNode.scopedHarmonicDescriptor.weightedProjection);
}

function updateCompletedObjectives(): void {
  if (!session || !legalMoveCatalog) {
    return;
  }

  const progress = scoreObjectives(session, legalMoveCatalog, nodesById);
  const newlyCompleted = newlyCompletedObjectiveIds(progress).filter(
    (objectiveId) => !session?.completedObjectiveIds.includes(objectiveId),
  );
  if (newlyCompleted.length > 0) {
    session = markSessionObjectivesCompleted(session, newlyCompleted, localObjectiveIds);
    const completedTitles = progress
      .filter((item) => newlyCompleted.includes(item.id))
      .map((item) => item.title)
      .join(", ");
    objectiveAnnounce.textContent = `Objective completed: ${completedTitles}.`;
    announceSession(`Objective completed: ${completedTitles}`);
  }
}

function renderRouteHistory(): void {
  if (!session || !legalMoveCatalog || session.modalRoute.moveIds.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No local route recorded.";
    routeHistory.replaceChildren(item);
    return;
  }

  routeHistory.replaceChildren(
    ...session.modalRoute.moveIds.map((moveId) => {
      const move = legalMoveCatalog?.movesById.get(moveId);
      const item = document.createElement("li");
      if (!move) {
        item.textContent = `${moveId} is unavailable in this catalog.`;
        return item;
      }
      item.textContent = `${move.operatorId}: ${nodeLabel(nodesById.get(move.sourceId))} -> ${nodeLabel(nodesById.get(move.targetId))}`;
      return item;
    }),
  );
}

function renderObjectives(): void {
  if (!session || !legalMoveCatalog) {
    const item = document.createElement("p");
    item.textContent = "Local objectives are unavailable until the move catalog matches the live projection.";
    objectiveList.replaceChildren(item);
    return;
  }

  const objectives = scoreObjectives(session, legalMoveCatalog, nodesById);
  objectiveList.replaceChildren(
    ...objectives.map((objective) => {
      const item = document.createElement("article");
      item.className = "objective-card";
      item.dataset.objective = objective.id;
      item.dataset.state = objective.status;
      item.dataset.category = objective.category;
      const badge = document.createElement("span");
      badge.className = "objective-badge";
      badge.textContent = objective.categoryLabel;
      const title = document.createElement("strong");
      title.textContent = objective.title;
      const detail = document.createElement("p");
      detail.textContent = objective.detail;
      const progress = document.createElement("span");
      progress.className = "objective-progress";
      progress.textContent = objective.status === "completed" ? `Complete / ${objective.progress}` : objective.progress;
      item.append(badge, title, detail, progress);
      return item;
    }),
  );
}

function renderLegalMoves(): void {
  if (!session || !legalMoveCatalog) {
    const message = document.createElement("p");
    message.textContent = "No source-backed parallel move can be offered for this projection.";
    legalMoveList.replaceChildren(message);
    moveProvenance.textContent = "Catalog binding unavailable; no route result is inferred.";
    applyLegalMoveButton.disabled = true;
    return;
  }

  const routeAnchorId = session.modalRoute.currentAnchorId;
  if (routeAnchorId === null) {
    const message = document.createElement("p");
    message.textContent = "Start a local route at the inspected anchor to reveal its declared parallel moves.";
    legalMoveList.replaceChildren(message);
    moveProvenance.textContent = "A route is local experience data. It does not alter the inspected anchor's canonical identity.";
    applyLegalMoveButton.disabled = true;
    return;
  }

  if (session.selectedAnchorId !== routeAnchorId) {
    const message = document.createElement("p");
    message.textContent = "The inspected anchor differs from the active route. Resume the route before selecting its next move.";
    legalMoveList.replaceChildren(message);
    moveProvenance.textContent = "Inspection is free exploration; only the active route can receive a local move.";
    applyLegalMoveButton.disabled = true;
    return;
  }

  const moves = legalMovesForSource(legalMoveCatalog, routeAnchorId);
  legalMoveList.replaceChildren(
    ...moves.map((move) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "legal-move-button";
      button.dataset.legalMoveId = move.id;
      const selected = session?.selectedLegalMoveId === move.id;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      const label = operatorLabel(move.operatorId);
      const operator = document.createElement("strong");
      operator.textContent = label.title;
      const target = document.createElement("span");
      target.textContent = `Target: ${nodeLabel(nodesById.get(move.targetId))}`;
      const degree = document.createElement("small");
      degree.textContent = label.detail;
      button.append(operator, target, degree);
      button.addEventListener("click", () => selectLegalMove(move));
      return button;
    }),
  );

  const selectedMove = session.selectedLegalMoveId
    ? legalMoveCatalog.movesById.get(session.selectedLegalMoveId)
    : undefined;
  const moveForProvenance = selectedMove ?? moves[0];
  moveProvenance.textContent = moveForProvenance
    ? `Provenance: ${moveForProvenance.provenance.applicationId} / ${moveForProvenance.provenance.structuralEdgeTypes} / ${moveForProvenance.provenance.structuralEdgeIds.join(", ")}. The route entry is local only.`
    : "No declared parallel move is available from this route position.";
  applyLegalMoveButton.disabled = selectedMove === undefined;
}

function renderMoveConsole(): void {
  if (!session) {
    return;
  }

  const inspected = session.selectedAnchorId === null ? undefined : nodesById.get(session.selectedAnchorId);
  const routePosition =
    session.modalRoute.currentAnchorId === null ? undefined : nodesById.get(session.modalRoute.currentAnchorId);
  moveInspectedAnchor.textContent = nodeLabel(inspected);
  moveRoutePosition.textContent = routePosition
    ? `${nodeLabel(routePosition)} / local route position`
    : "No active local route";
  startRouteButton.disabled = !legalMoveCatalog || !inspected;
  startRouteButton.textContent = routePosition ? "Start new route here" : "Start route here";
  resumeRouteButton.hidden = !routePosition || routePosition.state.stateId === session.selectedAnchorId;
  resumeRouteButton.disabled = !routePosition;
  clearRouteButton.disabled = !routePosition;

  renderLegalMoves();
  renderMoveTargetPreview(session.selectedLegalMoveId);
  renderRouteHistory();
  renderObjectives();
  syncReplayControls();

  if (!legalMoveCatalog) {
    setMoveStatus(
      legalMoveCatalogNotice ?? "The legal-move catalog is unavailable for this projection.",
      "unavailable",
    );
  } else if (!routePosition) {
    setMoveStatus("Inspect an anchor, then start a local route to reveal its declared parallel moves.", "notice");
  } else if (session.selectedAnchorId !== routePosition.state.stateId) {
    setMoveStatus(
      "The inspected anchor cannot receive a move while the active local route is elsewhere. Resume or start a new route.",
      "error",
    );
  } else if (session.selectedLegalMoveId) {
    setMoveStatus("The selected parallel move is ready to apply locally.", "ready");
  } else {
    setMoveStatus("Source-backed parallel R/L moves are available from this route position.", "ready");
  }
}

function provenanceParameterName(queryId: ProvenanceQueryId): string {
  if (queryId === "rule_explanation") return "ruleId";
  if (queryId === "legal_move_context") return "snapshotId";
  return "logicalId";
}

function renderProvenanceItems(items: string[]): void {
  provenanceResults.replaceChildren(
    ...items.map((text) => {
      const item = document.createElement("li");
      item.textContent = text;
      return item;
    }),
  );
}

function formatProvenanceResponse(queryId: ProvenanceQueryId, response: NamedQueryResponse): string[] {
  if (queryId === "provenance_path") {
    const data = response.data as { mode: "tabular"; rows: ProvenancePathRow[] };
    const steps = provenancePathSteps(data.rows);
    return steps.map(
      (step) =>
        `${step.sourceIdentity} → ${step.targetIdentity} / ${step.relationship} / depth ${step.depth} / ${step.authorityStatus}`,
    );
  }
  if (queryId === "rule_explanation") {
    const data = response.data as RuleExplanation;
    const value = data.value;
    if (!value) return [];
    return [
      `Rule ${value.ruleId} / scope ${value.ruleScope}`,
      `Admission status: ${value.admissionStatus} / active: ${String(value.active)}`,
      `Output aspect: ${value.outputAspectLogicalId ?? "none"}`,
      `Provenance: ${value.provenanceLogicalIds.join(", ") || "none"}`,
    ];
  }
  const data = response.data as LegalMoveContext;
  return data.rows.map(
    (row) =>
      `${row.operationId} / ${row.executionAuthority} / contextualOnly ${String(row.contextualOnly)} / ${row.moveSha256.slice(0, 12)}…`,
  );
}

async function runProvenanceQuery(): Promise<void> {
  const queryId = provenanceQuery.value;
  if (!isProvenanceQueryId(queryId)) {
    renderProvenanceItems(["Only the three bounded named-query contracts are permitted."]);
    provenanceStatus.dataset.state = "invalid";
    provenanceStatus.textContent = `Unsupported query contract: ${queryId}`;
    return;
  }
  const identifier = provenanceIdentifier.value.trim();
  const parameters: Record<string, unknown> = { [provenanceParameterName(queryId)]: identifier };
  try {
    const response = await fetchNamedQuery(queryId, parameters);
    const items = formatProvenanceResponse(queryId, response);
    if (items.length === 0) {
      renderProvenanceItems(["No provenance path is available for this logical identifier."]);
      provenanceStatus.dataset.state = "empty";
      provenanceStatus.textContent = "No evidence path is available; nothing is inferred.";
      return;
    }
    renderProvenanceItems(items);
    provenanceStatus.dataset.state = "success";
    provenanceStatus.textContent =
      `Ordered evidence path / ${response.queryId} / projection ${response.projectionFingerprint.slice(0, 12)}…`;
  } catch (error) {
    renderProvenanceItems([]);
    const detail = error instanceof Error ? error.message : "Unknown provenance query error";
    provenanceStatus.dataset.state =
      error instanceof ProvenanceCompatibilityError
        ? "incompatible"
        : error instanceof ProvenanceExplainError
          ? "invalid"
          : "unavailable";
    provenanceStatus.textContent = `Provenance query failed: ${detail}`;
  }
}

function factLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (character) => character.toUpperCase());
}

function renderObservationFacts(container: HTMLElement, observation: ObservationView): void {
  const facts = document.createElement("dl");
  facts.className = "field-derivation-facts";
  for (const [key, value] of Object.entries(observation.facts)) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    term.textContent = factLabel(key);
    const description = document.createElement("dd");
    description.textContent = JSON.stringify(value).replace(/"/g, "");
    row.append(term, description);
    facts.append(row);
  }
  container.append(facts);
}

function renderFieldDerivation(): void {
  fieldDerivationAuthorityNote.textContent = FIELD_DERIVATION_BUNDLE.authorityNote;
  fieldDerivationList.replaceChildren(
    ...observationViews().map((observation) => {
      const card = document.createElement("article");
      card.className = "field-derivation-card";
      card.dataset.observation = observation.id;
      card.dataset.verdict = observation.verdict;

      const heading = document.createElement("div");
      heading.className = "field-derivation-card-heading";
      const title = document.createElement("h3");
      title.textContent = `${observation.id} / ${observation.title}`;
      const badge = document.createElement("span");
      badge.className = "verdict-badge";
      badge.dataset.verdict = observation.verdict;
      badge.textContent = observation.verdictLabel;
      const authority = document.createElement("span");
      authority.className = "authority-label";
      authority.textContent = observation.authorityLabel;
      heading.append(title, badge, authority);

      const provenance = document.createElement("p");
      provenance.className = "field-derivation-provenance";
      provenance.textContent =
        `Source: ${observation.sourceArtifact} / Receipt: ${observation.receiptArtifact} (${observation.receiptChecks} checks)`;

      card.append(heading, provenance);
      renderObservationFacts(card, observation);
      return card;
    }),
  );
}

function appendSelectOptions(select: HTMLSelectElement, values: Array<string | null>): void {
  select.replaceChildren();
  const all = document.createElement("option");
  all.value = "";
  all.textContent = "All";
  select.append(all);
  for (const value of [...new Set(values.filter((value): value is string => value !== null))].sort()) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  }
}

function renderTaxonomyInspector(record: TaxonomyRecord | null): void {
  selectedTaxonomyRecord = record;
  if (!record) {
    taxonomyInspector.textContent = "No source-backed record is available for this ID. No nearby record is substituted.";
    return;
  }
  renderTaxonomyExplanation(taxonomyInspector, explainTaxonomyRecord(record.stateId, taxonomyView.model, taxonomyDataset, taxonomyContext));
  setTemporalSelectedMask(record.stateId);
}

function taxonomyFilter(): TaxonomyFilter {
  return {
    ...(taxonomyRole.value ? { role: taxonomyRole.value } : {}),
    ...(taxonomyTier.value ? { tier: taxonomyTier.value } : {}),
    ...(taxonomyForte.value ? { forte: taxonomyForte.value } : {}),
    ...(taxonomyOfficeStatus.value ? { officeStatus: taxonomyOfficeStatus.value as "available" | "withheld" } : {}),
    ...(taxonomyAuthority.value ? { authority: taxonomyAuthority.value as "canonical_release" } : {}),
  };
}

function renderTaxonomyRecords(): void {
  const model = taxonomyView.model;
  const records = model ? filterTaxonomyRecords(taxonomyFilter(), model) : [];
  taxonomyStatus.textContent = model ? `${records.length} / ${model.recordCount} canonical records / source order / ${model.authorityBoundary}` : `${taxonomyView.state} / ${taxonomyView.notice}`;
  taxonomyRecordList.replaceChildren(
    ...records.map((record) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "taxonomy-record";
      button.dataset.taxonomyStateId = String(record.stateId);
      button.setAttribute("aria-pressed", String(selectedTaxonomyRecord?.stateId === record.stateId));
      button.textContent = `${record.stateId} / ${record.name} / ${record.role} / ${record.tier ?? "tier withheld"} / ${record.office ?? "office withheld"}`;
      button.addEventListener("click", () => {
        renderTaxonomyInspector(record);
        renderTaxonomyRecords();
      });
      return button;
    }),
  );
}

function renderDTierRecord(record: DTierViewRecord): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "taxonomy-record";
  button.dataset.taxonomyStateId = String(record.identity.stateId);
  const fifth = record.fifthSpace;
  button.textContent = fifth
    ? `${record.ordinal}. ${record.identity.name} / ${record.identity.tier} / span ${fifth.fifthSpan} / fifth positions ${fifth.fifthPositions.join(",")}`
    : `${record.ordinal}. ${record.identity.name} / ${record.identity.tier} / fifth-space unavailable`;
  button.addEventListener("click", () => renderTaxonomyInspector(record.identity));
  return button;
}

async function initializeTaxonomyExplorer(): Promise<void> {
  renderTaxonomyRecords();
  dTierTaxonomyStatus.textContent = "loading / fifth-space values unavailable";
  try {
    const input = await import("./generated/taxonomy-read-model.v1.json?raw");
    try { taxonomyView = taxonomyReadModelView(JSON.parse(input.default)); }
    catch { taxonomyView = taxonomyReadModelView({}); }
  } catch { taxonomyView = taxonomyReadModelView(null); }
  const model = taxonomyView.model;
  taxonomyAuthorityNote.textContent = model?.authorityNote ?? taxonomyView.notice;
  appendSelectOptions(taxonomyRole, model?.records.map((record) => record.role) ?? []);
  appendSelectOptions(taxonomyTier, model?.records.map((record) => record.tier) ?? []);
  appendSelectOptions(taxonomyForte, model?.records.map((record) => record.forte) ?? []);
  appendSelectOptions(taxonomyAuthority, model?.records.map((record) => record.authority) ?? []);
  renderTaxonomyRecords();
  if (!model) {
    dTierTaxonomyStatus.textContent = "unavailable / Canonical taxonomy unavailable; no substitute identities are shown.";
    renderTaxonomyInspector(null);
    return;
  }
  taxonomyDataset = "loading";
  const loading = dTierDatasetView(taxonomyDataset, model);
  dTierTaxonomyStatus.textContent = `${loading.state} / ${loading.notice}`;
  dTierTaxonomyList.replaceChildren(...loading.records.map(renderDTierRecord));
  try {
    const input = await import("./generated/d-tier-taxonomy-dataset.v1.json?raw");
    try { taxonomyDataset = JSON.parse(input.default); }
    catch { taxonomyDataset = {}; }
  } catch { taxonomyDataset = null; }
  const dTier = model ? dTierDatasetView(taxonomyDataset, model) : { state: "unavailable", verdict: null, notice: "Canonical taxonomy unavailable; no substitute identities are shown.", records: [] };
  dTierTaxonomyStatus.textContent = `${dTier.state} / ${dTier.verdict ?? "no research verdict"} / ${dTier.notice}`;
  dTierTaxonomyList.replaceChildren(...dTier.records.map(renderDTierRecord));
  if (selectedTaxonomyRecord) renderTaxonomyInspector(selectedTaxonomyRecord);
  try {
    const context = await fetch(taxonomySourceLink("canonical/fivefold-incubator/twin-hub-convergence-v0.json")!);
    if (!context.ok) throw new Error("Optional GOV-510 context unavailable");
    try { taxonomyContext = await context.json(); }
    catch { taxonomyContext = {}; }
  } catch { taxonomyContext = null; }
  if (selectedTaxonomyRecord) renderTaxonomyInspector(selectedTaxonomyRecord);
}

function photonicRecordEntry(record: PhotonicOverlayRecord): HTMLElement {
  const entry = document.createElement("article");
  entry.className = "photonic-entry";
  entry.dataset.stateId = String(record.stateId);
  entry.dataset.variant = record.variant;

  const heading = document.createElement("div");
  heading.className = "photonic-entry-heading";
  const title = document.createElement("h3");
  title.textContent = `${record.name} / ${record.office} / ${record.tier}`;
  const band = document.createElement("span");
  band.className = "photonic-band";
  band.textContent = `${record.variant} / ${record.forte}`;
  heading.append(title, band);

  const measurements = document.createElement("dl");
  measurements.className = "photonic-measurements";
  const rows: Array<[string, string]> = [
    ["Derived wavelength", `${record.derivedWavelengthNm.toFixed(4)} nm`],
    ["Spectral band", `${record.bandMetadata.numericBandNm[0].toFixed(2)} – ${record.bandMetadata.numericBandNm[1].toFixed(2)} nm`],
    ["Photonic compression", record.photonicCompression === null ? "null (variant A)" : record.photonicCompression.toFixed(6)],
    ["Channels", record.channels.join(" / ")],
    ["Hue", record.hue === null ? "none (forbidden for Variant A)" : record.hue.toFixed(2)],
    ["Rendering hint", record.bandMetadata.renderingHint],
  ];
  for (const [term, description] of rows) {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = term;
    const dd = document.createElement("dd");
    dd.textContent = description;
    row.append(dt, dd);
    measurements.append(row);
  }

  entry.append(heading, measurements);
  return entry;
}

function renderPhotonicOverlay(): void {
  const selected = photonicVariant.value;
  if (selected !== VARIANT_A && selected !== VARIANT_B) {
    photonicList.replaceChildren();
    photonicChannelStatus.dataset.state = "off";
    photonicChannelStatus.textContent = "Overlay off. Candidate evidence is never shown by default.";
    return;
  }
  const records = PHOTONIC_OVERLAY_BUNDLE.records
    .filter((record) => record.variant === selected)
    .slice()
    .sort((left, right) => left.tier.localeCompare(right.tier) || left.stateId - right.stateId);
  photonicList.replaceChildren(...records.map(photonicRecordEntry));
  const variantA = selected === VARIANT_A;
  photonicChannelStatus.dataset.state = variantA ? "variant-a" : "variant-b";
  photonicChannelStatus.textContent = variantA
    ? "Variant A active: luminance, grain, and pulse only — hue is forbidden and UV wavelengths stay invisible."
    : "Variant B active: in-hull wavelengths may modulate hue. Candidate evidence remains planning evidence.";
}

function initializeCourtControls(): void {
  courtControls.replaceChildren(
    ...COURT_POSITIONS.map((position) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "court-position-button";
      button.dataset.courtPosition = position.positionId;
      button.disabled = true;
      button.setAttribute("aria-pressed", "false");

      const id = document.createElement("span");
      id.textContent = position.positionId;
      const name = document.createElement("strong");
      name.textContent = position.scaleName;
      const mask = document.createElement("small");
      mask.textContent = String(position.pitchMask);
      button.append(id, name, mask);
      button.addEventListener("click", () => selectCourtPosition(position.positionId));
      courtButtons.set(position.positionId, button);
      return button;
    }),
  );
}

function renderCourtSurface(): void {
  if (!session) {
    return;
  }

  const court = courtPositionById(session.courtPresentationPosition);
  const adjacentPositions = COURT_POSITIONS.filter((position) =>
    isAdjacentCourtPosition(court.positionId, position.positionId),
  );
  courtRouteStatus.textContent = `${court.positionId} is active. Adjacent local presentation moves: ${adjacentPositions.map((position) => position.positionId).join(", ")}.`;
  courtCurrent.textContent = `${court.positionId} / ${court.scaleName} / ${court.emblem}`;
  courtStrategy.textContent = `Engagement: ${court.engagementLabel}. ${court.strategyEmphasis} (presentation).`;
  courtMask.textContent = `${court.pitchMask} / ${court.maskStringMsb}`;
  courtPitchClasses.textContent = formatPitchClasses(court.pitchClasses);
  courtRatio.textContent = formatCourtRatio(court.kappaCourt);
  courtMercury.textContent = court.mercuryEngineEmblem
    ? "Mercury C2 engine and ledger emblem is active. It is not a binary Court pole or toggle."
    : "Mercury is the C2 engine and ledger emblem, not a binary Court pole or toggle.";
  courtMercury.dataset.active = String(court.mercuryEngineEmblem);

  for (const position of COURT_POSITIONS) {
    const button = courtButtons.get(position.positionId);
    if (!button) {
      continue;
    }
    const selected = position.positionId === court.positionId;
    const adjacent = isAdjacentCourtPosition(court.positionId, position.positionId);
    button.disabled = !selected && !adjacent;
    button.classList.toggle("is-selected", selected);
    button.dataset.state = selected ? "current" : adjacent ? "available" : "unavailable";
    button.setAttribute("aria-pressed", String(selected));
    if (selected) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  }

  courtPoles.replaceChildren(
    ...COURT_POLE_ORDER.map((pole) => {
      const disposition = court.internalPoles.includes(pole) ? "Internal" : "External";
      const item = document.createElement("div");
      item.className = "court-pole";
      item.dataset.courtPole = pole;
      item.dataset.disposition = disposition.toLowerCase();
      const label = document.createElement("span");
      label.textContent = pole;
      const value = document.createElement("strong");
      value.textContent = disposition;
      item.append(label, value);
      return item;
    }),
  );
}

function updateAnchorUrl(anchorId: number | null): void {
  const next = buildAnchorShareUrl(anchorId, window.location.href);
  window.history.replaceState(null, "", next);
}

function clearCourtUrlState(): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("court")) {
    return;
  }
  url.searchParams.delete("court");
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

function selectAnchor(node: OrreryNode, selectionSource: "restore" | "user" = "restore"): void {
  if (!session) {
    return;
  }
  if (temporalAudioPlayer.isPlaying()) {
    temporalAudioPlayer.stop();
  }

  session = selectSessionAnchor(session, node.state.stateId);
  renderScenePresentation(node);

  for (const [stateId, button] of anchorButtons) {
    const isSelected = stateId === session.selectedAnchorId;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  }

  const office = node.resolution.office;
  inspectorHeading.textContent = node.state.name;
  selectedIdentity.textContent = `${node.state.nodeId} / ${node.state.tier} / ${node.state.forteFamily}`;
  selectedGovernor.textContent = office;
  selectedGovernor.style.color = GOVERNOR_META[office].color;
  selectedTier.textContent = `${node.state.tier} / ${TIER_META[node.state.tier].label}`;
  selectedWavelength.textContent = `${node.photonic.representativeWavelengthNm.toFixed(1)} nm`;
  selectedPhotonicCompression.textContent = node.photonic.photonicCompression.toFixed(3);
  selectedWeight.textContent = formatRatio(node.scopedHarmonicDescriptor.weightedProjection);
  selectedProfile.textContent = node.canonicalProfile.profileVersion;
  renderLandforms(node);
  renderEvidenceBlock(node);
  renderAudioPalette(audioEngine.select(node, session.courtPresentationPosition, selectionSource === "user"));
  setTemporalSelectedMask(node.state.stateId);
  // The engine stops any progression on node change; re-issue it for the new
  // anchor when the harmony toggle is still engaged.
  if (harmonyEnabled && audioEngine.snapshot().transport === "playing" && !audioEngine.snapshot().visualOnly) {
    startHarmonyProgression();
  }
  renderSessionHud();
  renderMoveConsole();
  updateAnchorUrl(node.state.stateId);
  setSessionNotice(saveSession(progressStorage, session));
}

function selectCourtPosition(courtPosition: CourtPosition): void {
  if (!session) {
    return;
  }
  if (session.courtPresentationPosition === courtPosition) {
    return;
  }
  if (temporalAudioPlayer.isPlaying()) {
    temporalAudioPlayer.stop();
  }

  try {
    session = selectSessionCourtPosition(session, courtPosition);
  } catch {
    courtRouteStatus.textContent = "That Court presentation move is unavailable. Use an adjacent position.";
    return;
  }
  updateCompletedObjectives();
  renderCourtSurface();
  renderSessionHud();
  renderMoveConsole();

  if (session.selectedAnchorId !== null) {
    const selectedNode = nodesById.get(session.selectedAnchorId);
    if (selectedNode) {
      renderAudioPalette(audioEngine.select(selectedNode, session.courtPresentationPosition, true));
      renderScenePresentation(selectedNode);
    }
  }

  setSessionNotice(saveSession(progressStorage, session));
}

function startRouteAtInspectedAnchor(): void {
  if (!session || !legalMoveCatalog || session.selectedAnchorId === null) {
    return;
  }

  const source = nodesById.get(session.selectedAnchorId);
  if (!source) {
    setMoveStatus("The inspected anchor is unavailable in the live projection.", "error");
    return;
  }

  session = startSessionRoute(session, source.state.stateId);
  renderSessionHud();
  renderMoveConsole();
  const storageNotice = saveSession(progressStorage, session);
  setSessionNotice(storageNotice);
  setMoveStatus(
    storageNotice
      ? `Started a local route at ${source.state.name}. ${storageNotice}`
      : `Started a local route at ${source.state.name}. Select a declared parallel move.`,
    "ready",
  );
}

function resumeRouteInspection(): void {
  if (!session || session.modalRoute.currentAnchorId === null) {
    return;
  }

  const routeNode = nodesById.get(session.modalRoute.currentAnchorId);
  if (!routeNode) {
    setMoveStatus("The active local route position is unavailable in the live projection.", "error");
    return;
  }
  selectAnchor(routeNode);
  setMoveStatus("Resumed the active local route position.", "ready");
}

function clearRoute(): void {
  if (!session) {
    return;
  }

  session = clearSessionRoute(session);
  renderSessionHud();
  renderMoveConsole();
  const storageNotice = saveSession(progressStorage, session);
  setSessionNotice(storageNotice);
  setMoveStatus(
    storageNotice ? `The local route was cleared. ${storageNotice}` : "The local route was cleared.",
    "notice",
  );
}

function selectLegalMove(move: LegalMove): void {
  if (!session) {
    return;
  }

  const result = selectSessionLegalMove(session, move, legalMoveCatalog?.movesById ?? new Map());
  if (result.kind === "invalid") {
    setMoveStatus(result.message, "error");
    return;
  }

  session = result.session;
  renderMoveConsole();
  const storageNotice = saveSession(progressStorage, session);
  setSessionNotice(storageNotice);
  setMoveStatus(
    storageNotice ? `Selected ${move.operatorId}. ${storageNotice}` : `Selected ${move.operatorId}; apply it to record the local route step.`,
    "ready",
  );
}

function applySelectedLegalMove(): void {
  if (!session || !legalMoveCatalog) {
    return;
  }

  const result = applySessionLegalMove(session, legalMoveCatalog.movesById);
  if (result.kind === "invalid") {
    setMoveStatus(result.message, "error");
    return;
  }

  const target = nodesById.get(result.move.targetId);
  if (!target) {
    setMoveStatus("The declared move target is unavailable in the live projection.", "error");
    return;
  }

  session = result.session;
  updateCompletedObjectives();
  selectAnchor(target, "user");
  const appliedOperatorId = result.move.id.split(":")[0] ?? "move";
  setMoveStatus(
    `Applied ${appliedOperatorId} locally: ${nodeLabel(nodesById.get(result.move.sourceId))} -> ${target.state.name}.`,
    "ready",
  );
}

function renderAnchorIndex(nodes: OrreryNode[]): void {
  anchorButtons.clear();
  anchorList.replaceChildren();

  for (const currentTier of TIERS) {
    const group = document.createElement("section");
    group.className = "tier-group";

    const heading = document.createElement("div");
    heading.className = "tier-heading";
    const title = document.createElement("h3");
    title.textContent = `${currentTier} / ${TIER_META[currentTier].label}`;
    const shape = document.createElement("span");
    shape.textContent = TIER_META[currentTier].shape;
    heading.append(title, shape);

    const entries = document.createElement("div");
    entries.className = "tier-entries";
    for (const node of nodes.filter((item) => item.state.tier === currentTier)) {
      const button = document.createElement("button");
      const office = node.resolution.office;
      button.type = "button";
      button.className = "anchor-button";
      button.dataset.stateId = String(node.state.stateId);
      button.style.setProperty("--office-color", GOVERNOR_META[office].color);
      button.setAttribute("aria-pressed", "false");
      const officeLabel = document.createElement("span");
      officeLabel.textContent = GOVERNOR_META[office].shortLabel;
      const name = document.createElement("strong");
      name.textContent = node.state.name;
      const stateId = document.createElement("small");
      stateId.textContent = String(node.state.stateId);
      button.append(officeLabel, name, stateId);
      button.addEventListener("click", () => selectAnchor(node, "user"));
      anchorButtons.set(node.state.stateId, button);
      entries.append(button);
    }

    group.append(heading, entries);
    anchorList.append(group);
  }
}

async function start(): Promise<void> {
  let response: Awaited<ReturnType<typeof fetchNodes>>;

  try {
    response = await fetchNodes();
  } catch (error) {
    if (error instanceof ProjectionCompatibilityError) {
      showProjectionIncompatible(error);
    } else {
      showProjectionUnavailable(error);
    }
    return;
  }

  const { nodes } = response;
  profileRegistryReleaseId = response.profileRegistryReleaseId;
  renderAudioState(audioEngine.snapshot());
  nodesById = new Map(nodes.map((node) => [node.state.stateId, node]));
  const validAnchorIds = new Set(nodesById.keys());
  try {
    legalMoveCatalog = createLegalMoveCatalogIndex(response);
    legalMoveCatalogNotice = undefined;
  } catch (error) {
    legalMoveCatalog = undefined;
    const detail = error instanceof Error ? error.message : "Unknown legal-move catalog compatibility error";
    legalMoveCatalogNotice = `Legal moves are unavailable: ${detail}`;
  }
  try {
    evidenceRecords = createEvidenceBundleIndex(
      response,
      EVIDENCE_BUNDLE,
      LEGAL_MOVE_CATALOG.catalogFingerprint,
    );
    evidenceBundleNotice = undefined;
  } catch (error) {
    evidenceRecords = undefined;
    if (error instanceof EvidenceBundleCompatibilityError) {
      evidenceBundleNotice = `Evidence bundle unavailable: ${error.message}`;
    } else {
      const detail = error instanceof Error ? error.message : "Unknown evidence-bundle compatibility error";
      evidenceBundleNotice = `Evidence bundle unavailable: ${detail}`;
    }
  }
  progressStorage = browserStorage();
  audioEngine.setVoicingMode(loadVoicingMode(progressStorage));
  audioVoicingSelect.value = audioEngine.currentVoicingMode();
  harmonySize.value = String(loadHarmonySize(progressStorage));
  const sessionSource = sourceFromResponse(response, catalogIdentity(LEGAL_MOVE_CATALOG));
  const loadedSession = loadSession(
    progressStorage,
    sessionSource,
    validAnchorIds,
    legalMoveCatalog?.movesById ?? new Map(),
    localObjectiveIds,
  );
  session = loadedSession.session ?? createSession(sessionSource);
  const urlSelection = parseUrlAnchorSelection(window.location.search, validAnchorIds);
  clearCourtUrlState();

  renderAnchorIndex(nodes);
  setupHelpTooltips();

  sceneCount.textContent = `${nodes.length} / ${response.nodeCount} anchors`;
  indexCount.textContent = String(nodes.length).padStart(2, "0");
  setApiHealth(`Live projection / ${response.schemaVersion}`, "ready");
  clearInspector();
  clearScenePresentation();
  renderSceneQuality();
  renderSessionHud();
  renderMoveConsole();
  renderCourtSurface();
  renderFieldDerivation();
  photonicDisclaimer.textContent = OVERLAY_DISCLAIMER;
  renderPhotonicOverlay();
  showOnboardingIfNeeded();

  if (supportsWebGl()) {
    try {
      scene = createOrreryScene({
        canvas,
        labelRoot,
        nodes,
        initialQuality: selectedSceneQuality(),
        onSelect: (node) => selectAnchor(node, "user"),
      });
      renderSceneQuality();
      sceneMessage.hidden = true;
    } catch {
      showWebGlFallback();
    }
  } else {
    showWebGlFallback();
  }

  if (urlSelection.kind === "selected") {
    const node = nodesById.get(urlSelection.anchorId);
    if (node) {
      selectAnchor(node);
    }
    if (loadedSession.notice) {
      setSessionNotice(loadedSession.notice);
    }
    return;
  }

  if (urlSelection.kind === "invalid") {
    session = clearSessionSelection(session);
    renderSessionHud();
    renderMoveConsole();
    const storageNotice = saveSession(progressStorage, session);
    const invalidLinkNotice = `${urlSelection.message} Clear the link selection to choose an anchor.`;
    const resetAndLinkNotice = loadedSession.notice
      ? `${loadedSession.notice} ${invalidLinkNotice}`
      : invalidLinkNotice;
    setSessionNotice(
      storageNotice ? `${resetAndLinkNotice} ${storageNotice}` : resetAndLinkNotice,
      "clear-link",
    );
    return;
  }

  if (session.selectedAnchorId !== null) {
    const node = nodesById.get(session.selectedAnchorId);
    if (node) {
      selectAnchor(node);
    }
  }

  if (loadedSession.notice) {
    setSessionNotice(loadedSession.notice);
  }
}

clearLinkSelectionButton.addEventListener("click", () => {
  if (!session) {
    return;
  }

  session = clearSessionSelection(session);
  if (temporalAudioPlayer.isPlaying()) {
    temporalAudioPlayer.stop();
  }
  temporalSelectedMask = null;
  temporalLastSchedule = null;
  audioEngine.clearSelection();
  harmonyEnabled = false;
  renderHarmonyReadout([]);
  renderTemporalObservatoryReadout();
  syncTemporalControls();
  updateAnchorUrl(null);
  clearInspector();
  clearScenePresentation();
  renderSessionHud();
  renderMoveConsole();
  for (const button of anchorButtons.values()) {
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  }
  const storageNotice = saveSession(progressStorage, session);
  setSessionNotice(
    storageNotice ? `Link selection cleared. ${storageNotice}` : "Link selection cleared. Choose an anchor.",
  );
  anchorList.querySelector<HTMLButtonElement>(".anchor-button")?.focus();
});

reloadProjectionButton.addEventListener("click", () => window.location.reload());
copyAnchorLinkButton.addEventListener("click", () => void copyAnchorLink());
shareAnchorLinkButton.addEventListener("click", () => void shareAnchorLink());
resetOrreryButton.addEventListener("click", resetLocalOrrery);
onboardingDismissButton.addEventListener("click", dismissOnboarding);
onboardingStartLydianButton.addEventListener("click", () => {
  dismissOnboarding();
  const lydian = nodesById.get(2773);
  if (lydian) {
    selectAnchor(lydian, "user");
    lydianEntryButton()?.focus();
  } else {
    anchorList.querySelector<HTMLButtonElement>(".anchor-button")?.focus();
  }
  announceSession("Started at Lydian. Enable sound, change Court, then start a local route.");
});

function lydianEntryButton(): HTMLButtonElement | null {
  return anchorButtons.get(2773) ?? null;
}

startRouteButton.addEventListener("click", startRouteAtInspectedAnchor);
resumeRouteButton.addEventListener("click", resumeRouteInspection);
clearRouteButton.addEventListener("click", clearRoute);
applyLegalMoveButton.addEventListener("click", applySelectedLegalMove);
replayRouteButton.addEventListener("click", replayRouteSound);
replayQOrbitButton.addEventListener("click", replayQOrbitSound);
replayAndalusianButton.addEventListener("click", replayAndalusianSound);
replayGoldenPathButton.addEventListener("click", replayGoldenPathSound);
replayParallelMinorButton.addEventListener("click", replayParallelMinorSound);
replayDerivedPathButton.addEventListener("click", replayDerivedPathSound);
derivedPathResultSelect.addEventListener("change", replayDerivedPathOption);
derivedPathFromSelect.addEventListener("change", updateDerivedPathCoverage);
derivedPathToSelect.addEventListener("change", updateDerivedPathCoverage);

audioEnableButton.addEventListener("click", () => {
  if (profileRegistryReleaseId) {
    void audioEngine.enable(profileRegistryReleaseId);
  }
});

audioPauseButton.addEventListener("click", () => {
  if (audioEngine.snapshot().transport === "playing") {
    void audioEngine.pause();
  } else if (profileRegistryReleaseId) {
    void audioEngine.enable(profileRegistryReleaseId);
  }
});

audioMuteButton.addEventListener("click", () => {
  audioEngine.setMuted(!audioEngine.snapshot().muted);
});

audioVolume.addEventListener("input", () => {
  audioEngine.setVolume(Number(audioVolume.value));
});

audioVisualOnly.addEventListener("change", () => {
  audioEngine.setVisualOnly(audioVisualOnly.checked);
});

audioVoicingSelect.addEventListener("change", () => {
  const value = audioVoicingSelect.value;
  if (!isAudioVoicingMode(value)) {
    return;
  }
  const selection = audioEngine.setVoicingMode(value);
  saveVoicingMode(progressStorage, value);
  if (selection) {
    renderAudioPalette(selection);
  }
});

harmonySize.addEventListener("change", () => {
  const size = selectedHarmonySize();
  saveHarmonySize(progressStorage, size);
  if (harmonyEnabled && audioEngine.snapshot().progression) {
    startHarmonyProgression();
    announceSession(`Intra-node harmony switched to ${size === 2 ? "dyads" : size === 3 ? "trichords" : "tetrachords"}.`);
  }
});

harmonyToggle.addEventListener("click", () => {
  if (audioEngine.snapshot().progression || harmonyEnabled) {
    stopHarmonyProgression("Intra-node progression stopped.");
    return;
  }
  startHarmonyProgression();
  announceSession(
    audioEngine.snapshot().progression
      ? "Intra-node progression started. Chord amplitude follows Chaldean degree gravity."
      : "Progression unavailable — select an anchor with sound playing.",
  );
});

harmonyReseed.addEventListener("click", () => {
  if (!audioEngine.snapshot().progression) {
    return;
  }
  const seed = (Date.now() % 0x7fff_ffff) + 1;
  startHarmonyProgression(seed);
  announceSession("Intra-node progression reseeded.");
});

initializeCourtControls();
initializeTaxonomyExplorer();
initializeTemporalObservatory();
populateDerivedPathSelectors();
syncReplayControls();
audioEngine.subscribe(renderAudioState);
provenanceRun.addEventListener("click", () => void runProvenanceQuery());
photonicVariant.addEventListener("change", renderPhotonicOverlay);
for (const control of [taxonomyRole, taxonomyTier, taxonomyForte, taxonomyOfficeStatus, taxonomyAuthority]) {
  control.addEventListener("change", renderTaxonomyRecords);
}
taxonomyStateId.addEventListener("change", () => {
  const value = taxonomyStateId.value.trim();
  renderTaxonomyInspector(value === "" || !taxonomyView.model ? null : taxonomyRecordById(Number(value), taxonomyView.model));
  renderTaxonomyRecords();
});
temporalStateSelect.addEventListener("change", () => {
  const value = temporalStateSelect.value;
  if (value === "") {
    temporalSelectedMask = null;
    temporalLastSchedule = null;
    renderTemporalObservatoryReadout();
    syncTemporalControls();
    return;
  }
  setTemporalSelectedMask(Number(value));
});
temporalPhaseSelect.addEventListener("change", () => {
  renderTemporalObservatoryReadout();
  syncTemporalControls();
});
temporalKSelect.addEventListener("change", () => {
  renderTemporalObservatoryReadout();
  syncTemporalControls();
});
temporalBenchmarkSelect.addEventListener("change", () => {
  if (!temporalBundle) return;
  const key = temporalBenchmarkSelect.value as TemporalBenchmarkKey;
  const entry = temporalBundle.benchmarks[key];
  if (!entry) return;
  temporalLastSchedule = entry.schedule;
  temporalLastScheduleName = `l42-benchmark-${key}`;
  temporalPlaybackStatus.textContent = `Benchmark ready: ${key} (${entry.label}, ${entry.schedule.bars.length} bars, ${entry.schedule.microSteps.length} steps).`;
  syncTemporalControls();
});
temporalPlayButton.addEventListener("click", playSelectedTemporalGroove);
temporalStopButton.addEventListener("click", () => stopTemporalPlayback("Governed groove stopped."));
temporalReplayRouteButton.addEventListener("click", replayGovernedRoute);
temporalPlayBenchmarkButton.addEventListener("click", playTemporalBenchmark);
temporalExportMidiButton.addEventListener("click", exportTemporalMidi);
sceneQualityMode.addEventListener("change", () => {
  renderSceneQuality();
});
window.addEventListener("resize", () => {
  if (sceneQualityMode.value === "auto") {
    renderSceneQuality();
  }
});
window.addEventListener("pagehide", () => {
  scene?.dispose();
  temporalAudioPlayer.dispose();
  audioEngine.dispose();
  sharedAudio.reset();
});

void start();
