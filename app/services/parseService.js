const DOC_PATTERNS = {
  om: ["offering memorandum", "offering memo", "om ", "investment highlights"],
  t12: ["t12", "trailing 12", "trailing twelve", "profit and loss", "p&l"],
  rentRoll: ["rent roll", "rentroll", "unit mix", "lease expiration", "tenant"],
};

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(`Failed reading ${file.name}`));
    reader.readAsText(file);
  });
}

function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed reading ${file.name}`));
    reader.readAsArrayBuffer(file);
  });
}

function detectDocTypesFromText(text) {
  const normalized = ` ${String(text || "").toLowerCase()} `;
  return {
    om: DOC_PATTERNS.om.some((token) => normalized.includes(token)),
    t12: DOC_PATTERNS.t12.some((token) => normalized.includes(token)),
    rentRoll: DOC_PATTERNS.rentRoll.some((token) => normalized.includes(token)),
  };
}

function mergeDetection(target, incoming, evidenceSource) {
  if (incoming.om) target.om.push(evidenceSource);
  if (incoming.t12) target.t12.push(evidenceSource);
  if (incoming.rentRoll) target.rentRoll.push(evidenceSource);
}

async function parseExcelFile(file, evidence, stats) {
  const xlsx = window.XLSX;
  if (!xlsx) {
    throw new Error("Excel parser library not loaded.");
  }

  const buffer = await readFileAsArrayBuffer(file);
  const workbook = xlsx.read(buffer, { type: "array" });

  for (const sheetName of workbook.SheetNames) {
    stats.excelSheetsScanned += 1;
    const sheet = workbook.Sheets[sheetName];
    const csvText = xlsx.utils.sheet_to_csv(sheet, { blankrows: false });
    const detection = detectDocTypesFromText(`${sheetName}\n${csvText}`);
    mergeDetection(evidence, detection, `${file.name} > ${sheetName}`);
  }
}

function buildDocSignals(evidence, stats) {
  const detectedDocTypes = {
    om: evidence.om.length > 0,
    t12: evidence.t12.length > 0,
    rentRoll: evidence.rentRoll.length > 0,
  };

  const missingDocuments = [];
  if (!detectedDocTypes.om) missingDocuments.push("OM");
  if (!detectedDocTypes.t12) missingDocuments.push("T12");
  if (!detectedDocTypes.rentRoll) missingDocuments.push("Rent Roll");

  const documentCompleteness = Math.round(
    ((3 - missingDocuments.length) / 3) * 100
  );

  return {
    detectedDocTypes,
    evidence,
    missingDocuments,
    documentCompleteness,
    financialConsistency: 58,
    debtResilience: 56,
    marketSensitivity: 54,
    sponsorConfidence: 55,
    parsingStats: stats,
  };
}

export async function parseDealFiles(files, onProgress) {
  const evidence = { om: [], t12: [], rentRoll: [] };
  const stats = {
    totalFiles: files.length,
    parsedFiles: 0,
    excelSheetsScanned: 0,
    errors: [],
  };

  const list = Array.from(files);

  for (let index = 0; index < list.length; index += 1) {
    const file = list[index];
    const lowerName = file.name.toLowerCase();
    const ext = lowerName.split(".").pop() || "";

    if (onProgress) {
      onProgress({
        current: index + 1,
        total: list.length,
        fileName: file.name,
      });
    }

    try {
      if (["xlsx", "xlsm", "xls", "csv"].includes(ext)) {
        await parseExcelFile(file, evidence, stats);
      } else if (["txt", "md", "json"].includes(ext)) {
        const text = await readFileAsText(file);
        const detection = detectDocTypesFromText(text);
        mergeDetection(evidence, detection, file.name);
      } else {
        // fallback on filename for formats not parsed in-browser
        const detection = detectDocTypesFromText(lowerName);
        mergeDetection(evidence, detection, `${file.name} (filename inference)`);
      }

      stats.parsedFiles += 1;
    } catch (error) {
      stats.errors.push(`${file.name}: ${error.message}`);
    }
  }

  return buildDocSignals(evidence, stats);
}
