type TimedLesson = { duration?: number };

export function hasDuration(value?: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

// Keep fractional seconds until display. A partial sum is not a class total.
export function totalSeconds(lessons: TimedLesson[], reported?: number, count = lessons.length) {
  if (hasDuration(reported)) return reported;
  if (count > lessons.length) return undefined;
  let total = 0;
  for (const lesson of lessons) {
    if (!hasDuration(lesson.duration)) return undefined;
    total += lesson.duration;
  }
  return total;
}

export function formatDuration(seconds?: number, clock = false) {
  if (seconds === 0 && !clock) return "0s";
  if (!hasDuration(seconds)) return "—";
  const whole = Math.max(1, Math.round(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const rest = whole % 60;
  if (clock) {
    const pad = (n: number) => String(n).padStart(2, "0");
    return (hours ? hours + ":" + pad(minutes) : String(minutes)) + ":" + pad(rest);
  }
  return [hours && hours + "h", minutes && minutes + "m", rest && rest + "s"]
    .filter(Boolean).join(" ");
}
