import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { walkFiles } from "./manifest-utils.mjs";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(scriptDirectory, "..");

const RECEIPT_PATH = "qa/integrated-release-validation.json";
const OUTPUT_PATH = "qa/validation-prose-consistency.json";
const SCHEMA_VERSION = "seven-governors.validation-prose-consistency.v2";

const SCOPE_LABEL = ["docs/**/*.md", "orrery/*.md", "scrum/**/*.md", "README.md"];

const WATCHED_LITERALS = [440, 441];

const COUNT_UNIT_PATTERNS = [
  {
    unit: "checks",
    patterns: [
      /(\d{2,})\s*(?:\/\s*\d{2,})?\s*checks?\b/gi,
      /(\d{2,})\s+passing\s+checks?\b/gi,
      /\bpass(?:es|ed)?\s+(\d{2,})\s+checks?\b/gi,
      /\bchecks?\s*(?:passed|passing|total|count)?\s*(?:of|:|=)?\s+(\d{2,})\b/gi,
    ],
  },
  {
    unit: "validations",
    patterns: [/(\d{2,})\s+validations?\b/gi],
  },
  {
    unit: "tests",
    patterns: [
      /(\d{2,})\s+tests?\b/gi,
      /\btests?\s*(?:passed|passing|total|count)?\s*(?:of|:|=)?\s+(\d{2,})\b/gi,
    ],
  },
];

const AUDIO_MARKERS = /\b(?:Hz|A4|A440|MIDI|12-TET)\b/i;
const LINE_REFERENCE = /[A-Za-z0-9_.\-/]+\.[A-Za-z0-9]+:\d+/;
const REGISTRY_MARKERS =
  /\b(?:entr(?:y|ies)|records?|items?|anchors?|states?|operators?|famil(?:y|ies)|classes?|nodes?|edges?|files?|rows?)\b/i;
const HISTORICAL_MARKERS =
  /\b(?:historical|planning[ -]?(?:prose|evidence)?|sign[ -]?off|prior release|earlier|previously|planning baseline)\b/i;
const SCOPED_MARKERS =
  /\b(?:GOV-\d+|CRT-\d+|ORR-\d+|NET-\d+|EPIC-\d+|qa\/[^\s|]+\.json|validator|sub-validator)\b/i;
const VERSION_TOKEN = /\b\d+\.\d+(?:\.\d+)?(?:-dev)?\b/g;
const FINGERPRINT_LITERAL = /\b[a-f0-9]{64}\b/g;
const FINGERPRINT_BINDING_MARKERS = /\b(?:sha-?256|fingerprint|manifest|receipt|historical)\b|(?:canonical|qa)\//i;

