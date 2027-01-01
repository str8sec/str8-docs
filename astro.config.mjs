import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://docs.str8sec.id",
  integrations: [
    starlight({
      title: "str8 Docs",
      description:
        "Official documentation for str8: self-hosted open-source SOAR built on a Native Rust Core with AI triage, multi-source threat intelligence, and Human-in-the-Loop governance.",
      favicon: "/favicon.png",
      logo: {
        light: "./src/assets/str8-logo-dark.png",
        dark: "./src/assets/str8-logo-white.png",
        replacesTitle: true,
      },
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/str8sec/str8",
        },
        {
          icon: "external",
          label: "str8sec.id",
          href: "https://str8sec.id",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/str8sec/str8-docs/edit/main/",
      },
      head: [
        {
          tag: "meta",
          attrs: {
            property: "og:image",
            content: "https://docs.str8sec.id/og.jpg",
          },
        },
        {
          tag: "meta",
          attrs: {
            name: "twitter:card",
            content: "summary_large_image",
          },
        },
      ],
      customCss: ["./src/styles/custom.css"],
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Overview", slug: "getting-started/overview" },
            { label: "Quick Start (Self-Host)", slug: "getting-started/quickstart" },
            { label: "2-Minute Sandbox Demo", slug: "getting-started/sandbox-demo" },
            { label: "Web Console Tour", slug: "getting-started/console-tour" },
            { label: "How str8 Compares", slug: "getting-started/comparison" },
          ],
        },
        {
          label: "Architecture",
          items: [
            { label: "System Architecture", slug: "architecture/overview" },
            { label: "Tiered Autonomy & HITL", slug: "architecture/tiered-autonomy" },
            { label: "Rust Core & Legacy Policy", slug: "architecture/rust-core-and-legacy" },
          ],
        },
        {
          label: "Endpoint Agent (soar-agent)",
          items: [
            { label: "Installation & Enrollment", slug: "agent/enrollment" },
            { label: "FIM, USB & Canaries", slug: "agent/fim-and-canaries" },
            { label: "Static & Process-Chain Rules", slug: "agent/detection-rules" },
            { label: "Optional Linux eBPF Sensor", slug: "agent/ebpf-sensor" },
            { label: "Quarantine Vault & Sinkhole", slug: "agent/active-response" },
          ],
        },
        {
          label: "Integrations & Operations",
          items: [
            { label: "AI Engine & Threat Intel", slug: "operations/ai-and-threat-intel" },
            { label: "Alert Channels & HITL", slug: "operations/alert-channels" },
            { label: "MCP Server & API Keys", slug: "operations/mcp-and-api-keys" },
            { label: "Observability, TUI & Audit", slug: "operations/observability" },
          ],
        },
        {
          label: "Security & Benchmarks",
          items: [
            { label: "Threat Model & Boundaries", slug: "security/threat-model" },
            { label: "MITRE ATT&CK & D3FEND", slug: "security/mitre-coverage" },
            { label: "Empirical Benchmarks", slug: "security/benchmarks" },
            { label: "Case Study: Trojan.Yogi", slug: "security/case-study-trojan-yogi" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Environment Variables", slug: "reference/env-vars" },
            { label: "Control Plane API (v2.0)", slug: "reference/control-plane-api" },
            { label: "Backup, Restore & Releases", slug: "reference/backup-and-releases" },
          ],
        },
      ],
    }),
  ],
});
