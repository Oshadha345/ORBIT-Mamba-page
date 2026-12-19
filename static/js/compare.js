export function compare($, group, data) {
  const range = $('#split-date')
  const viewport = $('.viewport')
  const tags = viewport.querySelectorAll('b')
  function split(value) {
    range.value = value
    const p = +range.value
    viewport.style.setProperty('--pos', p + '%')
    range.setAttribute('aria-valuetext', p + '% roofs, ' + (100 - p) + '% cleared ground')
    tags[0].style.visibility = p < 18 ? 'hidden' : 'visible'
    tags[1].style.visibility = p > 82 ? 'hidden' : 'visible'
    document.querySelectorAll('[data-split]').forEach(b =>
      b.setAttribute('aria-pressed', String(p === +b.dataset.split)))
  }
  function dragSplit(e) {
    const box = viewport.getBoundingClientRect()
    split(Math.round((e.clientX - box.left) * 100 / box.width))
  }
  range.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    e.preventDefault()
    range.focus({preventScroll:true})
    range.setPointerCapture(e.pointerId)
    dragSplit(e)
  }
  range.onpointermove = e => { if (range.hasPointerCapture(e.pointerId)) dragSplit(e) }
  range.oninput = () => split(range.value)
  document.querySelectorAll('[data-split]').forEach(b => b.onclick = () => split(b.dataset.split))
  split(range.value)
  const masks = [
    ['gt_mask','Ground truth · White marks the changed area.'],
    ['full_pred','ORBIT-Mamba Region mask · The prediction used at inference.'],
    ['boundary_pred','Training boundary output · Auxiliary supervision only.']
  ]
  group('#mask-mode', i => {
    const [name, text] = masks[i]
    const image = $('.mask img')
    image.alt = text
    image.src = './static/images/' + name + '.webp'
    $('#mask-label').textContent = text
  })

  const grid = $('#viewer-grid'), dialog = $('#viewer-dialog')
  const panels = $('#viewer-dialog .panels')
  let example, method, mode = 'map', zoom = 4, x = 0, y = 0
  function paint() {
    const limit = (zoom - 1) * 50
    const clamp = v => Math.max(-limit, Math.min(v,limit))
    x = clamp(x)
    y = clamp(y)
    panels.querySelectorAll('img').forEach(image => {
      image.style.transform = 'translate(' + x + '%,' + y + '%) scale(' + zoom + ')'
    })
  }
  const magnify = group('#mag', i => {
    const next = 2 ** i
    x *= next / zoom
    y *= next / zoom
    zoom = next
    paint()
  })
  // Center keyboard zoom on a dense section of each reference contour.
  const offsets = {"WHU-CD a": [-60, -100], "WHU-CD b": [140, -40], "WHU-CD c": [-140, -140], "SYSU-CD a": [120, -60], "SYSU-CD b": [140, -100], "DSIFN-CD c": [20, -120], "DSIFN-CD d": [0, -20], "LEVIR-CD+ e": [0, 0], "LEVIR-CD+ f": [0, -40]}
  function openViewer(e) {
    const crop = e.currentTarget.querySelector('.crop')
    const box = crop?.getBoundingClientRect()
    const targeted = box && e.detail && e.clientY <= box.bottom
    zoom = 4
    const [dx,dy] = offsets[example]
    x = targeted ? (0.5 - (e.clientX - box.left) / box.width) * 400 : dx
    y = targeted ? (0.5 - (e.clientY - box.top) / box.height) * 400 : dy
    $('#dialog-title').textContent = example + ' · ' + (mode === 'map' ? 'Change map' : 'Contour')
    dialog.showModal()
    dialog.scrollTop = 0
    magnify(2)
    panels.focus({preventScroll:true})
  }
  $('#open-zoom').onclick = openViewer
  $('#close').onclick = () => dialog.close()
  let drag
  panels.onpointerdown = e => {
    const crop = e.target.closest('.crop')
    if (!crop || !e.isPrimary || e.button !== 0) return
    e.preventDefault()
    panels.focus({preventScroll:true})
    panels.setPointerCapture(e.pointerId)
    drag = {left:e.clientX, top:e.clientY, factor:100/crop.clientWidth}
  }
  panels.onpointermove = e => {
    if (!drag || !panels.hasPointerCapture(e.pointerId)) return
    x += (e.clientX - drag.left) * drag.factor
    y += (e.clientY - drag.top) * drag.factor
    drag.left = e.clientX
    drag.top = e.clientY
    paint()
  }
  panels.onlostpointercapture = () => {drag = null}
  panels.onkeydown = e => {
    const delta = {ArrowRight:[-15,0],ArrowLeft:[15,0],ArrowDown:[0,-15],ArrowUp:[0,15]}[e.key]
    if (!delta) return
    e.preventDefault()
    x += delta[0]
    y += delta[1]
    paint()
  }

  function render() {
    const c = data.cases[example]
    const tiles = ['T1','T2','GT',method,'ORBIT-Mamba']
    const label = {T1:'T₁',T2:'T₂',GT:'Ground truth'}
    for (const container of [grid, panels]) {
      const clickable = container === grid
      container.replaceChildren(...tiles.map(key => {
        const tile = document.createElement(clickable ? 'button' : 'div')
        tile.className = 'tile'
        const name = label[key] || key
        // The source contour row has no T1 panel. Keep the first photo as context.
        const file = c[mode][key] || c.map[key]
        const tags = clickable ? '<span class="zoom-tag">Zoom 4×</span>' : ''
        tile.innerHTML = '<span class="crop"><img loading="lazy" alt="" draggable="false" src="./static/images/' +
          file + '">' + tags + '</span><b></b>'
        tile.querySelector('b').textContent = name
        if (clickable) {
          tile.setAttribute('aria-haspopup','dialog')
          tile.setAttribute('aria-label',name + ' · Open synchronized 4× zoom')
          tile.onclick = openViewer
        }
        return tile
      }))
    }
    $('#legend').textContent = $('.zoom-legend').textContent = mode === 'map'
      ? 'White TP · Black TN · Red FP · Blue FN'
      : 'Green GT · Red Pred · Yellow Overlap'
    $('#plate').href = './static/images/' + c.plate
  }
  function pills(id, labels, selected, cb) {
    $(id).replaceChildren(...labels.map(label => {
      const button = document.createElement('button')
      button.textContent = label
      return button
    }))
    group(id, cb)(selected)
  }
  function chooseDataset(_, dataset) {
    const keys = Object.keys(data.cases).filter(k => data.cases[k].dataset === dataset)
    const competitors = Object.keys(data.cases[keys[0]].map).slice(3,-1)
    method = competitors.includes(method) ? method : competitors[0]
    const start = dataset === 'WHU-CD' ? keys.indexOf('WHU-CD c') : 0
    pills('#examples', keys.map(k => 'Pair ' + k.slice(-1)), start, i => {
      example = keys[i]
      render()
    })
    pills('#competitors', competitors, competitors.indexOf(method), (_, name) => {
      method = name
      render()
    })
  }
  group('#maps', i => {mode = i ? 'edge' : 'map'; render()})
  group('#datasets', chooseDataset)(0)
}
