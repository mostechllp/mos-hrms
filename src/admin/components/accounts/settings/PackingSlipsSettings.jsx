import DeliveryNotesSettings from "./DeliveryNotesSettings";

const PackingSlipsSettings = () => (
  <DeliveryNotesSettings
    title="Packing Slips"
    defaultDocumentTitle="PACKING SLIP"
    defaultShowOptional={false}
  />
);

export default PackingSlipsSettings;
