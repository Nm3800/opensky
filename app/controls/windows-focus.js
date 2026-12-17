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
  if (platform !== "win32" || !bar || bar.isDestroyed() || !bar.isVisible())
    return true;
  // Automatic startup has no previous window to restore.
  if (!target) return true;
  const wrongTarget = () => driver.active() !== target;
  if (!bar.isFocused()) {
    if (wrongTarget()) {
      stop(tr("Paused · Focus the intended window and try voice again."));
      return false;
    }
    return !cancelled();
  }
  bar.hide();
  if (cancelled() || bar.isDestroyed()) return false;
  bar.showInactive();
  // Showing without activation can itself provoke a Stop/takeover.
  if (cancelled()) return false;
  if (bar.isFocused() || wrongTarget()) {
    stop(tr("Paused · Focus the intended window and try voice again."));
    return false;
  }
  return !cancelled();
}
module.exports = { restoreWindowsFocus };
