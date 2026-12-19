// The Region path is invariant. Animate only temporary supervision.
export function graph($, group) {
  const root = $('#inference')
  const schema = $('#method-schema')
  const note = $('#method-state')
  const gain = root.querySelector('.method-gain')
  const auxiliary = root.querySelectorAll('.method-aux')
  schema.append(gain)
  root.querySelector('.method-mobile').append(gain.cloneNode(true))

  let deployed = false
  let timeline
  const trainingText = note.textContent
  function describe() {
    root.dataset.phase = deployed ? 'inference' : 'training'
    note.textContent = deployed
      ? '57.44M → 56.48M parameters. The same checkpoint produces identical Region logits.'
      : trainingText
    auxiliary.forEach(node => node.setAttribute('aria-hidden', String(deployed)))
    schema.querySelector('desc').textContent = deployed
      ? 'Both dates → shared VMamba-S → FULL → D-RBM → WARF-FPN → change mask.'
      : trainingDescription
  }
  const trainingDescription = schema.querySelector('desc').textContent
  group('#mode', index => {
    deployed = index === 1
    if (timeline) {
      if (deployed) timeline.play()
      else timeline.reverse()
    } else {
      root.classList.toggle('method-static', deployed)
      describe()
    }
  })

  const gsap = window.gsap
  if (!gsap) return
  gsap.matchMedia().add({
    reduced: '(prefers-reduced-motion: reduce)',
    animated: '(prefers-reduced-motion: no-preference)'
  }, context => {
    if (context.conditions.reduced) {
      timeline = null
      root.classList.toggle('method-static', deployed)
      describe()
      return
    }
    root.classList.remove('method-static')
    const pulse = gsap.to(schema.querySelector('.method-pulse'), {
      strokeDashoffset: -210, ease: 'none', duration: 1.7, repeat: -1, paused: true
    })
    const observer = new IntersectionObserver(([entry]) => {
      pulse.paused(!entry.isIntersecting || document.hidden)
    })
    observer.observe(schema)
    timeline = gsap.timeline({paused: true, onComplete: describe, onReverseComplete: describe})
      .to(pulse, {timeScale: 0, duration: 0.14, ease: 'power2.out'}, 0)
      .to(schema.querySelector('.method-return-clip'), {
        attr: {width: 0}, duration: 0.24, ease: 'power2.inOut'
      }, 0.14)
      .to(auxiliary, {y: -9, autoAlpha: 0, duration: 0.14, ease: 'power2.in'}, 0.38)
      .fromTo(root.querySelectorAll('.method-gain'), {y: 5, autoAlpha: 0},
        {y: 0, autoAlpha: 1, duration: 0.12, ease: 'power3.out'}, 0.52)
    timeline.progress(+deployed)
    describe()
    return () => {
      timeline = null
      observer.disconnect()
    }
  })
}
