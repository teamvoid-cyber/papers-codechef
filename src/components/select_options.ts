
const slots: string[] = [
  "A1", "B1", "C1", "D1", "E1", "F1", "G1",
  "A2", "B2", "C2", "D2", "E2", "F2", "G2",
];

function getYears(startYear: number) {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];

  for (let year = startYear; year <= currentYear; year++) {
    years.push(String(year));
  }

  return years;
}

const startYear = 2020;
const years = getYears(startYear);

const campuses: string[] = [
  "Main Campus (Harohalli)",
  "City Innovation Campus (Kudlu Gate)",
];

const exams: string[] = [
  "Internal Assessment 1",
  "Internal Assessment 2",
  "Semester End Examination",
  "Model Examination",
  "Supplementary Examination",
];

const semesters: string[] = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
];

export { slots, years, campuses, semesters, exams };
