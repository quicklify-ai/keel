import constitutionBody from "./upstream/oic/CONSTITUTION.md?raw";
import howtoBody from "./upstream/oic/HOWTO.md?raw";
import licenseText from "./upstream/oic/LICENSE?raw";

/** Pinned upstream text. The bodies match the fetched files byte for byte. */

export const OIC_SOURCE = "https://github.com/open-inquiry/open-inquiry-constitution";
export const OIC_COMMIT = "a9f90137d0059f9c23240a1f0d3fbce2902b1b37";
export const OIC_COMMIT_DATE = "2026-09-18T13:58:38Z";
export const OIC_FETCHED = "2026-12-11";
export const OIC_VERSION = "v0.1";
export const OIC_LICENSE = "MIT";

export const OIC_CONSTITUTION = constitutionBody.replace(/\r\n/g, "\n");
export const OIC_HOWTO = howtoBody.replace(/\r\n/g, "\n");
export const OIC_LICENSE_TEXT = licenseText.replace(/\r\n/g, "\n").trimEnd();

export const OIC_NOT = [
  "IDP",
  "ICP",
  "a scoring rubric",
  "a pass mark",
  "a decision authority",
  "binding on Keel",
] as const;
