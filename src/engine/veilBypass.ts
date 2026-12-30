let skipEnterOnce = false;

export function skipNextVeilEnter(): void {
  skipEnterOnce = true;
}

export function consumeSkipVeilEnter(): boolean {
  if (!skipEnterOnce) return false;
  skipEnterOnce = false;
  return true;
}
