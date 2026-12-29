const storageKey = "gym-workout-logs";

export function readWorkoutLogs(storage) {
  const records = JSON.parse(storage.getItem(storageKey) ?? "[]");
  if (!Array.isArray(records)) throw new Error("Invalid workout log");
  return records;
}

export async function appendWorkoutLog(storage, record) {
  const records = [...readWorkoutLogs(storage), record];
  await storage.setItem(storageKey, JSON.stringify(records));
  return records;
}

function readMatchingLogs(storage, index, original) {
  const records = readWorkoutLogs(storage);
  if (!records[index] || JSON.stringify(records[index]) !== JSON.stringify(original)) {
    throw new Error("Workout log changed");
  }
  return records;
}

export async function updateWorkoutLog(storage, index, original, metrics) {
  const records = readMatchingLogs(storage, index, original);
  records[index] = { ...records[index], ...metrics };
  await storage.setItem(storageKey, JSON.stringify(records));
  return records;
}

export async function deleteWorkoutLog(storage, index, original) {
  const records = readMatchingLogs(storage, index, original);
  records.splice(index, 1);
  await storage.setItem(storageKey, JSON.stringify(records));
  return records;
}
