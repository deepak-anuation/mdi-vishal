export interface BenefitItem {
  index: string;
  title: string;
  description: string;
  category: string;
}

export const MANUFACTURER_BENEFITS: BenefitItem[] = [
  {
    index: "01",
    title: "Low-cost Primary Pack Spacer",
    description:
      "MDI Plus is a low-cost Spacer alternative as there is little cost added to the existing required packaging.",
    category: "Cost Efficiency",
  },
  {
    index: "02",
    title: "Sustainability",
    description:
      "MDI Plus creates a Reuse for the carton packaging and helps to meet CSR commitments.",
    category: "Circular Packaging",
  },
  {
    index: "03",
    title: "Best Practice",
    description:
      "The MDI Plus carton spacer promotes best practice in the importance and benefit of using a spacer with the manufacturers inclusion of one with the product.",
    category: "Clinical Guidance",
  },
  {
    index: "04",
    title: "Marketing Opportunities",
    description:
      "This innovative solution creates an opportunity to engage with your customers, promoting your solutions, and inhaler best practice.",
    category: "Brand Engagement",
  },
  {
    index: "05",
    title: "User-Friendly Design",
    description:
      "Compared to other spacers and using a pMDI alone, the MDI Plus spacer is easier to use, requiring fewer training sessions and minimizing mistakes during usage.",
    category: "Patient Ergonomics",
  },
  {
    index: "06",
    title: "Durable Performance",
    description:
      "The MDI Plus spacer maintains consistent aerosol properties even after multiple uses, ensuring reliable drug delivery over time.",
    category: "Aerosol Stability",
  },
  {
    index: "07",
    title: "Improved Lung Deposition",
    description:
      "The spacer enhances In-vivo lung deposition, ensuring a higher proportion of the medication reaches the target area, optimizing respiratory treatment outcomes.",
    category: "Respiratory Efficacy",
  },
  {
    index: "08",
    title: "Anti-Counterfeiting",
    description:
      "Our MDI Plus solution adds a layer of protection and additional control for manufacturers, through our patented design and our high-tech labelling technology.",
    category: "Supply Chain Security",
  },
];

export interface PatientBenefit {
  id: string;
  number: string;
  title: string;
  description: string;
  clinicalFocus: string;
  metricLabel: string;
  metricValue: string;
}

export const PATIENT_BENEFITS: PatientBenefit[] = [
  {
    id: "improved-medication-deposition",
    number: "01",
    title: "Improved Medication Deposition",
    description:
      "The MDI Plus spacer enhances aerosol delivery and compensates for patient coordination issues, ensuring more of the medication reaches the patient's lungs.",
    clinicalFocus: "Fine Aerosol Delivery",
    metricLabel: "Target particle range",
    metricValue: "1–5 µm",
  },
  {
    id: "reduced-systemic-side-effects",
    number: "02",
    title: "Reduced Systemic Side Effects",
    description:
      "The spacer effectively traps large particles that cause systemic side effects, leading to a decrease in infection side effects when using a pMDI with a spacer.",
    clinicalFocus: "Oropharyngeal Filtration",
    metricLabel: "Large droplet capture",
    metricValue: "> 5 µm trapped",
  },
  {
    id: "cost-effectiveness",
    number: "03",
    title: "Cost-Effectiveness",
    description:
      "By using the carton box of the pMDI as the spacer, the MDI Plus spacer reduces costs for patients and remains readily available whenever the pMDI is needed.",
    clinicalFocus: "Zero Separate Hardware",
    metricLabel: "Additional spacer cost",
    metricValue: "$0 added",
  },
  {
    id: "sustainable",
    number: "04",
    title: "Sustainable",
    description:
      "The MDI Plus spacer, is very sustainable as it reduces the need for additional spending, ensures better medication delivery and as a result reduces overuse and waste.",
    clinicalFocus: "Dual-Purpose Packaging",
    metricLabel: "Extra plastic components",
    metricValue: "0 units",
  },
  {
    id: "best-practice",
    number: "05",
    title: "Best Practice",
    description:
      "Using any spacer, reduces the amount of product being deposited in the mouth/throat and enhances better deposition of the medicine in the lungs.",
    clinicalFocus: "Guideline-Aligned Care",
    metricLabel: "Coordination window",
    metricValue: "Expanded",
  },
  {
    id: "storage",
    number: "06",
    title: "Storage",
    description:
      "Storing your inhaler in the box supplied, means you always have a spacer available for emergencies.",
    clinicalFocus: "Emergency Readiness",
    metricLabel: "Deployment readiness",
    metricValue: "Always paired",
  },
];
