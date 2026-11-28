/**
 * S4: Tes untuk satu sumber label tab (S1, src/data/tabLabels.ts).
 *
 * Alasan file ini ada: S1 menyatukan 84 label tab yang sebelumnya hidup
 * di 3 tempat dan saling bertentangan. Tanpa tes, satu label yang diubah
 * diam-diam (atau tab baru yang lupa didaftarkan) langsung mengembalikan
 * inkonsistensi lama — header menampilkan id mentah, tooltip beda dari
 * sidebar. Tes ini mengunci label kanonis + perilaku fallback.
 */
import { describe, it, expect } from "vitest";
import { TAB_LABELS, getTabLabel } from "./tabLabels";

describe("TAB_LABELS", () => {
  it("memiliki tepat 84 label unik (satu per tab)", () => {
    const keys = Object.keys(TAB_LABELS);
    expect(keys.length).toBe(84);
    expect(new Set(keys).size).toBe(84);
  });

  it("semua label berupa string tidak kosong dan bukan id mentah", () => {
    for (const [id, label] of Object.entries(TAB_LABELS)) {
      expect(typeof label).toBe("string");
      expect(label.trim().length).toBeGreaterThan(0);
      expect(label).not.toBe(id);
    }
  });
});

describe("getTabLabel — label kanonis (S1)", () => {
  it("mengembalikan label kanonis untuk 7 tab yang diubah S1", () => {
    expect(getTabLabel("one-click-studio")).toBe("1-Click Autopilot Studio");
    expect(getTabLabel("ceo-dashboard")).toBe("AI CEO Dashboard");
    expect(getTabLabel("channels")).toBe("Multi-Channel Cockpit");
    expect(getTabLabel("google-identity")).toBe("Google Identity");
    expect(getTabLabel("prediction")).toBe("Prediction Center");
    expect(getTabLabel("recommendations")).toBe("Recommendations Engine");
    expect(getTabLabel("monitoring")).toBe("Model Monitoring");
  });

  it("mengembalikan label kanonis untuk tab lain yang sering tampil", () => {
    expect(getTabLabel("trends")).toBe("Trend Center");
    expect(getTabLabel("content-factory")).toBe("Content Factory Engine");
    expect(getTabLabel("publish-autopilot")).toBe("Publishing Autopilot");
    expect(getTabLabel("render-engine")).toBe("Render Engine Orchestrator");
  });

  it("tidak pernah mengembalikan label lama S1", () => {
    const all = Object.values(TAB_LABELS);
    expect(all).not.toContain("Prediction Lab");
    expect(all).not.toContain("AI Suggestions");
    expect(all).not.toContain("ML Monitoring");
    expect(all).not.toContain("1-Click Auto Creator");
    expect(all).not.toContain("YouTube Channel Dashboard");
    expect(all).not.toContain("Google Identity Portal");
  });
});

describe("getTabLabel — fallback untuk id yang belum terdaftar", () => {
  it("meng-humanize id: strip jadi spasi + kapitalisasi tiap kata", () => {
    expect(getTabLabel("tab-baru-saya")).toBe("Tab Baru Saya");
    expect(getTabLabel("unknown")).toBe("Unknown");
  });

  it("tidak pernah menampilkan id mentah + ' Workspace' seperti header lama", () => {
    expect(getTabLabel("prediction")).not.toContain("Workspace");
    expect(getTabLabel("some-new-tab")).not.toContain("Workspace");
    expect(getTabLabel("some-new-tab")).not.toContain("-");
  });
});
