import { CanvasTexture, LinearFilter } from 'three'

const FONT_FAMILY = "'Oswald', 'Arial Narrow', 'Roboto Condensed', Impact, sans-serif"

/**
 * Creates an alpha map label (white text on black) like the original
 * contact label PNGs (256x64 layout, rendered at 4x for sharpness)
 * Title on the first line, optional subtitle below (shrunk to fit the width)
 */
export default function createLabelTexture(_title, _subtitle = '')
{
    const scale = 4
    const width = 256 * scale
    const height = 64 * scale

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')

    const texture = new CanvasTexture(canvas)
    texture.minFilter = LinearFilter
    texture.magFilter = LinearFilter

    const draw = () =>
    {
        context.fillStyle = '#000000'
        context.fillRect(0, 0, width, height)
        context.fillStyle = '#ffffff'
        context.textBaseline = 'top'

        // Title
        context.font = `500 ${29 * scale}px ${FONT_FAMILY}`
        context.fillText(_title.toUpperCase(), 0, - 2 * scale)

        // Subtitle
        if(_subtitle)
        {
            let fontSize = 17 * scale
            context.font = `500 ${fontSize}px ${FONT_FAMILY}`

            const text = _subtitle.toUpperCase()
            const textWidth = context.measureText(text).width
            if(textWidth > width)
            {
                fontSize *= width / textWidth
                context.font = `500 ${fontSize}px ${FONT_FAMILY}`
            }

            context.fillText(text, 0, 38 * scale)
        }

        texture.needsUpdate = true
    }

    draw()

    // Redraw once the web font is available
    if(document.fonts && document.fonts.load)
    {
        document.fonts.load(`500 ${29 * scale}px 'Oswald'`).then(draw).catch(() => {})
    }

    return texture
}
