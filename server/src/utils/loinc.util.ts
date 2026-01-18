import fs from "fs";
import csv from "csv-parser";
import Fuse from "fuse.js";
import { LoincRecord, NormalizedTest } from "../types/loinc.type";
import { updateLabReportStatus } from "../repositories/labreport.repository";
import { LabReportStatus } from "../types/model.type";

export class LoincMapper {
  private loincData: LoincRecord[] = [];
  private fuse: Fuse<LoincRecord>;

  constructor() {
    this.fuse = new Fuse([], {
      keys: ["COMPONENT", "LONG_COMMON_NAME", "SHORTNAME"],
      threshold: 0.3,
    });
  }

  async loadCSV(csvPath: string): Promise<void> {
    const rows: LoincRecord[] = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on("data", (row) => {
          rows.push({
            LOINC_NUM: row["LOINC_NUM"],
            COMPONENT: row["COMPONENT"],
            PROPERTY: row["PROPERTY"],
            SYSTEM: row["SYSTEM"],
            METHOD_TYP: row["METHOD_TYP"],
            LONG_COMMON_NAME: row["LONG_COMMON_NAME"],
            SHORTNAME: row["SHORTNAME"],
          });
        })
        .on("end", () => {
          this.loincData = rows;
          this.fuse = new Fuse(rows, {
            keys: ["COMPONENT", "LONG_COMMON_NAME", "SHORTNAME"],
            threshold: 0.3,
          });
          console.log(`✅ Loaded ${rows.length} LOINC records`);
          resolve();
        })
        .on("error", (err) => reject(err));
    });
  }

  normalizeTestName(testName: string): NormalizedTest {
    const result = this.fuse.search(testName, { limit: 1 });
    if (result.length > 0) {
      const best = result[0].item;
      return {
        inputName: testName,
        loincCode: best.LOINC_NUM,
        testKey: best.LONG_COMMON_NAME,
      };
    }
    // No close LOINC match found — build a sensible testKey from the input name
    const fallbackKey = this.buildTestKey(testName);
    return { inputName: testName, loincCode: null, testKey: fallbackKey };
  }

  async normalizeTests(tests: any[], labReportId: string): Promise<any[]> {
    console.log("Normalizing tests:", tests);
    const normalizedTests = tests.map((test) => {
      const normalized = this.normalizeTestName(test.testName);
      return {
        ...test,
        loincCode: normalized.loincCode,
        testKey: normalized.testKey,
      };
    });
    await updateLabReportStatus(labReportId, LabReportStatus.LOINC_CODES_MAPPED);
    return normalizedTests;
  }

  /**
   * Build a stable test key from a raw test name when no LOINC match exists.
   * Strategy: lowercase, remove most punctuation, replace spaces with underscores,
   * collapse multiple underscores and trim.
   */
  private buildTestKey(name: string) {
    if (!name) return null;
    const key = name
      .toLowerCase()
      .replace(/\([^)]*\)/g, "") // remove parenthetical units or notes
      .replace(/[^a-z0-9\s]/g, " ") // replace non-alnum with space
      .trim()
      .replace(/\s+/g, "_");
    return key || null;
  }
}