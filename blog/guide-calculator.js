(() => {
  const box = document.querySelector('[data-calculator]');
  if (!box) return;
  const fields = Array.from(box.querySelectorAll('input'));
  const output = box.querySelector('output');
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
  const units = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 });
  const money = amount => currency.format(amount);
  const calculate = {
    energy(watts, hours, days, rate) {
      const kwh = watts * hours * days / 1000;
      return units.format(kwh) + ' units (kWh) · ' + money(kwh * rate) + ' for ' + days + (days === 1 ? ' day' : ' days');
    },
    quote(board, extras, custom) {
      const fitted = board + extras;
      const difference = Math.round(100 * custom) - Math.round(100 * fitted);
      const saving = difference === 0 ? 'Both options cost the same.' :
        (difference > 0 ? 'Ready-made' : 'Custom') + ' saves ' + money(Math.abs(difference) / 100) + '.';
      return 'Ready-made fitted cost ' + money(fitted) + '. ' + saving;
    },
    opening(premises, setup, stock, running) {
      return 'Cash to plan for ' + money(premises + setup + stock + running) + ' including deposits.';
    }
  };

  function update() {
    const invalid = fields.find(field => !field.validity.valid || !Number.isFinite(field.valueAsNumber));
    output.textContent = invalid
      ? invalid.labels[0].textContent.trim() + ' — ' + invalid.validationMessage
      : calculate[box.dataset.calculator](...fields.map(field => field.valueAsNumber));
  }
  box.addEventListener('input', update);
  box.querySelector('button').addEventListener('click', () => {
    fields.forEach(field => { field.value = field.defaultValue; });
    update();
  });
  update();
  box.hidden = false;
})();
