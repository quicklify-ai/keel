import inquiry from "./upstream/oic/SOURCE.json";

export const documents = [
  {
    id: "idp",
    name: "Intentional Design Protocol",
    version: "0.1.0-draft",
    description:
      "A working draft for directing AI-assisted visual design, from the first brief to review and attribution.",
    revision: "9df76df390be2f5839404b0ae512fb450b48cd03",
    repository: "https://github.com/quicklify-ai/intentional-design-protocol",
    file: "PROTOCOL.md",
  },
  {
    id: "oic",
    name: inquiry.name,
    version: inquiry.version,
    description:
      "Principles for evidence-based inquiry, including how to trace sources, handle disagreement, and revise conclusions.",
    revision: inquiry.commit,
    repository: inquiry.source,
    file: inquiry.files.constitution,
  },
] as const;

export const protocols = documents.map((doc) => ({
  ...doc,
  source: `${doc.repository}/blob/${doc.revision}/${doc.file}`,
  uri: `keel://protocols/${doc.id}`,
  markdownUri: `keel://protocols/${doc.id}.md`,
}));
