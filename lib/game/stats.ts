export function calculateNextAverageAccuracy({
  currentAverage,
  currentAttempts,
  nextAccuracy,
}: {
  currentAverage: number;
  currentAttempts: number;
  nextAccuracy: number;
}) {
  const totalAccuracy = currentAverage * currentAttempts + nextAccuracy;
  return totalAccuracy / (currentAttempts + 1);
}
