/* What she must know about Air 1 Pro, in two parts: Before Start and After
 * Pumping. The video guide shows them as its first two steps; the half
 * sheet shows them again when she has not read them there. Both take the
 * pictures and words from here; they are those of the Air 1 demo's sheet.
 *
 * Use: CareSteps.parts; CareSteps.art(step) returns a step's picture. */
(function () {
  'use strict';

  var IMG = 'assets/care/';

  // compare: the picture shows a right way on the left and a wrong one on
  // the right; they are marked below it. top: the hands come in from above,
  // so the picture touches the top edge.
  var PARTS = [
    {
      id: 'before',
      name: 'Before Start',
      steps: [
        {
          title: 'Keep Both Vents Dry',
          text: 'Water in either vent can burn out the motor and prevent the pump from starting.',
          image: 'vents.webp',
          alt: 'The front and back of the motor, with the air inlet and the air outlet circled.',
        },
        {
          title: 'Wipe the Motor Clean',
          text: 'Wipe the motor clean, but never wash it with water.',
          image: 'wipe-motor.webp',
          alt: 'Right: wiping the motor with a cloth. Wrong: holding it under a running faucet.',
          compare: true,
        },
        {
          title: 'Check the Diaphragm & Flange',
          text: 'Dry the inside of the diaphragm completely before assembly and use.',
          image: 'diaphragm.webp',
          alt: 'Right: a dry diaphragm. Wrong: one with water inside.',
          compare: true,
        },
      ],
    },
    {
      id: 'after',
      name: 'After Pumping',
      steps: [
        {
          title: 'Remove the Pump',
          text: 'Lean forward and support the base. Lift the flange edge, then tip the top forward.',
          image: 'remove-pump.webp',
          alt: 'One hand supports the pump while the other lifts the upper flange edge to release suction.',
        },
        {
          title: 'Remove the Motor',
          text: 'Remove the motor before pouring to avoid motor burnout.',
          image: 'remove-motor.webp',
          alt: 'The motor and the milk cup, pulled apart.',
        },
        {
          title: 'Transfer Milk',
          text: 'Pour with the curved side down to avoid wasting milk.',
          image: 'transfer-milk.webp',
          alt: 'Right: pouring with the curved side down. Wrong: pouring with it up.',
          compare: true,
          top: true,
        },
      ],
    },
  ];

  function art(step) {
    return (
      '<figure class="care-art' + (step.top ? ' is-top' : '') + '">' +
        '<img src="' + IMG + step.image + '" alt="' + step.alt + '">' +
        (step.compare
          ? '<div class="care-verdict" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4L18 8"/></svg>' +
              '<svg viewBox="0 0 24 24"><path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/></svg>' +
            '</div>'
          : '') +
      '</figure>'
    );
  }

  window.CareSteps = { parts: PARTS, art: art };
})();
