import type {
  ServiceCategoryId,
  SurveyBudgetOption,
  SurveyTimelinePreset,
} from "@/data/service-survey"

export type SurveyStepNumber = 1 | 2 | 3 | 4 | 5

export type SurveyTimelineMode = "preset" | "date"

export interface ServiceSurveyState {
  selectedCategories: ServiceCategoryId[]
  selectedSubcategories: string[]
  budgetRange: SurveyBudgetOption["id"] | ""
  timelineMode: SurveyTimelineMode
  timelinePreset: SurveyTimelinePreset["id"]
  targetDate: string
  details: string
  referenceUrl: string
  name: string
  company: string
  phone: string
  email: string
  privacyAgreed: boolean
}

export const INITIAL_SURVEY_STATE: ServiceSurveyState = {
  selectedCategories: [],
  selectedSubcategories: [],
  budgetRange: "",
  timelineMode: "preset",
  timelinePreset: "flexible",
  targetDate: "",
  details: "",
  referenceUrl: "",
  name: "",
  company: "",
  phone: "",
  email: "",
  privacyAgreed: false,
}
