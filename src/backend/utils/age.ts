/** Returns the caller's whole-year age from their date of birth. */
export function calculateAge(dob: Date, now: Date = new Date()): number {
  const years = now.getFullYear() - dob.getFullYear();
  // Subtract 1 if the birthday hasn't occurred yet this calendar year.
  const hasHadBirthdayThisYear =
    now.getMonth() > dob.getMonth() ||
    (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());
  return hasHadBirthdayThisYear ? years : years - 1;
}
