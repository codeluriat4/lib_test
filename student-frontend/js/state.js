// ── Shared Application State ───────────────────────────────────────────────
// Single source of truth — all modules read/write through this object.

export const state = {
  allBooks:          [],       // full book catalogue from API
  approvedBooks:     [],       // approved books for the current student
  selectedBook:      null,     // book targeted by the request modal
  currentStudentName: localStorage.getItem('uni_student_name') || '',
};
