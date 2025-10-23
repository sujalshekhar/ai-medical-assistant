export interface LoincRecord {
  LOINC_NUM: string;
  COMPONENT: string;
  PROPERTY: string;
  SYSTEM: string;
  METHOD_TYP: string;
  LONG_COMMON_NAME: string;
  SHORTNAME: string;
}

export interface NormalizedTest {
  inputName: string;
  loincCode: string | null;
  standardName: string | null;
}
