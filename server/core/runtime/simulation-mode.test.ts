import { describe, it, expect, afterEach } from "vitest";
import {
  isMockSimulationActive,
  getSimulationModeState,
  setSimulationMode,
} from "./simulation-mode";
import { getAiClient as getContentFactoryAiClient } from "../../modules/content-factory/gemini-helper";
import { renderThumbnail } from "../../modules/media-assets/thumbnail-renderer";
import { renderVoice } from "../../modules/media-assets/voice-renderer";

describe("Mock (Simulasi Lokal) Runtime Mode", () => {
  afterEach(() => {
    // Always restore default MOCK_LOCAL mode after each test
    setSimulationMode(true, "Restore Mock (Simulasi Lokal) default");
  });

  it("defaults to MOCK_LOCAL with zeroCost and noApiKeyRequired flags", () => {
    const state = getSimulationModeState();
    expect(state.mode).toBe("MOCK_LOCAL");
    expect(state.enabled).toBe(true);
    expect(state.zeroCost).toBe(true);
    expect(state.noApiKeyRequired).toBe(true);
    expect(isMockSimulationActive()).toBe(true);
  });

  it("switches cleanly between MOCK_LOCAL and LIVE_API", () => {
    const live = setSimulationMode(false);
    expect(live.mode).toBe("LIVE_API");
    expect(live.enabled).toBe(false);
    expect(isMockSimulationActive()).toBe(false);

    const mock = setSimulationMode(true);
    expect(mock.mode).toBe("MOCK_LOCAL");
    expect(mock.enabled).toBe(true);
    expect(isMockSimulationActive()).toBe(true);
  });

  it("bypasses Gemini AI client and generates local SVG thumbnail & local WAV voice without external API calls", async () => {
    setSimulationMode(true);
    expect(getContentFactoryAiClient()).toBeNull();

    const thumb = await renderThumbnail({
      prompt: "Neon dashboard simulation",
      title: "Mock Video Test",
    });
    expect(thumb.status).toBe("SUCCESS");
    expect(thumb.storagePath.startsWith("data:image/svg+xml;")).toBe(true);
    expect(thumb.provider).toContain("Mock Local SVG Engine");

    const voice = await renderVoice({
      voiceScript: "Ini adalah simulasi lokal tanpa biaya dan tanpa kunci API.",
    });
    expect(voice.status).toBe("SUCCESS");
    expect(voice.storagePath.startsWith("data:audio/wav;base64,")).toBe(true);
    expect(voice.provider).toContain("Mock Local Synth Voice Engine");
  });
});
