// TEAMMATE: AI 可以修改此文件来重新映射颜色变量到 CSS
(function() {
  const { COLORS } = window.LunarisData;
  const root = document.documentElement;
  function setVar(name, value) { root.style.setProperty('--color-' + name, value); }

  setVar('brand-primary', COLORS.brand.primary);
  setVar('brand-primary-dark', COLORS.brand.primaryDark);
  setVar('brand-primary-light', COLORS.brand.primaryLight);
  setVar('brand-fade', COLORS.brand.fade);

  setVar('background', COLORS.background);
  setVar('surface', COLORS.surface);
  setVar('surface-secondary', COLORS.surfaceSecondary);
  setVar('surface-tertiary', COLORS.surfaceTertiary);

  setVar('text-primary', COLORS.text.primary);
  setVar('text-secondary', COLORS.text.secondary);
  setVar('text-tertiary', COLORS.text.tertiary);
  setVar('text-inverse', COLORS.text.inverse);

  setVar('border', COLORS.border);
  setVar('border-strong', COLORS.borderStrong);

  setVar('danger', COLORS.danger);
  setVar('danger-fade', COLORS.dangerFade);
  setVar('danger-border', COLORS.dangerBorder);
  setVar('danger-active', COLORS.dangerActive);
  setVar('rose', COLORS.rose);
  setVar('rose-fade', COLORS.roseFade);
  setVar('amber', COLORS.amber);
  setVar('amber-fade', COLORS.amberFade);
  setVar('amber-border', COLORS.amberBorder);

  Object.entries(COLORS.indigo).forEach(([k, v]) => setVar('indigo-' + k, v));
  Object.entries(COLORS.violet).forEach(([k, v]) => setVar('violet-' + k, v));
  Object.entries(COLORS.mood).forEach(([k, v]) => setVar('mood-' + k, v));
  Object.entries(COLORS.zinc).forEach(([k, v]) => setVar('zinc-' + k, v));
})();
