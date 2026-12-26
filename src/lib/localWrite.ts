// Every writer of a shared record checks the version inside the same lock.
export async function localWrite<T>(key: string, operation: () => T): Promise<T> {
  return navigator.locks.request(key, operation);
}
