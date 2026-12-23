/* What she must know about Air 1 Pro, in two parts: Before Start and After
 * Pumping. The video guide shows them as its first two steps; the half
 * sheet shows them again when she has not read them there. Both take the
 * pictures and words from here.
 *
 * Use: CareSteps.parts; CareSteps.art(step) returns a step's pictures. */
(function () {
  'use strict';

  // art: how the pictures sit: 'pair' (side by side, a rule between),
  // 'vents' (the same, for the two motor pictures), 'lead' (the first large
  // on the left, the others stacked beside it) or one on its own. A picture
  // with a label has it written above.
  var PARTS = [
    {
      id: 'before',
      name: 'Before Start',
      steps: [
        {
          title: 'Keep Both Vents Dry',
          text: 'Water in either vent can burn out the motor and prevent the pump from starting.',
          art: 'vents',
          images: [
            { src: 'assets/images/motor-front.webp', alt: 'Front of the motor with the air inlet circled.' },
            { src: 'assets/images/motor-back.webp', alt: 'Back of the motor with the air outlet circled.' },
          ],
          confirm: 'Got it, vents stay dry',
        },
        {
          title: 'Never Wash the Motor',
          text: 'Rinse the washable parts with clean water. Keep the motor away from water and sterilizers.',
          art: 'pair',
          images: [
            { src: 'assets/images/washable.png', alt: 'Washable parts: the flange, collector, valve and diaphragm.' },
            { src: 'assets/images/non-washable.png', alt: 'Non-washable: the motor, not to be washed or sterilized.' },
          ],
          confirm: 'Got it, no washing the motor',
        },
        {
          title: 'Dry the Diaphragm',
          text: 'Dry the inside of the diaphragm completely before assembly and use.',
          images: [{ src: 'assets/images/diaphragm-dry.webp', alt: 'A dry diaphragm is marked right; one with water inside is marked wrong.' }],
          confirm: 'Diaphragm is dry',
        },
      ],
    },
    {
      id: 'after',
      name: 'After Pumping',
      steps: [
        {
          title: 'Take the Motor Off',
          text: 'Take the whole pump out first, then pull the milk collector and the motor apart.',
          art: 'pair',
          images: [
            { label: '1. Take it out', src: 'assets/images/pump-out.webp', alt: 'Both hands hold the pump and lift it out of the bra.' },
            { label: '2. Pull apart', src: 'assets/images/motor-off.webp', alt: 'One hand holds the milk collector, the other pulls the motor away from it.' },
          ],
          confirm: 'Motor is off',
        },
        {
          title: 'Pour Without the Motor',
          text: 'With the motor off, keep the flange upright and pour slowly.',
          // The right way large on the left, the two wrong ways beside it.
          art: 'lead',
          images: [
            { src: 'assets/images/pour-right.webp', alt: 'Right: the milk collector on its own, flange upright, pouring into the bottle.' },
            { src: 'assets/images/pour-motor-on.webp', alt: 'Wrong: pouring with the motor still attached, milk leaking.' },
            { src: 'assets/images/pour-curved-up.png', alt: 'Wrong: curved side up, the plug blocks the flow and milk misses the bottle.' },
          ],
          confirm: 'Got it, pour slowly',
        },
      ],
    },
  ];

  function art(step) {
    return (
      '<figure class="care-art' + (step.art ? ' is-' + step.art : '') + '">' +
        step.images.map(function (img) {
          var picture = '<img src="' + img.src + '" alt="' + img.alt + '">';
          return img.label ? '<div class="care-shot"><b>' + img.label + '</b>' + picture + '</div>' : picture;
        }).join('') +
      '</figure>'
    );
  }

  window.CareSteps = { parts: PARTS, art: art };
})();