// sanctioned by planning seat, MVP3-L19-AUTH1-STOP-ADJUDICATION-1 and
// ADJ-PLANNING-SEAT-20261101-PROSE-M4M5; adjudicated byte-identical historical records.
// Each sanction binds fixed-point, receipt, and evidence fingerprints as historical
// prose only. It is not an endorsement, claim, or evidence amendment. The file bytes
// are frozen; any byte change voids the sanction.
const SANCTIONED_FINGERPRINT_RECORDS = [
  {
    // MVP3-L19-AUTH1-STOP-ADJUDICATION-1 / MVP3-CLOSING-ADJUDICATION-1
    path: "scrum/plan/mvp3-sprint-closing-report.md",
    sha256: "8afa9911093e307bb43bf32da70945b5cbdfcc91f0efb69ac56088a3a75d5463",
  },
  {
    // ADJ-PLANNING-SEAT-20261101-PROSE-M4M5
    path: "scrum/plan/mvp4-sprint-closing-report.md",
    sha256: "3985643155fc6e8bfcbeae10fb77afa4318fa54e5d34126b809d22cc3e770fe3",
  },
  {
    // ADJ-PLANNING-SEAT-20261101-PROSE-M4M5
    path: "scrum/plan/mvp5-sprint-closing-report.md",
    sha256: "c22e1b734a7429635992c0701f003c70b7ab3f54e1a69d8c64bd28d348fa8c57",
  },
  {
    // ADJ-PLANNING-SEAT-20261102-PROSE-M5_5
    path: "scrum/plan/mvp5-5-sprint-closing-report.md",
    sha256: "8d6fac210731f4a5ad70d7d174abe4314c2f20d0a5d6b3af67b9bcfed39bc02e",
  },
  {
    // ADJ-PLANNING-SEAT-20261107-L28
    path: "scrum/plan/mvp8-pentatonic-q-sprint-closing-report.md",
    sha256: "98fada847e4c7125b57173fa0eaf8e15155eecbdac267b4df15d7edd4e570ff2",
  },
  {
    // ADJ-PLANNING-SEAT-20261107-L28
    path: "scrum/plan/mvp8-1-stem-calibration-closing-report.md",
    sha256: "5290942c238f53e5cbc72ccb0faddb8861c77774980f6700c9dfd558de77eabd",
  },
  {
    // ADJ-PLANNING-SEAT-20261107-L28
    path: "scrum/plan/mvp8-1b-metric-fix-closing-report.md",
    sha256: "b460b315952de7c58742ddfed69505e9b82f75ea22e6f1d8c2c9b0311759254b",
  },
  {
    // ADJ-PLANNING-SEAT-20261108-L29
    path: "scrum/plan/mvp8-2-obs-ledger-closing-report.md",
    sha256: "8168ea29a42a406fa877f34bd540db683cfefe74441d230bb23ac44ea46645c2",
  },
  {
    // ADJ-PLANNING-SEAT-20261108-L29
    path: "scrum/plan/mvp8-2b-scope-closing-report.md",
    sha256: "f1a796cbdfb9dbb7e3b4d632f3e94fe678a7e914db607e8e620f1c92425ce101",
  },
  {
    // ADJ-PLANNING-SEAT-20261201-PROSE-L36: frozen L36 closing report; the six
    // patch and WAV digests are bound as historical evidence only. Bytes frozen.
    path: "scrum/plan/mvp8-7-kernel-melody-closing-report.md",
    sha256: "a4505b9728d5e52c2c23ed8422d5230aafa42fa449ad7f5a7a3e37573e0b3f6d",
  },
  {
    // ADJ-PLANNING-SEAT-20261201-PROSE-L36: frozen L36 directive; the wrapped
    // ledger hash and the four K3 WAV digests are bound as historical evidence
    // only. Bytes frozen.
    path: "scrum/plan/mvp8-7-kernel-melody-dir-1.md",
    sha256: "21b0c60e9c489fe744b32140fc17fa0150a487ac9b93437b11fef4a147db1041",
  },
];

// ADJ-PLANNING-SEAT-20261102-PROSE-M5_5: the MVP5.5 orbit spectral catalog is
// a scoped analysis reference. Its exact check totals and Hz centroid tables are
// bound as historical analysis values, not release-closure claims. The bytes are
// frozen; any byte change voids the sanction.
const SANCTIONED_DOCUMENT_RECORDS = [
  {
    path: "docs/analysis/ORBIT_SPECTRAL_CATALOG.md",
    sha256: "1e14fb78bdb3914a0188d79dcee288377941bba04c6f79e5721f0e803d22da29",
  },
];

function readText(relativePath) {
  return fs.readFile(path.join(packageRoot, relativePath), "utf8");
}

function normalizeVersion(value) {
  return String(value).toLowerCase().replace(/^v/, "").replace(/-dev$/, "");
}

function versionTokens(text) {
  return [...text.matchAll(VERSION_TOKEN)].map((match) => match[0]);
}

function isCurrentVersion(token, currentVersion) {
  return normalizeVersion(token) === normalizeVersion(currentVersion);
}

function hasHistoricalQualifier(context, currentVersion) {
  if (HISTORICAL_MARKERS.test(context)) return true;
  return versionTokens(context).some((token) => !isCurrentVersion(token, currentVersion));
}

function exemptionReason(line) {
  if (AUDIO_MARKERS.test(line)) return "audio_tuning";
  if (LINE_REFERENCE.test(line)) return "line_reference";
  if (REGISTRY_MARKERS.test(line)) return "registry_cardinality";
  return null;
}

async function collectScopeFiles() {
  const files = [];
  for (const absolutePath of await walkFiles(path.join(packageRoot, "docs"), {
    excluded: new Set(),
  })) {
    if (absolutePath.endsWith(".md")) files.push(absolutePath);
  }
  const orreryDir = path.join(packageRoot, "orrery");
  for (const entry of await fs.readdir(orreryDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(path.join(orreryDir, entry.name));
    }
  }
  for (const absolutePath of await walkFiles(path.join(packageRoot, "scrum"), {
    excluded: new Set(),
  })) {
    if (absolutePath.endsWith(".md")) files.push(absolutePath);
  }
  files.push(path.join(packageRoot, "README.md"));
  return files.sort();
}

