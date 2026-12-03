// Single source of truth for CPSET contact details and external channels.
export const CPSET_EMAIL = "cpset@cumail.in";
export const CPSET_LOCATION = "Chandigarh University, Mohali, Punjab";

export const CPSET_LINKS = {
  instagram: "https://www.instagram.com/cpset_ait/",
  linkedin:
    "https://www.linkedin.com/company/cyphoria-women-in-cybersecurity-wicys-%E2%80%93-chandigarh-university-student-chapter/posts/?feedView=all",
  membership:
    "https://docs.google.com/forms/d/e/1FAIpQLSckwxVufiIBCV6XN49KGx4swbWrI-8dnzZ4y04c-1ifAReD2w/viewform",
} as const;

export const mailto = (subject: string) =>
  `mailto:${CPSET_EMAIL}?subject=${encodeURIComponent(subject)}`;
