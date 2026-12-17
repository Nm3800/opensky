// Windows can leave the bar focused after blur(). When there is a known
// handoff target, verify that it still owns the foreground both after a normal
// blur and after the hide/showInactive fallback. Every visibility change and
// continuation rechecks cancellation.
async function restoreWindowsFocus({
  bar,
  target,
  driver,
  cancelled = () => false,
  stop,
  tr,
  platform = process.platform,
}) {
  if (cancelled()) return false;
  // Automatic startup has no previous window to restore, and other platforms
  // use their own release path.
  if (platform !== "win32" || !target) return true;
  const refuse = () => {
    stop(tr("Paused · Focus the intended window and try voice again."));
    return false;
  };
  const wrongTarget = () => {
    if (typeof driver?.active !== "function") return true;
    try {
      return driver.active() !== target;
    } catch {
      return true;
    }
  };
  // A known handoff target must still be verified if the bar is hidden,
  // destroyed or unavailable. Do not touch visibility in that case.
  if (!bar || bar.isDestroyed() || !bar.isVisible()) {
    if (wrongTarget()) return refuse();
    return !cancelled();
  }
  if (!bar.isFocused()) {
    if (wrongTarget()) return refuse();
    return !cancelled();
  }
  bar.hide();
  if (cancelled() || bar.isDestroyed()) return false;
  bar.showInactive();
  // Showing without activation can itself provoke a Stop/takeover.
  if (cancelled()) return false;
  if (bar.isFocused() || wrongTarget()) return refuse();
  return !cancelled();
}
module.exports = { restoreWindowsFocus };
