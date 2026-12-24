import PageBanner from "@/components/ui/PageBanner";

/**
 * Workspace page heading. Uses the shared dark forest banner so every
 * workspace page matches the skill path and roadmap views. The optional
 * eyebrow is short sentence-case context (breadcrumb or section).
 */
export const PageHeader = ({ ...props }) => <PageBanner {...props} />;

export default PageHeader;
