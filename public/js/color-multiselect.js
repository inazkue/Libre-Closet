(function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initMultiselect(det) {
    if (det.dataset.msReady === 'true') return;
    det.dataset.msReady = 'true';

    var known = det.dataset.known
      ? new Set(JSON.parse(det.dataset.known))
      : (window.KNOWN_COLORS || new Set());
    var inputName = det.dataset.inputName || 'color';
    var useSwatches = det.dataset.swatches !== 'false';
    var capitalize = det.dataset.capitalize !== 'false';
    var lowercase = det.dataset.lowercase !== 'false';
    var allowCreate = det.dataset.allowCreate !== 'false';

    function normalize(value) {
      var v = String(value || '').trim();
      return lowercase ? v.toLowerCase() : v;
    }

    function swatch(value) {
      if (!useSwatches) return '';
      var cls = known.has(value) ? 'ms-swatch ms-swatch--' + value : 'ms-swatch ms-swatch--other';
      return '<span class="' + cls + '"></span>';
    }

    var pillsEl = det.querySelector('.ms-pills');
    var searchEl = det.querySelector('.ms-search-input');
    var optionsEl = det.querySelector('.ms-options');
    var emptyEl = det.querySelector('.ms-empty');
    var createRow = det.querySelector('.ms-create');
    var createLabel = det.querySelector('.ms-create-label');
    var countEl = det.querySelector('.ms-count');
    var clearBtn = det.querySelector('.ms-clear');

    function renderPills() {
      var checked = [].slice.call(optionsEl.querySelectorAll('input:checked'));
      pillsEl.innerHTML = '';
      if (!checked.length) {
        pillsEl.innerHTML = '<span class="ms-placeholder">' + escapeHtml(det.dataset.placeholder || 'Select…') + '</span>';
        countEl.textContent = '0 ' + (det.dataset.selectedLabel || 'selected');
        return;
      }
      checked.forEach(function (cb) {
        var pill = document.createElement('span');
        pill.className = 'ms-pill badge badge-ghost';
        var labelClass = capitalize ? 'capitalize' : '';
        pill.innerHTML =
          swatch(cb.value) +
          '<span class="' + labelClass + '">' + escapeHtml(cb.value) + '</span>' +
          '<span class="ms-pill-remove badge badge-sm badge-neutral" data-val="' + escapeHtml(cb.value) + '">\u00d7</span>';
        pillsEl.appendChild(pill);
      });
      countEl.textContent = checked.length + ' ' + (det.dataset.selectedLabel || 'selected');
    }

    function filterOptions(q) {
      var query = normalize(q);
      var visible = 0;
      optionsEl.querySelectorAll('.ms-option').forEach(function (opt) {
        var val = normalize(opt.querySelector('input').value);
        var match = !query || val.indexOf(query) !== -1;
        opt.classList.toggle('hidden', !match);
        if (match) visible++;
      });
      if (emptyEl) emptyEl.style.display = visible === 0 ? 'block' : 'none';
      var exists = [].slice.call(optionsEl.querySelectorAll('input')).some(function (c) {
        return normalize(c.value) === query;
      });
      if (createLabel) createLabel.textContent = q;
      if (createRow) createRow.style.display = (allowCreate && q && !exists) ? 'flex' : 'none';
    }

    function addCustom(value) {
      var normalized = normalize(value);
      if (!normalized) return;
      var existing = optionsEl.querySelector('input[value="' + CSS.escape(normalized) + '"]');
      if (existing) {
        existing.checked = true;
        searchEl.value = '';
        filterOptions('');
        renderPills();
        return;
      }
      var row = document.createElement('label');
      row.className = 'ms-option';
      var labelClass = capitalize ? 'capitalize' : '';
      row.innerHTML =
        '<input type="checkbox" name="' + escapeHtml(inputName) + '" value="' + escapeHtml(normalized) + '" checked>' +
        swatch(normalized) +
        '<span class="' + labelClass + '">' + escapeHtml(normalized) + '</span>';
      row.querySelector('input').addEventListener('change', renderPills);
      optionsEl.appendChild(row);
      searchEl.value = '';
      filterOptions('');
      renderPills();
    }

    optionsEl.addEventListener('change', renderPills);

    pillsEl.addEventListener('click', function (e) {
      var rm = e.target.closest('.ms-pill-remove');
      if (!rm) return;
      e.stopPropagation();
      var cb = optionsEl.querySelector('input[value="' + CSS.escape(rm.dataset.val) + '"]');
      if (cb) { cb.checked = false; renderPills(); }
    });

    searchEl.addEventListener('input', function () { filterOptions(searchEl.value); });

    searchEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var q = searchEl.value.trim();
        if (q && createRow && createRow.style.display !== 'none') addCustom(q);
      }
    });

    if (createRow) {
      createRow.addEventListener('click', function () {
        var q = searchEl.value.trim();
        if (q) addCustom(q);
      });
    }

    clearBtn.addEventListener('click', function () {
      optionsEl.querySelectorAll('input').forEach(function (c) { c.checked = false; });
      searchEl.value = '';
      filterOptions('');
      renderPills();
    });

    det.addEventListener('toggle', function () {
      if (det.open) {
        setTimeout(function () { searchEl.focus(); }, 10);
      } else {
        searchEl.value = '';
        filterOptions('');
      }
    });

    renderPills();
  }

  function initAll(root) {
    (root || document).querySelectorAll('.color-ms').forEach(initMultiselect);
  }

  document.addEventListener('click', function (e) {
    document.querySelectorAll('.color-ms[open]').forEach(function (det) {
      if (!det.contains(e.target)) det.open = false;
    });
  });

  document.addEventListener('DOMContentLoaded', function () { initAll(); });
  document.addEventListener('htmx:afterSwap', function (e) { initAll(e.detail.target); });
})();
