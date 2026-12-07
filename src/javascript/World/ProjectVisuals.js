import { CanvasTexture, LinearFilter } from 'three'

const FONT = "'Oswald', 'Arial Narrow', 'Roboto Condensed', Impact, sans-serif"

/**
 * Resolves once the Oswald web font is usable (or immediately if unavailable)
 */
const fontReady = (document.fonts && document.fonts.load)
    ? Promise.all([
        document.fonts.load(`500 40px 'Oswald'`),
        document.fonts.load(`700 40px 'Oswald'`)
    ]).catch(() => {})
    : Promise.resolve()

/**
 * Splits a text into lines fitting a max width
 */
function wrap(_context, _text, _maxWidth)
{
    const words = _text.split(/\s+/)
    const lines = []
    let line = ''

    for(const word of words)
    {
        const test = line ? `${line} ${word}` : word
        if(_context.measureText(test).width > _maxWidth && line)
        {
            lines.push(line)
            line = word
        }
        else
        {
            line = test
        }
    }
    if(line)
        lines.push(line)

    return lines
}

/**
 * Text shrunk to fit a max width
 */
function fitFont(_context, _text, _weight, _size, _maxWidth)
{
    let size = _size
    _context.font = `${_weight} ${size}px ${FONT}`
    const width = _context.measureText(_text).width
    if(width > _maxWidth)
    {
        size *= _maxWidth / width
        _context.font = `${_weight} ${size}px ${FONT}`
    }
    return size
}

/**
 * Small label in a white box (like "ROLE" on the original floor textures)
 */
function drawTag(_context, _text, _x, _y, _size)
{
    _context.font = `700 ${_size}px ${FONT}`
    const width = _context.measureText(_text).width
    _context.fillStyle = '#ffffff'
    _context.fillRect(_x, _y, width + _size * 0.5, _size * 1.15)
    _context.globalCompositeOperation = 'destination-out'
    _context.fillText(_text, _x + _size * 0.25, _y + _size * 0.05)
    _context.globalCompositeOperation = 'source-over'
}

/**
 * Floor texture (alpha map: white = visible) 2048 x 1024, same layout as the original ones
 * The bottom left corner is kept free for the "OPEN" area
 */
export function createFloorTexture(_project)
{
    const canvas = document.createElement('canvas')
    canvas.width = 2048
    canvas.height = 1024
    const context = canvas.getContext('2d')

    const texture = new CanvasTexture(canvas)
    texture.minFilter = LinearFilter
    texture.magFilter = LinearFilter

    const draw = () =>
    {
        context.fillStyle = '#000000'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.fillStyle = '#ffffff'
        context.textBaseline = 'top'

        // Title
        fitFont(context, _project.name.toUpperCase(), 700, 104, 1950)
        context.fillText(_project.name.toUpperCase(), 0, 0)

        // Description (left column)
        context.font = `500 52px ${FONT}`
        const lines = wrap(context, _project.description.toUpperCase(), 860)
        lines.slice(0, 7).forEach((_line, _index) =>
        {
            context.fillText(_line, 0, 160 + _index * 58)
        })

        // Role (middle column)
        drawTag(context, 'ROLE', 958, 164, 34)
        context.fillStyle = '#ffffff'
        context.font = `500 52px ${FONT}`
        context.fillText(_project.role.toUpperCase(), 958, 215)

        // Code (middle column)
        drawTag(context, 'CODE', 958, 336, 34)
        context.fillStyle = '#ffffff'
        const code = _project.link.replace(/^https?:\/\/(www\.)?/, '').toUpperCase()
        fitFont(context, code, 500, 40, 470)
        context.fillText(code, 958, 390)

        // Tech (right column)
        drawTag(context, 'TECH', 1462, 164, 34)
        context.fillStyle = '#ffffff'
        context.font = `500 48px ${FONT}`
        _project.tech.slice(0, 6).forEach((_item, _index) =>
        {
            context.fillText(_item.toUpperCase(), 1462, 215 + _index * 58)
        })

        texture.needsUpdate = true
    }

    draw()
    fontReady.then(draw)

    return texture
}

/**
 * Three slides (1400 x 814) generated from the project texts
 * Returns canvases with a "ready" promise resolved once drawn with the web font
 */
export function createSlides(_project)
{
    const width = 1400
    const height = 814
    const color = _project.color || '#5b4bdb'

    const createCanvas = (_draw) =>
    {
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        canvas.ready = fontReady.then(() => _draw(context))

        return canvas
    }

    const background = (_context, _dark) =>
    {
        const gradient = _context.createLinearGradient(0, 0, width, height)
        if(_dark)
        {
            gradient.addColorStop(0, '#1b1b22')
            gradient.addColorStop(1, '#2b2b36')
        }
        else
        {
            gradient.addColorStop(0, color)
            gradient.addColorStop(1, '#141418')
        }
        _context.fillStyle = gradient
        _context.fillRect(0, 0, width, height)

        // Accent bar
        _context.fillStyle = color
        _context.fillRect(0, height - 24, width, 24)
        _context.textBaseline = 'top'
    }

    const slides = []

    // A: title
    slides.push(createCanvas((_context) =>
    {
        background(_context, false)
        _context.fillStyle = 'rgba(255, 255, 255, 0.7)'
        _context.font = `500 64px ${FONT}`
        _context.fillText('PROJECT', 90, 80)

        _context.fillStyle = '#ffffff'
        _context.font = `700 190px ${FONT}`
        const lines = wrap(_context, (_project.shortName || _project.name).toUpperCase(), width - 180)
        lines.slice(0, 3).forEach((_line, _index) =>
        {
            _context.fillText(_line, 90, 170 + _index * 205)
        })
    }))

    // B: description
    slides.push(createCanvas((_context) =>
    {
        background(_context, true)
        _context.fillStyle = color
        _context.fillRect(90, 90, 160, 14)

        _context.fillStyle = '#ffffff'
        _context.font = `500 100px ${FONT}`
        const lines = wrap(_context, _project.description, width - 180)
        lines.slice(0, 5).forEach((_line, _index) =>
        {
            _context.fillText(_line, 90, 150 + _index * 128)
        })
    }))

    // C: tech + link
    slides.push(createCanvas((_context) =>
    {
        background(_context, true)
        _context.fillStyle = 'rgba(255, 255, 255, 0.7)'
        _context.font = `500 64px ${FONT}`
        _context.fillText('BUILT WITH', 90, 70)

        // Tech pills
        let x = 90
        let y = 165
        _context.font = `500 80px ${FONT}`
        for(const _item of _project.tech)
        {
            const text = _item.toUpperCase()
            const pillWidth = _context.measureText(text).width + 64
            if(x + pillWidth > width - 90)
            {
                x = 90
                y += 140
            }
            _context.fillStyle = color
            _context.beginPath()
            _context.roundRect(x, y, pillWidth, 122, 61)
            _context.fill()
            _context.fillStyle = '#ffffff'
            _context.fillText(text, x + 32, y + 10)
            x += pillWidth + 24
        }

        // Link
        _context.fillStyle = 'rgba(255, 255, 255, 0.7)'
        _context.font = `500 64px ${FONT}`
        _context.fillText('SOURCE CODE', 90, 520)
        _context.fillStyle = '#ffffff'
        fitFont(_context, _project.link.replace(/^https?:\/\//, ''), 700, 96, width - 180)
        _context.fillText(_project.link.replace(/^https?:\/\//, ''), 90, 610)
    }))

    return slides
}
