// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { create, recession } = globalThis.RezicsLithograph;
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const stock = '#FFEAC0',
    art = 'M14 14H946V526H14Z';
  const key = '#142636',
    light = '#fff0c5';

  function plate(ctx, params, inks, paint) {
    const r = params.drift;
    const p = create(ctx, { inks, shifts: { signal: [r, -0.34 * r], gold: [-0.42 * r, 0.6 * r] } });
    ctx.fillStyle = inks.paper || stock;
    ctx.fillRect(0, 0, 960, 540);
    p.mask(art, () => paint(p));
    p.tooth(params.grain, 17);
  }
  function move(ctx, x, y, angle, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    draw();
    ctx.restore();
  }

  // The near face is held in frame. Spacing between successive wheels shrinks
  // twice, once for size and once as the side turns away from the viewer.
  function drivers(ctx, p, t, bad) {
    const project = recession(-125, 298, 0.224);
    const { oval, stroke, fill } = p;
    const crank = [];
    for (let n = 3; n >= 0; n--) {
      const [x, y, k] = project(542, 410, n);
      const sx = bad ? 1 : k * k,
        sy = bad ? 1 : k;
      const cy = bad ? 410 : y;
      const phase = t * 4;
      crank.push([x + sx * 25 * cos(phase), cy + sy * 25 * sin(phase)]);
      move(ctx, x, cy, 0, () => {
        ctx.scale(sx, sy);
        oval(0, 0, 56, 59, 'ink');
        oval(0, 0, 54, 57, 'steel');
        oval(0, 0, 51, 54, 'ink');
        oval(0, 0, 47, 50, 'signal');
        oval(0, 0, 42, 45, 'ink');
        ctx.save();
        ctx.scale(0.94, 1);
        ctx.rotate(phase);
        for (let i = 0; i < 14; i++) {
          fill([-4, 0, -2.5, 46, 2.5, 46, 4, 0], 'signal');
          ctx.rotate(tau / 14);
        }
        fill('M-42 -11A44 44 0 0 0 -9 43L-6 27Q-24 24 -26 -7Z', 'signal');
        ctx.restore();
        oval(0, 0, 11, 12, 'steel');
        oval(0, 0, 6, 7, 'ink');
      });
    }
    for (let i = 1; i < crank.length; i++) {
      const [x, y] = crank[i],
        [a, b] = crank[i - 1];
      const d = 'M' + a + ' ' + b + 'L' + x + ' ' + y;
      stroke(d, 'ink', 4 + 2.5 * i);
      stroke(d, 'steel', 2 + 2 * i);
      oval(a, b, 3 + i, 4 + i, 'steel');
      oval(a, b, 1 + i * 0.55, 2 + i * 0.55, 'ink');
    }
    const [x, y] = crank[crank.length - 1];
    const end = x + Math.sqrt(162 ** 2 - (y - 417) ** 2);
    const d = 'M' + x + ' ' + y + 'L' + end + ' 417';
    stroke(d, 'ink', 19);
    stroke(d, 'gold', 11);
    oval(x, y, 12, 12, 'steel');
    oval(x, y, 7, 7, 'ink');
    oval(x, y, 3, 3, 'paper');
    fill([end - 28, 405, end + 24, 405, end + 24, 429, end - 28, 429], 'steel');
  }

  function boiler(ctx, p, t) {
    const { oval, stroke, fill, title } = p;
    // The crown, handrails, pressure dome and chimney.
    fill('M316 241L338 216L666 159L687 386L314 344Z', 'ink');
    fill('M317 252L341 222L650 167L635 290L317 291Z', '#3a6069');
    fill('M308 234L660 161L647 186L310 247Z', 'steel');
    fill('M315 245L660 176L637 185L315 248Z', 'paper');
    fill('M318 274L605 254L598 263L318 280Z', 'ink');
    fill('M316 287L628 283L611 330L317 313Z', '#213c4a');
    for (const [x, y, h] of [
      [370, 224, 104],
      [425, 211, 125],
      [486, 198, 142],
      [554, 184, 170],
    ]) {
      const d = 'M' + x + ' ' + y + 'q-87 ' + h * 0.46 + ' -11 ' + h;
      stroke(d, 'ink', 9);
      stroke(d, 'gold', 3.3);
    }
    stroke('M319 257L625 213', 'ink', 5);
    stroke('M319 255L625 211', 'gold', 2.6);
    for (let i = 0; i < 5; i++) {
      const x = 342 + i * 49;
      oval(x, 252 - i * 7, 2.8, 4, 'ink');
    }
    fill('M387 215L393 187C395 157 440 150 448 177L456 202Z', 'ink');
    fill('M400 189Q402 166 426 167L413 178L411 202L398 207Z', 'steel');
    fill('M386 209L454 195L455 202L387 216Z', 'signal');
    fill('M475 197L480 169L492 166L499 191Z', 'ink');
    fill('M477 166L493 162L493 168L477 172Z', 'gold');
    fill('M516 185L528 171L520 123L512 116L512 106L583 98L582 111L576 118L578 160L596 172Z', 'ink');
    fill('M524 121L540 119L544 170L533 173Z', 'steel');
    fill('M515 107L581 100L581 106L515 113Z', 'gold');
    fill('M527 143L577 135L577 146L528 153Z', 'signal');
    stroke('M357 234L375 200L375 183L365 185', 'ink', 6);

    // Smokebox door in foreshortened rings.
    oval(678, 275, 117, 127, 'ink');
    oval(681, 274, 112, 122, 'gold');
    oval(685, 275, 109, 121, 'ink');
    oval(689, 273, 101, 113, 'steel');
    oval(692, 277, 99, 111, 'ink');
    oval(692, 275, 91, 103, '#203f4c');
    fill('M622 309Q679 362 775 241Q796 315 739 362L693 383L646 360Z', 'ink');
    for (let i = 0; i < 30; i++) {
      const a = (tau * i) / 30;
      oval(692 + 95 * cos(a), 276 + 107 * sin(a), 2.2, 2.6, i > 15 ? 'steel' : '#4a6470');
    }
    stroke('M618 238L656 238M613 260L648 260M624 313L665 313M746 312L764 312', 'ink', 10);
    stroke('M618 235L655 235M613 257L647 257M624 310L665 310M746 309L764 309', 'steel', 2);
    oval(694, 276, 29, 32, 'ink');
    oval(695, 275, 24, 27, 'gold');
    oval(695, 275, 19.5, 22, 'signal');
    stroke('M679 290L713 257M690 253L704 295', 'ink', 5.5);
    oval(695, 275, 7, 7, 'paper');
    fill('M660 321L729 321L727 348L661 348Z', 'gold');
    fill('M663 323L726 323L725 346L664 346Z', 'ink');
    title('401', 674, 327, 43, 15, 'paper', { tracking: 12 });
    fill('M633 166L639 144L685 140L699 165Z', 'ink');
    oval(659, 159, 34, 34, 'ink');
    oval(671, 158, 33, 34, 'ink');
    oval(671, 158, 28, 29, 'gold');
    oval(672, 158, 24, 25, 'signal');
    oval(673, 157, 21, 22, 'paper');
    oval(678, 151, 10, 11, '#fffdec');
    const flash = Math.max(0, cos(2 * t)) ** 18;
    if (flash > 0.005) {
      fill('M669 113L677 151L728 158L676 163L671 196L667 164L627 157L666 153Z', '#fffce2', flash);
    }
  }

  function express(ctx, frame, params, bad) {
    const u = frame / 144,
      t = tau * u;
    plate(ctx, params, { ink: key, paper: light, signal: '#df3825', gold: '#f7ad3f', steel: '#88abb1' }, (p) => {
      const { fill, oval, stroke, title, wash } = p;
      fill(art, '#86c4c0');
      wash(art, '#177790', 0, 17, 0, 275, params.sky);
      wash(art, 'paper', 0, 302, 0, 140, 0.9);
      oval(799, 153, 115 * params.disc, 115 * params.disc, 'gold');
      move(ctx, 8 * sin(t), 0, 0, () => {
        fill('M460 64L671 53L820 56L682 59Z M739 88L958 77V83Z M206 181L50 186L-15 178Z', 'paper', 0.83);
        fill(
          'M-30 260L35 230L70 235L136 186L170 206L184 201L247 244L282 236L342 197L407 219L483 182L551 228L724 134L779 166L802 156L938 218L975 193V399H-30Z',
          '#699da9',
        );
        fill(
          'M-30 260L35 230L70 235L136 186L170 206L184 201L247 244L196 226L206 238L160 214L170 228L135 199L109 224L125 217L97 245L56 244Z',
          'paper',
        );
        fill('M136 186L107 241L85 247L102 230L62 247L74 235Z', '#397a90');
        fill(
          'M452 258L586 143L613 151L671 107L703 113L779 42L796 59L810 59L862 129L889 111L924 147L968 119L984 322L693 366Z',
          '#427d91',
        );
        fill(
          'M467 247L586 143L613 151L671 107L703 113L779 42L796 59L810 59L862 129L889 111L924 147L968 119L946 148L931 149L969 187L901 153L929 195L888 157L887 186L868 151L846 149L823 112L838 158L800 111L805 140L779 80L751 111L772 101L713 163L723 137L684 154L694 131L662 144L644 168L647 140L620 167L589 158L594 171Z',
          'paper',
        );
        fill(
          'M779 42L760 105L746 123L719 133L739 105L699 136L707 116Z M810 59L822 114L842 128Z M889 111L882 143L858 157Z',
          '#a1c7be',
        );
        fill('M764 255L834 179L850 209L911 170L986 204V419H770Z', '#2e6275');
        fill('M779 285L866 231L910 234L976 190V407H775Z', '#214453');
        fill('M789 348L874 311L939 286L976 250L980 460L770 399Z', 'steel');
        fill('M786 361L872 330L933 317L978 303V339L904 335L833 360Z', 'paper');
      });
      // Far passenger stock runs all the way into the trim.
      fill('M-20 290L281 220L280 388L-20 323Z', 'ink');
      for (const x of [33, 51, 80, 108, 154, 190, 222]) {
        const k = (x + 125) / 360,
          y = 298 + k * 77;
        oval(x, y, 15 * k, 15 * k, 'ink');
        oval(x, y, 9 * k, 10 * k, 'steel');
        oval(x, y, 7 * k, 8 * k, 'ink');
      }
      fill('M-14 298L268 242L266 336L-14 310Z', 'signal');
      fill('M-8 302L268 258L265 300L-10 310Z', 'gold');
      const row = recession(-125, 298, 0.097);
      for (let i = 0; i < 32; i++) {
        const [x, y, k] = row(234, 263, i);
        fill([x - 19 * k * k, y + 2 * k, x, y, x, 297, x - 19 * k * k, 297], 'ink');
      }
      fill('M-20 314L278 344L265 356Z', 'gold');
      fill('M231 233L323 207L354 246L353 337L241 336Z', 'ink');
      fill('M224 239L229 223L325 196L356 207L351 214L321 209Z', 'ink');
      fill('M229 223L323 196L333 198L227 230Z', 'steel');
      fill('M251 247L279 241L280 284L252 286Z M286 239L314 234L315 281L287 284Z', 'gold');
      fill('M255 247L277 243L276 256L255 276Z M290 240L312 236L311 252L290 274Z', 'paper');
      fill('M264 287L266 272Q273 265 269 261Q267 252 276 256L281 264L278 269L281 288Z', 'ink');
      fill('M246 303L312 301L310 321L246 319Z', 'signal');
      title('401', 267, 306, 25, 10, 'paper');
      // Rails and cross ties recede to the same point as the axles.
      fill('M-30 316L972 518L975 560H-30Z', 'ink');
      const ties = recession(-125, 298, 0.146);
      for (let i = 35; i >= 0; i--) {
        const z = i + ((u * 14) % 1) - 1,
          point = (x, y, dz = 0) => ties(x, y, z + dz).slice(0, 2);
        fill(
          [...point(931, 494), ...point(669, 537), ...point(669, 537, 0.3), ...point(931, 494, 0.3)],
          '#8b3d2b',
        );
      }
      fill('M-15 321L961 507L961 518L-15 324Z', 'gold');
      fill('M-13 325L843 540H804L-13 328Z', 'steel');
      fill('M-12 329L799 540H744L-12 333Z', '#314452');
      fill('M-20 340L551 540H468L-20 347Z', '#29495a');
      // Steam boils up from the lip and breaks into broad, curling masses.
      const cloud = (dy, ink, h) => {
        for (let i = 0; i < 19; i++) {
          const v = ((i + u * 6) % 19) / 19,
            size = 11 + 23 * Math.sqrt(v) + 8 * sin(v * 20 + t);
          const x = 548 - 188 * v,
            y = 106 - 188 * v + 7 * sin(v * 13 + t);
          const k = Math.min(1, 4 * (1 - v));
          oval(x, y + dy, size * 1.72 * k, size * h * k, ink);
        }
      };
      cloud(11, '#b1cec0', 0.82);
      cloud(0, 'paper', 0.85);
      // The rising title holds the quiet patch to the left of the plume.
      title('ALPINA', 48, 49, 306, 78, 'ink', { lean: 0.08, tracking: 2, rise: 6 });
      title('ALPINA', 45, 46, 306, 78, 'paper', { lean: 0.08, tracking: 2, rise: 6 });
      title('THE SUMMIT EXPRESS', 50, 141, 303, 14, 'ink', { tracking: 16, rise: 6 });
      fill('M48 164L353 158L353 160L48 166Z', 'signal');
      // Leading truck and steel chassis.
      fill('M227 328L624 344L783 384L782 453L663 487L581 464L591 404L319 361L221 356Z', 'ink');
      oval(669, 432, 53, 54, 'ink');
      oval(669, 432, 47, 48, 'steel');
      oval(669, 432, 44, 44, 'ink');
      oval(669, 432, 27, 26, 'signal');
      oval(669, 432, 10, 11, 'ink');
      drivers(ctx, p, t, bad);
      move(ctx, 0, -1.15 * sin(8 * t), 0, () => {
        boiler(ctx, p, t);
        fill('M228 324L610 348L654 377L228 335Z', 'ink');
        fill('M226 323L598 347L619 353L226 327Z', 'gold');
        fill('M224 333L600 365L619 386L225 340Z', 'signal');
        fill('M227 339L598 384L611 391L228 343Z', 'ink');
        fill('M585 354L644 378L804 368L820 401L640 421L584 393Z', 'ink');
        fill('M595 357L642 382L812 370L817 394L645 413L592 387Z', 'signal');
        fill('M639 382L812 370L816 375L641 388Z', 'gold');
        fill('M599 363L641 385L644 412L593 387Z', '#8f2923');
        // Side cylinders and front pilot.
        fill('M612 408L674 416L714 447L650 456L615 442Z', 'ink');
        fill('M601 397L665 404L681 419L678 447L599 438Z', 'steel');
        fill('M606 403L662 410L669 417L607 413Z', 'paper');
        fill('M606 419L677 428L677 445L605 439Z', '#263f4c');
        oval(605, 418, 12, 21, 'ink');
        oval(602, 418, 6, 17, 'steel');
        fill('M654 409L808 393L876 459L731 492L662 451Z', 'ink');
        fill('M672 420L808 403L864 454L732 483Z', '#813028');
        for (let n = 0; n < 11; n++) {
          const x = 672 + n * 13.6,
            y = 420 - n * 1.7;
          fill(
            [x, y, x + 6, y - 1, x + 63 - n * 0.4, y + 60 - n * 0.95, x + 55 - n * 0.4, y + 62 - n * 0.95],
            'signal',
          );
        }
        fill('M660 449L733 479L872 450L879 460L732 495L660 458Z', 'ink');
        fill('M731 480L870 449L876 453L731 486Z', 'gold');
        fill('M661 446L733 478L733 486L661 454Z', 'steel');
        for (const [x, y] of [
          [643, 389],
          [788, 375],
        ]) {
          oval(x, y, 18, 20, 'ink');
          oval(x + 6, y - 2, 16, 18, 'gold');
          oval(x + 7, y - 2, 12, 14, 'paper');
        }
        fill('M698 390L737 384L756 407L745 423L710 427L692 410Z', 'ink');
        fill('M698 390L735 385L749 399L716 401Z', 'steel');
        stroke('M712 412L741 408', 'steel', 4);
      });
      // A ribbon of lake is visible above the near pine wood.
      fill('M822 420L864 385L953 361L956 509L879 495Z', '#214453');
      fill('M869 456L928 422L958 420L961 508L858 495Z', 'ink');
      for (let n = 0; n < 9; n++) {
        const s = (n / 9 + 1 - u / 3) % 1,
          x = 838 + s * 231,
          h = 51 + 147 * s + 8 * sin((n * tau) / 3);
        const y = 422 - 42 * s;
        for (let j = 0; j < 3; j++) {
          const base = y - j * h * 0.24,
            w = (0.276 - 0.055 * j) * h;
          fill([x - w, base, x, base - h * 0.55, x + w, base], '#214453');
        }
      }
    });
  }

  function cypress(p, x, y, h, ink) {
    p.fill(
      'M' +
        x +
        ' ' +
        y +
        'q' +
        -0.15 * h +
        ' ' +
        -0.26 * h +
        ' 0 ' +
        -h +
        'q' +
        0.13 * h +
        ' ' +
        0.74 * h +
        ' ' +
        0.024 * h +
        ' ' +
        h +
        'Z',
      ink,
    );
  }

  function seaside(ctx, frame, params, bad) {
    const t = (tau * frame) / 144;
    const inks = { ink: '#103843', paper: '#fff0c5', sea: '#1788a0', signal: '#e34223', gold: '#fdbb3c' };
    plate(ctx, params, inks, (p) => {
      const { fill, oval, stroke, wash, title } = p;
      fill(art, '#ffeba9');
      wash(art, '#4cb9c6', 0, 0, 0, 266, params.sky);
      oval(671, 151, 109 * params.disc, 109 * params.disc, 'gold');
      fill('M-12 193L78 122L165 147L250 98L285 106L349 174L411 152L519 246H-10Z', '#86b4ad');
      fill('M223 124L250 98L285 106L350 174L392 188L338 173L282 121L240 119L214 150Z', 'paper', 0.73);
      fill('M643 242L738 184L793 198L856 158L903 165L965 123V273H652Z', '#77b0ad');
      fill('M660 241L830 226L912 173L960 196V287H643Z', '#338792');
      fill('M0 244H960V555H0Z', 'sea');
      wash('M0 244H960V550H0Z', '#14415b', 0, 463, 0, 258);
      fill('M449 244H965L940 248L467 253Z M712 263L897 258L846 262Z M768 281L965 275L941 279Z', 'paper');
      fill('M713 245L928 241L959 219L961 264L933 258L902 262Z', 'ink');
      // The village terraces step down to a stone quay.
      fill(
        'M-4 108L129 162L243 153L270 167L337 194L376 228L429 249L374 284L280 297L226 333L107 357L-8 400Z',
        '#da7438',
      );
      fill('M-4 164L102 181L146 207L233 190L245 212L326 219L385 242L395 256L316 262L250 323L-4 368Z', '#f7b04b');
      fill('M-5 219L64 243L104 267L146 255L186 242L278 258L249 310L114 354L-9 393Z', '#88452e');
      fill('M-2 286L52 260L88 298L142 312L238 269L185 348L103 376L-4 401Z', 'ink');
      fill('M224 315L274 267L387 253L419 244L449 244L449 252L373 262L364 274L296 293L276 316Z', 'paper');
      fill('M253 315L289 283L354 268L310 289L298 321Z', '#c3562c');
      const house = (x, y, w, h, face, roof, n) => {
        const e = w * 0.32;
        fill([x, y, x + w - e, y - 3, x + w - e, y + h, x, y + h], face);
        fill([x + w - e, y - 3, x + w, y + 5, x + w, y + h - 2, x + w - e, y + h], roof);
        fill([x - 4, y + 1, x + w * 0.36, y - 11, x + w - e, y - 4, x + w + 3, y + 6, x + w * 0.36, y - 1], roof);
        const step = (w - e) / n;
        for (let row = 0; row * 18 + 15 <= h; row++) {
          for (let i = 0; i < n; i++) {
            const s = x + (i + 0.32) * step,
              v = y + 5 + row * 18;
            fill([s, v, s + step * 0.36, v, s + step * 0.36, v + 9, s, v + 10], 'ink');
          }
        }
      };
      for (let i = 0; i < 6; i++) cypress(p, 253 + i * 13, 191 + i * 4, 40 + 8 * sin(i * 8), '#2f6051');
      for (let i = 0; i < 4; i++)
        house(243 + i * 31, 168 + i * 16, 52 - i * 4, 40 - i * 3, i % 2 ? 'gold' : 'paper', '#b7462f', 3);
      house(197, 144, 63, 49, 'paper', '#bb4426', 3);
      // Bell tower with arched windows and a ceramic spire.
      fill('M168 164L168 97L202 91L214 99V174Z', 'paper');
      fill('M201 93L215 99V170L202 182Z', '#c46534');
      fill('M163 100L189 38L219 101L200 95Z', 'signal');
      fill('M189 38L201 95L163 100Z', 'gold');
      stroke('M189 43V25M184 32H194', 'ink', 2);
      fill('M175 128V112Q179 103 183 111V127Z M188 127V110Q192 101 196 109V126Z', 'ink');
      fill('M163 132L205 128L216 131L205 134L163 137Z', 'gold');
      house(122, 158, 79, 65, 'gold', '#c24f27', 4);
      house(214, 193, 67, 58, '#ffcf78', '#b3472f', 4);
      house(292, 220, 53, 32, 'paper', '#9a4528', 3);
      house(108, 217, 78, 47, 'paper', '#9a4528', 4);
      house(170, 226, 71, 44, 'paper', '#c35130', 3);
      cypress(p, 106, 251, 137, '#296052');
      cypress(p, 131, 218, 118, '#21524c');
      for (let i = 0; i < 4; i++) cypress(p, 361 + i * 10, 245 + (i % 2) * 3, 32 + 21 * sin(i * 7), '#245247');
      // A small boat beyond the cape establishes offshore scale.
      move(ctx, 860 + 26 * sin(t), 272 + sin(3 * t), -0.05, () => {
        fill('M-39 -8L-3 -62L-5 -12Z M0 -75Q21 -57 28 -17L1 -13Z', 'paper');
        fill('M-39 -6L38 -11L24 0L-20 0Z', 'ink');
        stroke('M0 -70V-5', 'ink', 1.2);
      });
      const x = 542 + 19 * sin(t),
        y = 360 + 5 * sin(3 * t);
      for (let i = 0; i < 27; i++) {
        const y = 270 + i * 8.4,
          n = i % 6,
          q = (i * 0.618 + frame / 144) % 1;
        const w = 38 + n * 34;
        const x = q * 1130 - w;
        fill([x, y, x + w, y - 5, x + w * 0.35, y + 2], i % 4 ? 'sea' : 'paper', 0.3);
      }
      // Reflected fragments share a moving axis with the scarlet sail.
      move(ctx, x + (bad ? 293 : 0), y, 0, () => {
        for (let i = 0; i < 19; i++) {
          const k = 1 - i / 19,
            dx = 15 * sin(i * 42 + 4 * t),
            v = i * 8;
          const a = dx - k * 182 - i * 9,
            b = dx + k * 80 - i * 9;
          fill([a, v, b, v + 3 * sin(i), b - 38, v + 3, a + 19, v + 7], i % 3 ? 'signal' : 'gold', 0.83);
        }
      });
      // Curved hull, two headsails, a taut stay and a pennant.
      move(ctx, x, y, -0.046 + 0.038 * sin(t * 3 + 0.8), () => {
        const bend = 10 * sin(3 * t + 0.9);
        fill('M-229 -45Q-59 -35 203 -53L169 -7Q122 5 -136 -5Z', 'ink');
        fill('M-229 -45Q-59 -35 203 -53L198 -47Q-51 -26 -210 -38Z', 'paper');
        fill('M-151 -9L166 -17L154 -1L-108 1Z', 'signal');
        fill('M-71 -45L-61 -64L18 -66L59 -46Z', 'paper');
        fill('M-62 -47L-55 -59L-39 -60L-40 -47Z M-36 -47L-35 -60L-10 -60L-8 -47Z', 'ink');
        for (let i = 0; i < 3; i++) oval(66 + 31 * i, -31 - i, 4.5, 3.3, 'paper');
        stroke('M-205 -45L28 -319L200 -53', 'ink', 1.4);
        stroke('M29 -317L12 -46', 'ink', 5);
        stroke('M-172 -71L14 -63', 'ink', 3);
        fill('M27 -314Q-10 -317 -43 -302Q-6 -306 26 -299Z', 'signal');
        const sail = 'M21 -298Q-109 -204 ' + (-173 + bend) + ' -76Q-83 -94 9 -68Z';
        fill(sail, 'signal');
        p.mask(sail, () => {
          fill('M18 -303Q-24 -133 -169 -74L-201 -99L-43 -289Z', '#f36429');
          fill('M-176 -79Q-72 -120 9 -69L-1 -47L-151 -49Z', '#b32c23');
          stroke('M-100 -206Q-50 -219 20 -189M-155 -142Q-62 -159 20 -125', 'gold', 1.3, 0.8);
          title('17', -44, -195, 43, 34, 'paper', { lean: 0.07 });
        });
        fill('M39 -292Q' + (160 + bend) + ' -129 213 -67Q113 -91 22 -68Z', 'paper');
        fill('M39 -292Q65 -116 179 -73Q85 -82 22 -68Z', '#f9cb76');
        fill('M29 -137Q87 -149 161 -129L173 -113Q93 -133 27 -118Z', 'signal');
        fill('M33 -148Q96 -158 155 -138L158 -134Q94 -152 32 -144Z', 'signal');
        // Sailor leaning into the wind.
        oval(110, -72, 7.5, 8, 'ink');
        stroke('M102 -76L120 -75', 'paper', 3);
        fill('M106 -67L117 -68L137 -52L109 -48Z', 'ink');
        stroke('M109 -63L93 -53L81 -57', 'ink', 4);
      });
      // Foam peels off the bow. The wake broadens in the lee.
      move(ctx, x, y + 4, 0, () => {
        fill('M-512 19Q-325 0 -175 -24L-186 -14L-79 -9L-115 -6L45 0L-159 5L-269 24L-217 10Z', 'paper');
        fill('M-511 28L-335 17L-464 32Z M-210 25L-144 16L-23 8Z', 'sea');
        for (let i = 0; i < 20; i++) {
          const phase = (frame / 24 + i * 0.387) % 1,
            d = phase * 150;
          const a = 172 - d,
            b = -29 * sin(phase * Math.PI) * (1.15 + 0.35 * sin(i * 15));
          oval(a, b - 8, 3 + phase * 13, 1.3 + phase * 2, 'paper', 1 - phase * 0.45, -0.2);
        }
        fill('M-61 4L119 -10L163 -28L154 -19L188 -29L154 -5Z', 'paper');
      });
      // Winged gulls turn into the breeze.
      for (const [i, g] of [
        [0, [326, 63, 1]],
        [1, [384, 94, 0.65]],
        [2, [286, 79, 0.5]],
      ]) {
        move(ctx, g[0] + 22 * sin(t + i), g[1] + 10 * cos(t + i), -0.23, () => {
          ctx.scale(g[2], g[2]);
          const h = -16 - 10 * sin(3 * t + i);
          fill('M-30 ' + h + 'Q-12 -13 0 -3Q11 -18 29 ' + (h - 2) + 'Q11 -9 0 3Q-14 -9 -30 ' + h, 'ink');
        });
      }
      // A foreground screen of foliage frames the port.
      cypress(p, 51, 412, 380, 'ink');
      cypress(p, 90, 410, 278, 'ink');
      fill('M0 356Q142 354 242 437L356 533H0Z', 'ink');
      fill('M-5 376Q90 305 155 373Q227 336 281 446Q175 376 88 424Z', '#285945');
      stroke('M18 370Q110 386 273 489M38 373Q121 356 222 417M145 418L212 488', '#57834b', 4);
      for (let i = 0; i < 28; i++) {
        const a = i * 6.93,
          x = 17 + ((i * 47) % 250),
          y = 384 + x * 0.28 + 28 * sin(i * 3.71);
        move(ctx, x, y, a + 0.1 * sin(t), () => {
          fill('M0 0Q10 -21 42 -15Q20 7 0 0Z', i % 4 ? '#367653' : '#7c9755');
          if (i % 4 === 1) {
            oval(15, 5, 17, 16, 'signal');
            oval(11, 1, 11, 12, 'gold');
            oval(9, -3, 3, 2, 'paper');
          }
        });
      }
      title('RIVIERA', 493, 420, 398, 72, 'ink', { lean: 0.15, rise: 13 });
      title('RIVIERA', 490, 417, 398, 72, 'paper', { lean: 0.15, rise: 13 });
      title('BY THE COASTAL LINE', 603, 498, 283, 11, 'gold', { tracking: 24, rise: 9 });
    });
  }

  function cabin(ctx, p, x, y, scale, sway, num, gap) {
    const { fill, stroke, oval, title, mask } = p;
    move(ctx, x, y, 0, () => {
      ctx.scale(scale, scale);
      move(ctx, 0, 0, -0.276, () => {
        fill('M-37 -2L-28 15H25L34 -1L23 -9H-29Z', 'ink');
        for (const u of [-23, -11, 11, 23]) {
          oval(u, -4, 6, 6, 'ink');
          oval(u, -4, 2.7, 2.7, 'ice');
        }
        stroke('M-33 4H29', 'violet', 2);
      });
      move(ctx, 0, gap, sway, () => {
        stroke('M0 8L-32 39L-33 79L-1 104', 'ink', 17);
        stroke('M0 8L-32 39L-33 79L-1 104', 'ice', 4);
        oval(0, 8, 10, 10, 'ink');
        oval(0, 8, 5, 5, 'violet');
        // The roof turns two faces into the moonlight.
        fill('M-136 75L-57 58L133 84L139 100L56 123L-136 91Z', 'ink');
        fill('M-136 75L-57 58L133 84L63 105Z', '#475278');
        fill('M-136 75L58 103L136 82L139 94L59 117L-136 87Z', 'signal');
        fill('M-127 91L56 120L132 99L121 245L48 276L-115 238Z', 'ink');
        fill('M-123 91L55 120L47 264L-110 231Z', 'gold');
        fill('M55 120L133 99L122 237L47 264Z', 'signal');
        fill('M-119 100L46 126L42 220L-113 188Z', 'ink');
        const glass = 'M-112 106L39 130L36 213L-108 182Z';
        fill(glass, 'paper');
        mask(glass, () => {
          fill('M-120 112L53 154L31 112L-102 94Z', 'gold');
          fill(
            'M-83 190L-87 171L-82 162L-78 158Q-86 149 -79 140Q-76 130 -66 134Q-58 134 -56 141L-51 149L-55 150Q-54 157 -63 157L-62 164L-50 165L-44 170L-31 163L-27 162L-24 166L-40 178L-49 181L-49 196Z',
            'ink',
          );
          oval(-72, 130, 5, 5, 'ink');
          stroke('M-80 143L-56 139', 'signal', 3);
          fill(
            'M-20 207L-18 182L-8 176L-9 171L-15 170L-16 163L-21 161L-17 154Q-19 142 -7 139Q8 138 10 149L17 172L9 171L16 208Z',
            'ink',
          );
          stroke('M-18 155L8 150', 'violet', 4);
          fill('M-110 155L-65 104L-89 100L-121 134Z M-38 207L28 113L45 129L-14 214Z', 'ice', 0.26);
        });
        stroke('M-74 107L-72 193M-25 117L-24 203M13 121L10 214', 'ink', 6);
        fill('M61 126L129 105L124 194L56 219Z', 'ink');
        fill('M66 131L123 113L119 190L62 211Z', 'ice');
        fill('M66 157L96 121L113 116L65 182Z M84 204L122 134L120 190Z', '#7182a0');
        stroke('M96 120L91 207', 'ink', 5);
        stroke('M-116 195L43 228L119 201', 'paper', 3);
        stroke('M-112 227L46 260L121 231', 'signal', 9);
        stroke('M-119 193L-119 209L-95 215', 'ink', 3);
        move(ctx, -62, 204, 0.19, () => title(num, 0, 0, 35, 20, 'ink', { tracking: 9 }));
        stroke('M90 242L151 54Q154 42 161 42M105 236L164 63Q166 53 174 53', 'ink', 7);
        stroke('M92 236L152 55M105 236L164 64', 'gold', 2);
        fill('M85 234L113 225L113 240L84 251Z', 'ink');
        stroke('M104 166L141 158L139 166L102 173', 'ink', 5);
      });
    });
  }

  function moonlift(ctx, frame, params, bad) {
    const u = frame / 168,
      t = tau * u;
    const inks = {
      ink: '#101a34',
      paper: '#fff1c1',
      ice: '#a5d5ce',
      violet: '#606b91',
      signal: '#fa5530',
      gold: '#ffb43a',
    };
    plate(ctx, params, inks, (p) => {
      const { fill, oval, stroke, title, wash } = p;
      fill(art, '#d46361');
      wash(art, '#1a234d', 0, 44, 0, 282, params.sky);
      const rand = seeded(521);
      for (let i = 0; i < 98; i++) {
        const x = rand() * 960,
          y = rand() * 195;
        const k = rand() * 1.5 + 0.3,
          r = 0.68 + 0.29 * sin(i + t * 3);
        oval(x, y, k * 0.8, k * 0.8, 'paper', r);
        if (i % 16 === 0) {
          stroke('M' + x + ' ' + (y - 5) + 'v10M' + (x - 4) + ' ' + y + 'h8', 'paper', 1, r);
        }
      }
      oval(719, 157, 116 * params.disc, 116 * params.disc, 'paper');
      move(ctx, -10 * sin(t), 0, 0, () => {
        fill(
          'M-15 181L54 142L84 155L113 135L166 156L202 201L266 166L323 198L378 186L431 218L467 201L574 242L613 190L686 146L701 121L723 132L744 91L787 135L808 130L857 184L887 164L912 177L979 132L979 542H-15Z',
          'violet',
        );
        fill(
          'M487 253L578 232L610 193L682 146L701 121L723 132L744 91L787 135L808 130L857 184L815 162L822 185L768 139L783 180L756 151L745 118L723 168L733 135L708 149L689 185L690 154L653 194L659 178L595 231L588 222L564 255Z',
          'ice',
        );
        fill('M744 91L787 135L808 130L856 184L799 148L813 176L762 131L788 187L754 158Z', 'paper');
        fill(
          'M742 147L722 234L768 198L782 216L811 193L901 255L940 191L975 191L977 319L487 324L646 250L681 211L674 250L710 193L705 224Z',
          '#364468',
        );
        fill('M-7 192L54 142L84 155L113 135L166 156L202 201L154 172L161 186L107 156L80 183L51 165Z', 'ice');
        fill(
          'M-18 179L66 190L146 228L191 209L357 286L540 331L614 306L736 313L845 250L894 244L977 165V555H-18Z',
          '#314363',
        );
        fill(
          'M-33 234L156 305L231 282L388 312L493 369L579 362L698 326L744 329L812 294L881 280L981 245V543H-33Z',
          'ice',
        );
        fill(
          'M-35 243L150 304L257 306L486 364L579 362L477 375L503 398L682 371L552 421L684 467L891 360L959 346V545H-30Z',
          '#5d7196',
        );
      });
      // Village roofs and the lamplit switchback.
      stroke('M745 332Q570 361 641 366Q799 360 658 395Q547 424 562 462', 'paper', 4);
      stroke('M745 334Q572 363 641 368Q800 362 658 397Q546 426 562 464', 'gold', 2);
      for (let n = 0; n < 2; n++) {
        for (let i = 0; i < 12; i++) {
          const x = 595 + i * 24 + (n ? 20 : 0),
            y = 352 + n * 20 - 6.2 * i + rand() * 9;
          const w = 13 + rand() * 22;
          fill([x, y, x + w * 0.53, y - 16, x + w, y - 4, x + w, y + 10, x, y + 14], 'ink');
          fill([x - 1, y - 2, x + w * 0.53, y - 16, x + w, y - 4, x + w * 0.53, y - 10], 'paper');
          for (let j = 0; j < 3; j++)
            oval(x + 4 + j * w * 0.26, y + 3, 1.6, 2.6, 'gold', 0.76 + 0.24 * cos(i + j + t));
        }
      }
      fill('M752 332L752 284L758 251L766 284L766 330Z', 'ink');
      fill('M756 290L762 288V297L756 298Z', 'gold');
      // The returning car crosses a lower, distant span.
      const cable = (x) => 213 - 0.282 * x;
      const far = (x) => 346 - 0.205 * x;
      stroke('M0 346L960 149.2', 'ink', 2);
      const away = 1130 - u * 1340;
      cabin(ctx, p, away, far(away), 0.32, -0.05 + 0.03 * cos(3 * t), '08', 0);
      stroke('M0 213L960 -57.72', 'ink', 5);
      stroke('M0 211L960 -59.72', 'ice', 0.9, 0.75);
      stroke('M0 200L960 -70.72', 'ink', 2);
      const near = 351 + 71 * sin(t - 0.8);
      cabin(ctx, p, near, cable(near), 1.06, 0.036 * sin(t * 2) + 0.016 * cos(3 * t), '12', bad ? 62 : 0);
      // Foreground snow and forest move against the distant village.
      fill('M-12 290L132 374L246 405L502 429L566 451L781 413L899 360L965 312V549H-12Z', 'ink');
      fill('M269 410L388 419L508 412L574 433L774 407L696 429L573 446L511 424Z', 'ice');
      const tree = (x, y, h) => {
        move(ctx, x, y, 0, () => {
          ctx.scale(h / 125, h / 125);
          fill(
            'M-3 0L-3 -23L-29 -15L-18 -38L-25 -35L-13 -57L-20 -54L-9 -80L-13 -78L0 -125L12 -76L7 -79L19 -57L13 -59L24 -36L17 -39L31 -15L3 -22L3 0Z',
            'ink',
          );
          fill('M0 -125L12 -76L7 -79L19 -57L9 -66L5 -77L7 -75Z M12 -58L25 -34L16 -42Z', 'violet');
        });
      };
      for (let n = 0; n < 15; n++) {
        const s = (n / 15 + 1 - u / 3) % 1;
        const x = 670 + 510 * s;
        tree(x, 490 - 68 * s, 93 + 207 * s + 39 * sin((n * tau) / 5));
      }
      for (let n = 0; n < 6; n++) {
        const x = 12 + n * 30 - 23 * sin(t);
        tree(x, 396, 242 - n * 30 + 22 * sin(10 * n));
      }
      title('LUNA', 58, 419, 325, 80, 'paper', { tracking: 6 });
      title('MOUNTAIN', 425, 450, 122, 13, 'gold', { tracking: 13 });
      title('NIGHT LINE', 425, 476, 122, 13, 'paper', { tracking: 13 });
      fill('M405 449H408V490H405Z', 'signal');
    });
  }
  function seeded(seed) {
    return () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  }

  globalThis.RezicsStudy = {
    id: 'lithograph',
    number: '04',
    name: 'Railway lithograph',
    blurb: 'Bold silhouettes and hand-cut capitals send the eye racing into the distance.',
    controls: [
      { id: 'drift', label: 'Ink offset', min: 0, max: 5, value: 0.8, step: 0.2, unit: 'px' },
      { id: 'grain', label: 'Stone grain', min: 0, max: 0.65, value: 0.205, step: 0.005, unit: '' },
      { id: 'sky', label: 'Sky wash', min: 0, max: 1, value: 0.94, step: 0.02, unit: '' },
      { id: 'disc', label: 'Light disc', min: 0.5, max: 1.5, value: 1, step: 0.05, unit: '×' },
    ],
    clips: [
      {
        id: 'summit',
        title: 'The Summit Express',
        frames: 144,
        hero: 36,
        events: [18, 54, 90, 126],
        note: 'Follow the front crank as the engine climbs. Each axle meets the same sloping rail and turns with its neighbors.',
        fault: 'Equal wheels float through the track and crowd the cab.',
        fix: 'Recede every axle and crank toward a common vanishing point.',
        paint: express,
      },
      {
        id: 'riviera',
        title: 'A Red Sail',
        frames: 144,
        hero: 44,
        events: [12, 60, 108],
        note: 'Follow the broken red reflection from the foot of the sail into deeper water. Rock the mast gently and let the pennant and spray travel farther.',
        fault: 'The reflected sail drifts away from the hull into open water.',
        fix: 'Anchor the fragments to the moving hull before bending them with the waves.',
        paint: seaside,
      },
      {
        id: 'moonlift',
        title: 'The Luna Night Line',
        frames: 168,
        hero: 31,
        events: [8, 73, 105, 148],
        note: 'Trace the upper cable to the trolley. The cabin swings from its hinge while the returning car crosses the moonlit ridge.',
        fault: 'An empty gap opens between the pivot and the trolley.',
        fix: 'Translate to the cable contact first, then rotate the hanger and cabin together.',
        paint: moonlift,
      },
    ],
  };
})();
