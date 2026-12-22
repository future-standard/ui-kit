/**
 * Figma-side runtime for the schema → Figma table generator. This file is read as TEXT by
 * scripts/figma/generate-table.mjs and appended to the emitted `use_figma` script, which then calls
 * `run(PLAN, IDS, figma)`. It is not imported by anything, so it must stay self-contained.
 *
 * PLAN: { name, modeName, density, selection, expandable, columns[], headerGroups[],
 *         sections[{ label?, count, rows[{ cells[], canExpand }] }], stacked | null,
 *         target | null, warnings[] } (see the generator).
 * IDS:  the relevant parts of docs/figma/table-build-state.json (node IDs for the library file,
 *       publish keys under `keys` for consumer files).
 */

// biome-ignore lint/correctness/noUnusedVariables: consumed as text by generate-table.mjs
const run = async (PLAN, IDS, figma) => {
  const warnings = [...(PLAN.warnings ?? [])];
  // Hidden instance children must stay reachable (use_figma skips them by default).
  figma.skipInvisibleInstanceChildren = false;
  // Consumer mode: PLAN.target places the table in another file where the kit is a team library.
  const target = PLAN.target ?? null;
  const consumer = Boolean(target);
  if (consumer && !IDS.keys)
    throw new Error('Consumer mode needs publish keys in the ledger (keys)');
  const page = await figma.getNodeByIdAsync(consumer ? target.pageId : IDS.pages.Table);
  if (!page) throw new Error('Target page not found');
  await figma.setCurrentPageAsync(page);

  // Fonts used by the components (header: Noto Sans JP, data: Lato).
  const fonts = [
    ['Noto Sans JP', 'Bold'],
    ['Noto Sans JP', 'Medium'],
    ['Noto Sans JP', 'Regular'],
    ['Lato', 'Medium'],
    ['Lato', 'Bold'],
    ['Lato', 'Medium Italic'],
    ['Lato', 'Regular'],
    ['Lato', 'Italic'],
    ['Inter', 'Regular'],
  ];
  await Promise.all(fonts.map(([family, style]) => figma.loadFontAsync({ family, style })));

  // ---- Resolution: node IDs in the library file, publish keys everywhere else.
  const V = async (name) => {
    if (consumer) {
      const key = IDS.keys.variables[name];
      if (!key) throw new Error(`Variable "${name}" has no publish key in the ledger`);
      return figma.variables.importVariableByKeyAsync(key);
    }
    const id = IDS.variables[name];
    if (!id) throw new Error(`Variable "${name}" is not in the ledger`);
    const v = await figma.variables.getVariableByIdAsync(id);
    if (!v) throw new Error(`Variable "${name}" (${id}) not found in the file`);
    return v;
  };
  const setNode = async (key) => {
    const entry = IDS.components[key];
    if (!entry) throw new Error(`Component "${key}" is not in the ledger`);
    if (consumer) {
      const pk = IDS.keys.components[key];
      if (!pk) throw new Error(`Component "${key}" has no publish key in the ledger`);
      return entry.setId
        ? figma.importComponentSetByKeyAsync(pk)
        : figma.importComponentByKeyAsync(pk);
    }
    const node = await figma.getNodeByIdAsync(entry.setId ?? entry.id);
    if (!node) throw new Error(`Component "${key}" (${entry.setId ?? entry.id}) not found`);
    return node;
  };
  const iconComponent = async (name) => {
    if (consumer) {
      const pk = IDS.keys.icons?.[name];
      if (!pk) return null;
      try {
        return await figma.importComponentByKeyAsync(pk);
      } catch (error) {
        warnings.push(`icon "${name}" is not published yet: ${error.message}`);
        return null;
      }
    }
    const id = IDS.icons?.[name];
    return id ? figma.getNodeByIdAsync(id) : null;
  };
  const effectStyleId = async (name) => {
    if (consumer) {
      const pk = IDS.keys.styles?.[name];
      return pk ? (await figma.importStyleByKeyAsync(pk)).id : null;
    }
    return IDS.styles[name] ?? null;
  };

  const vars = {};
  for (const name of [
    'table/background',
    'table/border',
    'table/border-width',
    'table/radius',
    'table/row-height',
    'table/header-group-height',
    'table/utility-width',
    'table/cell-padding-x',
    'table/header/background',
    'table/row/background',
    'table/row/divider',
    'table/text/default',
    'table/text/muted',
  ]) {
    vars[name] = await V(name);
  }
  // The outer frame's own colour (2026-12-16): none in the open appearance, the border in the boxed
  // one. A file whose copy of the library predates it falls back to the border.
  try {
    vars['table/frame'] = await V('table/frame');
  } catch (error) {
    vars['table/frame'] = vars['table/border'];
    warnings.push(`table/frame is not available (${error.message}); the frame uses table/border`);
  }
  // The row open in a side panel (2026-12-17), from `--active`. Older copies of the library fall
  // back to the plain row colour.
  if (PLAN.sections.some((s) => s.rows.some((row) => row.active))) {
    try {
      vars['table/row/background-active'] = await V('table/row/background-active');
    } catch (error) {
      vars['table/row/background-active'] = vars['table/row/background'];
      warnings.push(`table/row/background-active is not available (${error.message})`);
    }
  }
  // A bound paint keeps its base colour as an override. When Figma drops the binding (it does when
  // the binding equals the component's own one) it paints that base colour, so the base must be
  // the variable's real value for the node, never a placeholder such as black.
  const unresolved = new Set();
  const bound = (v, node) => {
    let color = { r: 0, g: 0, b: 0 };
    try {
      const { value } = v.resolveForConsumer(node);
      if (value && typeof value.r === 'number') color = { r: value.r, g: value.g, b: value.b };
      else unresolved.add(v.name);
    } catch {
      unresolved.add(v.name);
    }
    return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color }, 'color', v);
  };

  // ---- Column widths: one mode per table in the Table Columns collection. A consumer file cannot
  // add modes to a library collection, so it keeps its own local "Table Columns" (created on demand).
  let columnsColl;
  const columnVars = [];
  if (consumer) {
    const locals = await figma.variables.getLocalVariableCollectionsAsync();
    columnsColl = locals.find((c) => c.name === 'Table Columns');
    if (!columnsColl) {
      columnsColl = figma.variables.createVariableCollection('Table Columns');
      columnsColl.renameMode(columnsColl.modes[0].modeId, 'Default');
    }
    const localVars = (await figma.variables.getLocalVariablesAsync('FLOAT')).filter(
      (v) => v.variableCollectionId === columnsColl.id
    );
    for (let i = 0; i < PLAN.columns.length; i += 1) {
      const name = `column/${i + 1}/width`;
      let v = localVars.find((x) => x.name === name);
      if (!v) {
        v = figma.variables.createVariable(name, columnsColl, 'FLOAT');
        v.scopes = ['WIDTH_HEIGHT'];
        v.setValueForMode(columnsColl.modes[0].modeId, 160);
      }
      columnVars.push(v);
    }
  } else {
    columnsColl = await figma.variables.getVariableCollectionByIdAsync(
      IDS.collections['Table Columns']
    );
    for (let i = 0; i < PLAN.columns.length; i += 1) {
      const name = `column/${i + 1}/width`;
      if (!IDS.variables[name]) {
        throw new Error(
          `Schema has ${PLAN.columns.length} columns but only ${i} column width variables exist`
        );
      }
      columnVars.push(await V(name));
    }
  }
  const existingMode = columnsColl.modes.find((m) => m.name === PLAN.modeName);
  const modeId = existingMode ? existingMode.modeId : columnsColl.addMode(PLAN.modeName);
  // A stacked run (cards) uses no column widths: it must not overwrite the full table's.
  if (PLAN.writeWidths !== false || !existingMode) {
    for (let i = 0; i < columnVars.length; i += 1) {
      columnVars[i].setValueForMode(modeId, PLAN.columns[i].widthPx);
    }
  }

  // "Prop=Value, Prop=Value" → { Prop: Value }.
  const variantProps = (name) =>
    Object.fromEntries(name.split(',').map((pair) => pair.split('=').map((s) => s.trim())));
  // Exact variant name first. Otherwise match on the properties the set has: a consumer file whose
  // library was not yet published with a new property (Disabled, Ratio) gets the closest variant.
  const variantOf = (set, name) => {
    if (set.type !== 'COMPONENT_SET') return set;
    if (!name) return set.defaultVariant;
    const exact = set.children.find((c) => c.name === name);
    if (exact) return exact;
    const known = set.componentPropertyDefinitions;
    const wanted = Object.entries(variantProps(name)).filter(([prop]) => known[prop]);
    const close = set.children.find((c) => {
      const have = variantProps(c.name);
      return wanted.every(([prop, value]) => have[prop] === value);
    });
    const used = close ?? set.defaultVariant;
    warnings.push(`${set.name}: variant "${name}" not found, using "${used.name}"`);
    return used;
  };
  const propsByName = (inst, props) => {
    const keys = Object.keys(inst.componentProperties);
    const out = {};
    for (const [name, value] of Object.entries(props)) {
      const key = keys.find((k) => k.split('#')[0] === name);
      if (key) out[key] = value;
      else warnings.push(`${inst.name}: property "${name}" not found`);
    }
    return out;
  };
  const pick = async (key, name) => variantOf(await setNode(key), name);
  const stacked = PLAN.stacked;

  // ---- Root: same bindings as "Table / Starting Frame". Library file: right-hand column of the
  // Table page. Consumer file: inside the target parent at (x, y), old nodes hidden.
  const root = figma.createAutoLayout('VERTICAL', { name: PLAN.name });
  if (consumer) {
    const parent = await figma.getNodeByIdAsync(target.parentId);
    if (!parent || !('appendChild' in parent)) throw new Error('Target parent not found');
    parent.appendChild(root);
    // Inside an auto-layout parent the table would flow after the existing children; place it
    // absolutely so (x, y) means what the target says.
    if (parent.layoutMode && parent.layoutMode !== 'NONE') root.layoutPositioning = 'ABSOLUTE';
    root.x = target.x ?? 0;
    root.y = target.y ?? 0;
    for (const id of target.hide ?? []) {
      const n = await figma.getNodeByIdAsync(id);
      if (n) {
        // Rename before hiding: a hidden instance child can become unreachable to later reads.
        if (!n.name.endsWith('(old table)')) n.name = `${n.name} (old table)`;
        n.visible = false;
      }
    }
  } else {
    page.appendChild(root);
    let y = 758;
    for (const n of page.children)
      if (n !== root && n.x >= 880) y = Math.max(y, n.y + n.height + 80);
    root.x = 880;
    root.y = y;
  }
  root.clipsContent = true;
  root.fills = [bound(vars['table/background'], root)];
  root.strokes = [bound(vars['table/frame'], root)];
  root.strokeAlign = 'INSIDE';
  for (const k of [
    'strokeTopWeight',
    'strokeBottomWeight',
    'strokeLeftWeight',
    'strokeRightWeight',
  ]) {
    root.setBoundVariable(k, vars['table/border-width']);
  }
  for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) {
    root.setBoundVariable(k, vars['table/radius']);
  }
  if (stacked) {
    // A stack is as wide as its container; cards fill it.
    root.resize(stacked.container, root.height);
    root.counterAxisSizingMode = 'FIXED';
  }
  if (!consumer) {
    // In the library file the table pins the library Colors mode; a consumer frame inherits its own.
    const colorsColl = await figma.variables.getVariableCollectionByIdAsync(IDS.colorsCollectionId);
    root.setExplicitVariableModeForCollection(colorsColl, IDS.colorsLightModeId);
  }
  root.setExplicitVariableModeForCollection(columnsColl, modeId);
  try {
    const tableColl = await figma.variables.getVariableCollectionByIdAsync(
      vars['table/row-height'].variableCollectionId
    );
    const densityMode = tableColl?.modes.find((m) => m.name === PLAN.density)?.modeId;
    if (densityMode) root.setExplicitVariableModeForCollection(tableColl, densityMode);
    else warnings.push(`density mode "${PLAN.density}" not found on the Table collection`);
  } catch (error) {
    warnings.push(`density mode not applied: ${error.message}`);
  }
  // Appearance: the Open or Boxed mode of the structure and colour variables.
  for (const varName of ['table/radius', 'table/background']) {
    try {
      const coll = await figma.variables.getVariableCollectionByIdAsync(
        vars[varName].variableCollectionId
      );
      const mode = coll?.modes.find((m) => m.name === PLAN.appearance)?.modeId;
      if (mode) root.setExplicitVariableModeForCollection(coll, mode);
      else warnings.push(`appearance mode "${PLAN.appearance}" not found on ${coll?.name}`);
    } catch (error) {
      warnings.push(`appearance mode not applied: ${error.message}`);
    }
  }
  const open = PLAN.appearance === 'Open';
  const created = [root.id];

  // A row draws no line of its own: its cells do, as in the code, so a column can leave its out.
  const rowFrame = (name, fillVar, heightVar = 'table/row-height') => {
    const f = figma.createAutoLayout('HORIZONTAL', { name });
    root.appendChild(f);
    f.fills = [bound(fillVar, f)];
    f.resize(200, 48);
    f.primaryAxisSizingMode = 'AUTO';
    f.counterAxisSizingMode = 'FIXED';
    f.setBoundVariable('height', vars[heightVar]);
    created.push(f.id);
    return f;
  };
  // Cells without the line under their row: the columns the table's rule leaves out, and every
  // cell of the last row of a section (the table's end, or a group's header next).
  const noLine = (inst) => {
    inst.strokes = [];
  };
  // `line`: the colour of the line under a select or expand cell, or null for none. The open
  // appearance draws none under them, as in the code.
  const utility = async (parent, name, control, line) => {
    const f = figma.createAutoLayout('HORIZONTAL', { name });
    f.primaryAxisAlignItems = 'CENTER';
    f.counterAxisAlignItems = 'CENTER';
    f.fills = [];
    parent.appendChild(f);
    f.resize(40, 48);
    f.layoutSizingHorizontal = 'FIXED';
    f.layoutSizingVertical = 'FILL';
    f.setBoundVariable('width', vars['table/utility-width']);
    if (line && !open) {
      f.strokes = [bound(line, f)];
      f.strokeAlign = 'INSIDE';
      f.strokeTopWeight = 0;
      f.strokeLeftWeight = 0;
      f.strokeRightWeight = 0;
      f.setBoundVariable('strokeBottomWeight', vars['table/border-width']);
    }
    if (control) f.appendChild((await pick(...control)).createInstance());
    created.push(f.id);
    return f;
  };
  // Utility columns (always table/utility-width, 40px at every density): 'header' (select-all,
  // empty expand), 'body' (select, expand toggle) or 'spacer' (the header-group row keeps the
  // columns aligned but shows no control). Every body row of an expandable table gets a toggle;
  // rows that cannot expand (features.expandable.when fails) get the ghosted Disabled one.
  const utilities = async (parent, kind, canExpand = true, last = false) => {
    const line =
      kind === 'header'
        ? vars['table/border']
        : kind === 'body' && !last
          ? vars['table/row/divider']
          : null;
    if (PLAN.selection) {
      const control =
        PLAN.selection && kind !== 'spacer' ? ['Table/Selection Control', 'State=Unchecked'] : null;
      await utility(parent, kind === 'body' ? 'Select' : 'Select All', control, line);
    }
    if (PLAN.expandable) {
      const variant = `Expanded=False, Disabled=${canExpand ? 'False' : 'True'}`;
      const control = kind === 'body' ? ['Table/Expand Toggle', variant] : null;
      await utility(parent, 'Expand', control, line);
    }
  };
  const bindColumn = (inst, i) => {
    inst.layoutSizingHorizontal = 'FIXED';
    inst.layoutSizingVertical = 'FILL';
    inst.setBoundVariable('width', columnVars[i]);
  };
  const swapIcon = async (inst, name, colorVar) => {
    const iconComp = await iconComponent(name);
    if (!iconComp) {
      warnings.push(`icon "${name}" has no Icon/* component (run pnpm figma:icons)`);
      return;
    }
    const key = Object.keys(inst.componentProperties).find((k) => k.split('#')[0] === 'Icon');
    if (!key) {
      warnings.push(`${inst.name}: no Icon property to swap`);
      return;
    }
    inst.setProperties({ [key]: iconComp.id });
    const slot = inst.findOne(
      (n) => n.type === 'INSTANCE' && n.componentPropertyReferences?.mainComponent === key
    );
    if (!slot) return;
    for (const v of slot.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) {
      if (v.strokes.length) v.strokes = [bound(vars[colorVar], v)];
      if (v.fills.length && v.fills[0].type === 'SOLID') v.fills = [bound(vars[colorVar], v)];
    }
  };

  // Fill a Cell or Card Field instance: plain text into Value, or swap the Content slot.
  const applyContent = async (inst, spec, where) => {
    if (spec.kind === 'text') {
      inst.setProperties(propsByName(inst, { Value: spec.value }));
      return;
    }
    // Re-resolve the set on every use: in a consumer file an import handle can be replaced after
    // an instance swap, so never trust a cached node across writes. Read what we need from the
    // target component before the swap.
    const comp = variantOf(await setNode(spec.set), spec.variant);
    const compFacts = {
      id: comp.id,
      fills: comp.fills,
      autoLayout: Boolean(comp.layoutMode && comp.layoutMode !== 'NONE'),
    };
    inst.setProperties(
      propsByName(inst, { Value: '', 'Custom content': true, Content: compFacts.id })
    );
    // The slot is the nested instance wired to the INSTANCE_SWAP property (its layer name can
    // change when the swap target equals the default component).
    const content = inst.findOne(
      (n) => n.type === 'INSTANCE' && Boolean(n.componentPropertyReferences?.mainComponent)
    );
    // The Value text stays visible next to custom content and an empty text still has width, so
    // hide the text bound to the Value property (a Card Field also has a Label text).
    const valueKey = Object.keys(inst.componentProperties).find((k) => k.split('#')[0] === 'Value');
    const valueText = inst.findOne(
      (n) => n.type === 'TEXT' && n.componentPropertyReferences?.characters === valueKey
    );
    if (valueText) valueText.visible = false;
    if (!content) {
      warnings.push(`${where}: Content slot not found`);
      return;
    }
    // Swaps drop the opacity of a variable-bound fill and carry fills into later swaps; copy the
    // target component's own fills onto the slot (content components keep backgrounds in children).
    content.fills = compFacts.fills;
    if (spec.props && Object.keys(spec.props).length) {
      content.setProperties(propsByName(content, spec.props));
    }
    // A swapped slot keeps the previous instance size and resize() is ignored on a nested swapped
    // instance, so every Cell Content component is an auto-layout frame: fill-width content
    // stretches to the cell, everything else hugs its own content.
    if (spec.fillWidth) content.layoutSizingHorizontal = 'FILL';
    else if (compFacts.autoLayout) {
      content.layoutSizingHorizontal = 'HUG';
      content.layoutSizingVertical = 'HUG';
    } else warnings.push(`${spec.set}: not an auto-layout component, size cannot be applied`);
    if (typeof spec.fill === 'number') {
      const fill = content.findOne((n) => n.name === 'Fill');
      if (fill) fill.resize(Math.max(0, Math.round(fill.parent.width * spec.fill)), fill.height);
    }
    // Icons: swap the Icon slot(s) to the Lucide `Icon/<name>` component and recolour the strokes.
    if (spec.icon) await swapIcon(content, spec.icon, 'table/text/muted');
    if (Array.isArray(spec.icons)) {
      for (let k = 0; k < spec.icons.length; k += 1) {
        const name = spec.icons[k];
        const button = content.findOne(
          (n) => n.type === 'INSTANCE' && n.name === `Action ${k + 1}`
        );
        if (button && name) await swapIcon(button, name, 'table/text/default');
      }
    }
  };

  // ---- Header group row + header row (table layout only; the stacked layout hides the header).
  if (!stacked) {
    if (PLAN.headerGroups.length) {
      const groupRow = rowFrame(
        'Header Group Row',
        vars['table/header/background'],
        'table/header-group-height'
      );
      await utilities(groupRow, 'spacer');
      for (const g of PLAN.headerGroups) {
        const inst = (
          await pick('Table/Header Group Cell', `Empty=${g.title ? 'False' : 'True'}`)
        ).createInstance();
        inst.name = g.title ? `Group · ${g.title}` : 'Group · (empty)';
        groupRow.appendChild(inst);
        if (g.title) inst.setProperties(propsByName(inst, { Label: g.title }));
        inst.layoutSizingHorizontal = 'FIXED';
        inst.layoutSizingVertical = 'FILL';
        let width = 0;
        for (let i = g.from; i < g.from + g.span; i += 1) width += PLAN.columns[i].widthPx;
        inst.resize(width, inst.height);
        created.push(inst.id);
      }
    }
    const header = rowFrame('Header Row', vars['table/header/background']);
    await utilities(header, 'header');
    for (let i = 0; i < PLAN.columns.length; i += 1) {
      const c = PLAN.columns[i];
      const inst = (
        await pick('Table/Header Cell', `Sort=None, Align=${c.align}`)
      ).createInstance();
      inst.name = `Header ${i + 1} · ${c.id}`;
      header.appendChild(inst);
      inst.setProperties(propsByName(inst, { Label: c.label, Sortable: c.sortable }));
      bindColumn(inst, i);
      if (!c.divider) noLine(inst);
      if (c.edge)
        await inst.setEffectStyleIdAsync(await effectStyleId(`Table/Pinned Edge/${c.edge}`));
      created.push(inst.id);
    }
  }

  // ---- Body: sections (group rows) of rows or cards.

  const tableRow = async ({ cells: specs, canExpand, active }, r, last) => {
    const row = rowFrame(
      `Row ${r + 1}${active ? ' (active)' : ''}`,
      vars[active ? 'table/row/background-active' : 'table/row/background']
    );
    await utilities(row, 'body', canExpand, last);
    const cells = [];
    for (let i = 0; i < specs.length; i += 1) {
      const c = PLAN.columns[i];
      const inst = (
        await pick('Table/Cell', `Align=${c.align}, Emphasis=${c.emphasis}`)
      ).createInstance();
      inst.name = `Cell ${i + 1} · ${c.id}`;
      row.appendChild(inst);
      if (last || !c.divider) noLine(inst);
      created.push(inst.id);
      cells.push({ inst, spec: specs[i], c, i, where: `Row ${r + 1} / ${c.id}` });
    }
    return cells;
  };
  const card = async ({ cells: specs, canExpand, active }, r) => {
    const f = figma.createAutoLayout('VERTICAL', { name: `Card ${r + 1}`, itemSpacing: 6 });
    root.appendChild(f);
    f.layoutSizingHorizontal = 'FILL';
    f.fills = [bound(vars[active ? 'table/row/background-active' : 'table/row/background'], f)];
    for (const k of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) {
      f.setBoundVariable(k, vars['table/cell-padding-x']);
    }
    f.strokes = [bound(vars['table/row/divider'], f)];
    f.strokeAlign = 'INSIDE';
    f.strokeTopWeight = 0;
    f.strokeLeftWeight = 0;
    f.strokeRightWeight = 0;
    f.setBoundVariable('strokeBottomWeight', vars['table/border-width']);
    created.push(f.id);
    const titleSpec = stacked.titleIndex >= 0 ? specs[stacked.titleIndex] : null;
    const title = titleSpec && titleSpec.kind === 'text' ? titleSpec.value : '';
    if (title || PLAN.selection || PLAN.expandable) {
      const head = (await setNode('Table/Card Header')).createInstance();
      head.name = 'Card Header';
      f.appendChild(head);
      head.setProperties(
        propsByName(head, {
          Title: title,
          Selectable: PLAN.selection,
          Expandable: PLAN.expandable,
        })
      );
      head.layoutSizingHorizontal = 'FILL';
      created.push(head.id);
      if (PLAN.expandable && !canExpand) {
        const toggle = head.findOne(
          (n) => n.type === 'INSTANCE' && n.mainComponent?.parent?.name === 'Table/Expand Toggle'
        );
        if (toggle) toggle.setProperties(propsByName(toggle, { Disabled: 'True' }));
        else warnings.push(`Card ${r + 1}: no expand toggle in the card header to disable`);
      }
    }
    const fields = [];
    for (let i = 0; i < specs.length; i += 1) {
      if (i === stacked.titleIndex && title) continue;
      const c = PLAN.columns[i];
      const inst = (
        await pick('Table/Card Field', `Emphasis=${c.emphasis === 'Low' ? 'Low' : 'Normal'}`)
      ).createInstance();
      inst.name = `Field · ${c.id}`;
      f.appendChild(inst);
      inst.setProperties(propsByName(inst, { Label: c.label }));
      inst.layoutSizingHorizontal = 'FILL';
      created.push(inst.id);
      fields.push({ inst, spec: specs[i], c, i, where: `Card ${r + 1} / ${c.id}` });
    }
    return fields;
  };

  let r = 0;
  for (const section of PLAN.sections) {
    if (section.label !== undefined) {
      const g = (await pick('Table/Group Row', 'Collapsed=False')).createInstance();
      g.name = `Group Row · ${section.label}`;
      root.appendChild(g);
      g.setProperties(propsByName(g, { Label: section.label, Count: String(section.count) }));
      g.layoutSizingHorizontal = 'FILL';
      created.push(g.id);
    }
    for (const [k, row] of section.rows.entries()) {
      const last = k === section.rows.length - 1;
      const cells = stacked ? await card(row, r) : await tableRow(row, r, last);
      for (const { inst, spec, c, i, where } of cells) {
        await applyContent(inst, spec, where);
        if (!stacked) {
          bindColumn(inst, i);
          if (c.edge) {
            await inst.setEffectStyleIdAsync(await effectStyleId(`Table/Pinned Edge/${c.edge}`));
          }
        }
      }
      r += 1;
    }
  }

  for (const name of unresolved)
    warnings.push(`${name}: no colour to resolve, base colour is black`);
  await root.screenshot({ scale: 1 });
  return {
    createdNodeIds: created,
    rootId: root.id,
    columnsModeId: modeId,
    width: root.width,
    height: root.height,
    warnings,
  };
};
