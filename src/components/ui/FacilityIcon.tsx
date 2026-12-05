import { createElement } from "react";
import { facilityIcon } from "@/lib/icons";

export default function FacilityIcon({ name, className = "h-5 w-5 text-brand-600" }: { name: string; className?: string }) {
  return createElement(facilityIcon(name), { className });
}
