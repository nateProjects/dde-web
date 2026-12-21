// Mol (web) — turn-based battle, ported from the Dungeon Delver Engine's battle_ui.
//  - initiative: d20 + DEX modifier, descending
//  - everyone starts in the back line; Move toggles front/back once per turn
//  - melee needs at most one combatant in the back line (both back = too far);
//    both in front = attacks roll with advantage (an engine quirk, kept on purpose)
//  - one action per turn: Attack or Cast. Natural 1 always misses, natural 20 always hits.
//  - enemies advance to the front (casters stay back) and hit a random living party member
(function (root) {
  'use strict';
  const { el } = UI;

  const mk = (ch, isParty) => {
    const max = R.maxHp(ch);
    return { ch, isParty, hp: max, max, ac: R.armorClass(ch), back: true, alive: true, init: 0, card: null };
  };
  const dist = (a, b) => (a.back ? 1 : 0) + (b.back ? 1 : 0);

  async function run(partyChars, foeChars) {
    const party = partyChars.map((c) => mk(c, true));
    const foes = foeChars.map((c) => mk(c, false));
    const all = [...party, ...foes];

    // ---- initiative -------------------------------------------------------
    all.forEach((c, i) => { c.idx = i; c.init = R.abilityCheck(c.ch, 'dex').total; });
    const order = [...all].sort((a, b) => b.init - a.init || b.idx - a.idx);
    {
      const box = await UI.page([], { wait: false });
      box.append(el('h2', '', 'Initiative'));
      const t = el('table', 'init');
      order.forEach((c) => {
        const tr = el('tr', c.isParty ? 'ally' : 'foe');
        tr.append(el('td', '', String(c.init)), el('td', '', c.ch.name));
        t.append(tr);
      });
      box.append(t, el('div', 'more', '▸ press any key'));
      await UI.anyKey();
    }

    // ---- layout -----------------------------------------------------------
    const s = UI.reset('battle');
    UI.setTitle(UI.brand || 'Dungeon Delver', 'Battle');
    const wrap = el('div', 'battle');
    const colP = el('section', 'col party'), colF = el('section', 'col foes');
    colP.append(el('h3', '', 'Your party')); colF.append(el('h3', '', 'Enemies'));
    const panel = el('section', 'actions');
    const turnEl = el('div', 'turn'), amenu = el('div', 'amenu'), detail = el('div', 'detail');
    const logEl = el('div', 'log');
    panel.append(turnEl, amenu, detail);
    wrap.append(colP, colF, panel, logEl);
    s.append(wrap);

    all.forEach((c) => {
      const card = el('div', 'card ' + (c.isParty ? 'ally' : 'foe'));
      card.append(el('div', 'nm'), el('div', 'bar'), el('div', 'meta'));
      card.firstChild.nextSibling.append(el('i'));
      card.addEventListener('click', (e) => { e.stopPropagation(); UI.Input.emit({ t: 'card', c }); });
      (c.isParty ? colP : colF).append(card);
      c.card = card;
    });

    let cur = null;
    const paint = (active) => all.forEach((c) => {
      cur = active;
      const k = c.card;
      k.classList.toggle('dead', !c.alive);
      k.classList.toggle('active', c === active);
      k.querySelector('.nm').textContent = c.ch.name;
      k.querySelector('.bar i').style.width = (100 * c.hp / c.max) + '%';
      k.querySelector('.meta').textContent =
        `${R.className(c.ch)} L${c.ch.level} · HP ${c.hp}/${c.max} · AC ${c.ac} · ${!c.alive ? (c.isParty ? 'Down' : 'Dead') : c.back ? 'Back line' : 'Front line'}`;
    });
    const log = (text, cls) => { const d = el('div', cls || '', text); logEl.append(d); while (logEl.children.length > 7) logEl.firstChild.remove(); };
    const clearLog = () => logEl.replaceChildren();
    const alive = (list) => list.filter((c) => c.alive);

    // pick one of `list` with arrows/tap; Esc cancels (returns null)
    async function choose(list, label, cancellable = true) {
      let i = 0;
      const show = () => {
        paint(cur);
        list.forEach((c) => c.card.classList.toggle('sel', c === list[i]));
        detail.replaceChildren(UI.statBlock(list[i].ch, list[i].hp));
      };
      show();
      amenu.replaceChildren(el('div', 'choose', label + '  (← → pick, Enter confirm' + (cancellable ? ', Esc cancel' : '') + ')'));
      let res;
      for (;;) {
        const ev = await UI.Input.next();
        if (ev.t === 'card') { const j = list.indexOf(ev.c); if (j >= 0) { if (j === i) { res = list[i]; break; } i = j; show(); } continue; }
        if (ev.t !== 'key') continue;
        if (ev.k === 'left' || ev.k === 'up') { i = (i + list.length - 1) % list.length; show(); }
        else if (ev.k === 'right' || ev.k === 'down') { i = (i + 1) % list.length; show(); }
        else if (ev.k === 'ok') { res = list[i]; break; }
        else if (ev.k === 'back' && cancellable) { res = null; break; }
      }
      all.forEach((c) => c.card.classList.remove('sel'));
      detail.replaceChildren(); amenu.replaceChildren();
      return res;
    }
    // ---- resolution -------------------------------------------------------
    function damage(att, tgt, dmg) {
      tgt.hp = Math.max(0, tgt.hp - dmg);
      log(`${att.ch.name} deals ${dmg} damage to ${tgt.ch.name}.`, 'dmg');
      if (tgt.hp === 0) { tgt.alive = false; log(tgt.isParty ? `${tgt.ch.name} is down!` : `${tgt.ch.name} is slain!`, 'kill'); }
    }
    // d20 attack incl. nat1/nat20 and advantage; returns true on hit
    function attackRoll(att, tgt, bonus, label) {
      const adv = dist(att, tgt) === 0;
      const a = R.d(20), b = adv ? R.d(20) : a, r = Math.max(a, b);
      const total = r + bonus;
      let hit = r === 20 || (r !== 1 && total >= tgt.ac);
      const tag = adv ? ` (advantage: ${a}, ${b})` : '';
      const note = r === 20 ? ' Critical!' : r === 1 ? ' Fumble!' : '';
      log(`${att.ch.name} ${label} ${tgt.ch.name}: rolled ${r}${bonus ? R.fmtMod(bonus) + '=' + total : ''}${tag} vs AC ${tgt.ac}.${note} ${hit ? 'Hit!' : 'Miss.'}`, hit ? 'hit' : 'miss');
      return hit;
    }
    function meleeAttack(att, tgt) {
      if (attackRoll(att, tgt, 0, 'attacks')) damage(att, tgt, R.meleeDamage(att.ch));
    }
    function castSpell(att, tgt, sp) {
      const S = R.SPELLS[sp];
      if (S.kind === 'attack') {
        if (attackRoll(att, tgt, R.spellAttackBonus(att.ch, sp), 'casts ' + S.name + ' at')) damage(att, tgt, R.spellDamage(sp));
      } else {
        const dc = R.spellSaveDC(att.ch, sp), sv = R.abilityCheck(tgt.ch, S.save);
        const saved = sv.total >= dc;
        log(`${att.ch.name} casts ${S.name} at ${tgt.ch.name}: ${R.ABILITY_SHORT[S.save]} save ${sv.roll}${R.fmtMod(sv.mod)}=${sv.total} vs DC ${dc}. ${saved ? 'Saved.' : 'Failed!'}`, saved ? 'miss' : 'hit');
        if (!saved) damage(att, tgt, R.spellDamage(sp));
      }
    }

    // ---- turns ------------------------------------------------------------
    async function playerTurn(c) {
      let acted = false, moved = false;
      for (;;) {
        paint(c);
        turnEl.textContent = `${c.ch.name}’s turn`;
        const sp = R.spellOf(c.ch);
        const pick = await UI.menu([
          { value: 'attack', label: 'Attack', disabled: acted },
          { value: 'cast', label: sp ? `Cast (${R.SPELLS[sp].name})` : 'Cast', disabled: acted || !sp },
          { value: 'move', label: c.back ? 'Move to front line' : 'Move to back line', disabled: moved },
          { value: 'inspect', label: 'Inspect' },
          { value: 'end', label: 'End turn' },
        ], { host: amenu });
        amenu.replaceChildren();
        if (pick === 'end') return;
        if (pick === 'move') { c.back = !c.back; moved = true; log(`${c.ch.name} moves to the ${c.back ? 'back' : 'front'} line.`); continue; }
        if (pick === 'inspect') { await choose(all.filter((x) => x.alive), 'Inspect who?'); paint(c); continue; }
        const tgt = await choose(alive(foes), pick === 'cast' ? `Cast ${R.SPELLS[sp].name} at` : 'Attack');
        paint(c);
        if (!tgt) continue;
        if (pick === 'attack' && dist(c, tgt) === 2) { clearLog(); log('Too far! One of you needs to move to the front line.', 'miss'); continue; }
        clearLog();
        if (pick === 'attack') meleeAttack(c, tgt); else castSpell(c, tgt, sp);
        acted = true;
        paint(c);
        if (!alive(foes).length) return;
      }
    }

    async function enemyTurn(c) {
      paint(c);
      turnEl.textContent = `${c.ch.name}’s turn`;
      clearLog();
      if (c.back && !['wizard', 'cleric'].includes(c.ch.cls)) { c.back = false; log(`${c.ch.name} advances.`); }
      const targets = alive(party);
      const tgt = targets[Math.floor(R.rng() * targets.length)];
      meleeAttack(c, tgt);
      paint(c);
      amenu.replaceChildren(el('div', 'more', '▸'));
      await UI.anyKey();
      amenu.replaceChildren();
    }

    // ---- main loop --------------------------------------------------------
    let t = 0;
    paint(null);
    for (;;) {
      const c = order[t % order.length];
      t++;
      if (c.alive) {
        if (c.isParty) { clearLog(); await playerTurn(c); } else await enemyTurn(c);
      }
      paint(null);
      if (!alive(party).length) {
        await UI.page(['Game Over'], { cls: 'over' });
        return false;
      }
      if (!alive(foes).length) return true;
    }
  }

  root.Battle = { run };
})(window);
