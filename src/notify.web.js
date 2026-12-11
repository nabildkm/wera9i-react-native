// Browser-only visual QA adapter. Android always uses notify.js.
export async function rescheduleAll() { return { scheduled: 0, permission: false }; }
export async function scheduledCount() { return 0; }
export async function sendTest() { return false; }
