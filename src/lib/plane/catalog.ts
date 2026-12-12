export const documents = [
  {
    id: "idp",
    name: "Intentional Design Protocol",
    description:
      "A working draft for directing AI-assisted visual design, from the first brief to review and attribution.",
    repository: "https://github.com/quicklify-ai/intentional-design-protocol",
    file: "PROTOCOL.md",
    rawUrl:
      "https://raw.githubusercontent.com/quicklify-ai/intentional-design-protocol/main/PROTOCOL.md",
  },
  {
    id: "oic",
    name: "Open Inquiry Constitution",
    description:
      "Principles for evidence-based inquiry, including how to trace sources, handle disagreement, and revise conclusions.",
    repository: "https://github.com/open-inquiry/open-inquiry-constitution",
    file: "CONSTITUTION.md",
    rawUrl:
      "https://raw.githubusercontent.com/open-inquiry/open-inquiry-constitution/main/CONSTITUTION.md",
  },
] as const;

export const protocols = documents.map((doc) => ({
  ...doc,
  source: `${doc.repository}/blob/main/${doc.file}`,
  uri: `keel://protocols/${doc.id}`,
  markdownUri: `keel://protocols/${doc.id}.md`,
}));

export type ProtocolId = (typeof documents)[number]["id"];