async function main() {
  let receipt;
  try {
    receipt = JSON.parse(await readText(RECEIPT_PATH));
  } catch (error) {
    const report = {
      schemaVersion: SCHEMA_VERSION,
      verdict: "FAIL",
      releaseId: null,
      authoritativeChecksPassed: null,
      error: `unable to read ${RECEIPT_PATH}: ${String(error.message ?? error)}`,
    };
    await fs.writeFile(
      path.join(packageRoot, OUTPUT_PATH),
      `${JSON.stringify(report, null, 2)}\n`,
    );
    console.error(report.error);
    process.exitCode = 1;
    return;
  }

  const authoritativeTotal = receipt.checksPassed;
  if (typeof authoritativeTotal !== "number") {
    const report = {
      schemaVersion: SCHEMA_VERSION,
      verdict: "FAIL",
      releaseId: receipt.releaseId ?? null,
      authoritativeChecksPassed: null,
      error: `${RECEIPT_PATH} has no numeric checksPassed`,
    };
    await fs.writeFile(
      path.join(packageRoot, OUTPUT_PATH),
      `${JSON.stringify(report, null, 2)}\n`,
    );
    console.error(report.error);
    process.exitCode = 1;
    return;
  }

  const releaseId = receipt.releaseId ?? "unknown";
  const currentVersion = releaseId.replace(/^seven-governors-integrated-/, "");

  const claims = [];
  const exemptions = [];
  const watchedViolations = [];
  const scrumFingerprintLiterals = [];
  const scrumFingerprintViolations = [];
  const sanctionedFingerprintRecords = [];
  const sanctionedDocumentRecords = [];

  const files = await collectScopeFiles();

  for (const absolutePath of files) {
    const relativePath = absolutePath.slice(packageRoot.length + 1);
    const fileBytes = await fs.readFile(absolutePath);
    const text = fileBytes.toString("utf8");
    const fileSha256 = crypto.createHash("sha256").update(fileBytes).digest("hex");
    const sanctionedRecord = SANCTIONED_FINGERPRINT_RECORDS.find(
      (record) => record.path === relativePath && record.sha256 === fileSha256,
    );
    const sanctionedDocument = SANCTIONED_DOCUMENT_RECORDS.find(
      (record) => record.path === relativePath && record.sha256 === fileSha256,
    );
    let sanctionedFingerprintsBound = 0;
    const lines = text.split(/\r?\n/);

    const headings = [];
    let documentTitle = relativePath;
    for (let index = 0; index < lines.length; index += 1) {
      const headingMatch = lines[index].match(/^#{1,6}\s+(.*)$/);
      if (headingMatch) {
        const title = headingMatch[1].trim();
        headings.push({ index, title });
        if (documentTitle === relativePath && /^#\s/.test(lines[index])) {
          documentTitle = title;
        }
      }
    }
    const headingFor = (lineIndex) => {
      let nearest = "";
      for (const heading of headings) {
        if (heading.index <= lineIndex) nearest = heading.title;
        else break;
      }
      return nearest;
    };
    const isScrumProse = relativePath.startsWith("scrum/");
    const historicalScrumRecord =
      isScrumProse &&
      (lines.some((line) => /\*\*Status:\*\*.*\bDone\b/i.test(line)) ||
        relativePath.includes("pre-epic-"));

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      const line = lines[lineIndex];
      const heading = headingFor(lineIndex);
      const context = [line, heading, documentTitle, relativePath].join("\n");

      if (!isScrumProse) for (const { unit, patterns } of COUNT_UNIT_PATTERNS) {
        for (const pattern of patterns) {
          pattern.lastIndex = 0;
          let match;
          while ((match = pattern.exec(line)) !== null) {
            const number = Number.parseInt(match[1], 10);
            const claim = {
              file: relativePath,
              line: lineIndex + 1,
              number,
              unit,
              classification: null,
              qualifier: null,
            };
            if (number === authoritativeTotal) {
              claim.classification = "matches_current";
            } else if (hasHistoricalQualifier(context, currentVersion)) {
              claim.classification = "release_qualified";
              claim.qualifier =
                versionTokens(context).find((token) => !isCurrentVersion(token, currentVersion)) ??
                "historical";
            } else if (SCOPED_MARKERS.test(line)) {
              claim.classification = "scoped";
            } else if (sanctionedDocument !== undefined) {
              claim.classification = "sanctioned";
            } else {
              claim.classification = "violation";
            }
            claims.push(claim);
          }
        }
      }

      if (!isScrumProse) for (const literal of WATCHED_LITERALS) {
        const literalPattern = new RegExp(`\\b${literal}\\b`, "g");
        let match;
        while ((match = literalPattern.exec(line)) !== null) {
          const reason =
            exemptionReason(line) ??
            (sanctionedDocument !== undefined
              ? "sanctioned_catalog"
              : hasHistoricalQualifier(context, currentVersion)
                ? "release_qualified"
                : null);
          exemptions.push({
            file: relativePath,
            line: lineIndex + 1,
            literal,
            reason: reason ?? "unclassified",
          });
          if (reason === null) {
            watchedViolations.push({
              file: relativePath,
              line: lineIndex + 1,
              number: literal,
              unit: "watched_literal",
              classification: "violation",
              qualifier: null,
            });
          }
        }
      }

      if (isScrumProse) {
        let fingerprintMatch;
        while ((fingerprintMatch = FINGERPRINT_LITERAL.exec(line)) !== null) {
          const bindingContext = [line, heading, documentTitle].join("\n");
          const markerBound = historicalScrumRecord || FINGERPRINT_BINDING_MARKERS.test(bindingContext);
          const bound = markerBound || sanctionedRecord !== undefined;
          if (sanctionedRecord && !markerBound) sanctionedFingerprintsBound += 1;
          const item = {
            file: relativePath,
            line: lineIndex + 1,
            fingerprint: fingerprintMatch[0],
            classification: bound ? "bound" : "violation",
          };
          scrumFingerprintLiterals.push(item);
          if (!bound) scrumFingerprintViolations.push(item);
        }
        FINGERPRINT_LITERAL.lastIndex = 0;
      }
    }
    if (sanctionedRecord) {
      sanctionedFingerprintRecords.push({
        file: relativePath,
        path: sanctionedRecord.path,
        sha256: fileSha256,
        matched: true,
        fingerprintsBound: sanctionedFingerprintsBound,
      });
    }
    if (sanctionedDocument) {
      sanctionedDocumentRecords.push({
        file: relativePath,
        path: sanctionedDocument.path,
        sha256: fileSha256,
        matched: true,
      });
    }
  }

  const claimKey = (item) => `${item.file}:${item.line}:${item.number}:${item.unit}`;
  const dedupedClaims = [...new Map(claims.map((item) => [claimKey(item), item])).values()];

  const violations = [
    ...dedupedClaims.filter((item) => item.classification === "violation"),
    ...watchedViolations,
    ...scrumFingerprintViolations,
  ];

  const sortKey = (item) =>
    `${item.file}:${String(item.line).padStart(6, "0")}:${item.number ?? item.literal}`;
  dedupedClaims.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  exemptions.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  violations.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

  const verdict = violations.length === 0 ? "PASS" : "FAIL";

  const report = {
    schemaVersion: SCHEMA_VERSION,
    verdict,
    releaseId,
    authoritativeChecksPassed: authoritativeTotal,
    scope: SCOPE_LABEL,
    statistics: {
      filesScanned: files.length,
      claims: dedupedClaims.length,
      claimsMatchingCurrent: dedupedClaims.filter(
        (item) => item.classification === "matches_current",
      ).length,
      claimsReleaseQualified: dedupedClaims.filter(
        (item) => item.classification === "release_qualified",
      ).length,
      claimsScoped: dedupedClaims.filter((item) => item.classification === "scoped").length,
      claimsSanctioned: dedupedClaims.filter((item) => item.classification === "sanctioned").length,
      exemptions: exemptions.length,
      sanctionedDocumentRecords: sanctionedDocumentRecords.length,
      scrumFingerprintLiterals: scrumFingerprintLiterals.length,
      scrumFingerprintViolations: scrumFingerprintViolations.length,
      sanctionedFingerprintRecords: sanctionedFingerprintRecords.length,
      sanctionedFingerprintsBound: sanctionedFingerprintRecords.reduce(
        (total, item) => total + item.fingerprintsBound,
        0,
      ),
      violations: violations.length,
    },
    claims: dedupedClaims,
    exemptions,
    scrumFingerprintLiterals,
    sanctionedFingerprintRecords,
    sanctionedDocumentRecords,
    violations,
  };

  await fs.writeFile(
    path.join(packageRoot, OUTPUT_PATH),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(JSON.stringify({ verdict, authoritativeChecksPassed: authoritativeTotal, violations: violations.length }, null, 2));
  if (violations.length) process.exitCode = 1;
}

await main();
