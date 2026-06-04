import { WorkspacePanel } from "../_components/WorkspacePanel";

export default function SupplierDashboard() {
  return (
    <WorkspacePanel
      heading="Supplier workspace"
      description="Publish your catalog, respond to importer quote requests, and manage outbound orders."
      features={[
        "Manage product catalog",
        "Respond to quote requests",
        "Confirm purchase orders",
        "Schedule pickups",
        "Track payments",
      ]}
    />
  );
}
