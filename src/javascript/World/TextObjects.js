import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import fontData from 'three/examples/fonts/helvetiker_bold.typeface.json'

const font = new FontLoader().parse(fontData)

/**
 * Builds base/collision descriptions compatible with Objects.add() from text,
 * mimicking the structure of the Blender exported letter models:
 * - base: container with a mesh named "shadeWhite" (material is resolved by name)
 * - collision: container with a "cube" (box shape, size from scale) and a "center"
 */
function createGeometry(_text, _size, _depth)
{
    const bevel = _size * 0.03

    const geometry = new TextGeometry(_text, {
        font,
        size: _size,
        depth: _depth - bevel * 2,
        curveSegments: 6,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2
    })
    geometry.computeBoundingBox()

    return geometry
}

function createDescription(_geometry, _position)
{
    const box = _geometry.boundingBox
    const size = new THREE.Vector3()
    box.getSize(size)

    const base = new THREE.Object3D()
    const mesh = new THREE.Mesh(_geometry)
    mesh.name = 'shadeWhite'
    mesh.position.copy(_position)
    base.add(mesh)

    const collision = new THREE.Object3D()
    const cube = new THREE.Object3D()
    cube.name = 'cube'
    cube.position.copy(_position)
    cube.scale.copy(size)
    collision.add(cube)

    const center = new THREE.Object3D()
    center.name = 'center'
    center.position.copy(_position)
    collision.add(center)

    return { base, collision, size }
}

/**
 * Measure the height of a capital letter for a given font size
 */
function getCapHeight(_size)
{
    const geometry = new TextGeometry('H', { font, size: _size, depth: 0.01, curveSegments: 1 })
    geometry.computeBoundingBox()
    const height = geometry.boundingBox.max.y - geometry.boundingBox.min.y
    geometry.dispose()

    return height
}

/**
 * Standing letters (one physics body per letter), centered on _center (x, y)
 */
export function createStandingLetters(_text, _options)
{
    const height = _options.height
    const depth = _options.depth
    const tracking = _options.tracking ?? 0.12
    const spaceWidth = _options.spaceWidth ?? height * 0.55
    const maxWidth = _options.maxWidth ?? Infinity
    const text = _text.toUpperCase()

    let size = height / getCapHeight(1)

    const layout = (_size) =>
    {
        const items = []
        let cursor = 0

        for(const char of text)
        {
            if(char.trim() === '')
            {
                cursor += spaceWidth * (_size / size)
                continue
            }

            const geometry = createGeometry(char, _size, depth)
            const box = geometry.boundingBox
            const width = box.max.x - box.min.x

            items.push({ geometry, x: cursor + width * 0.5 })
            cursor += width + tracking
        }

        return { items, width: cursor - tracking }
    }

    let result = layout(size)

    // Scale down if too wide
    if(result.width > maxWidth)
    {
        for(const _item of result.items)
        {
            _item.geometry.dispose()
        }
        size *= maxWidth / result.width
        result = layout(size)
    }

    const startX = _options.center.x - result.width * 0.5

    return result.items.map((_item) =>
    {
        // Center geometry then stand it up (text Y becomes world Z)
        _item.geometry.center()
        _item.geometry.rotateX(Math.PI * 0.5)
        _item.geometry.computeBoundingBox()

        const halfHeight = (_item.geometry.boundingBox.max.z - _item.geometry.boundingBox.min.z) * 0.5
        const position = new THREE.Vector3(startX + _item.x, _options.center.y, halfHeight + 0.02)

        return createDescription(_item.geometry, position)
    })
}

/**
 * Flat words lying on the floor (one physics body per word), centered on _center (x, y)
 */
export function createLyingWords(_text, _options)
{
    const height = _options.height
    const depth = _options.depth
    const gap = _options.gap ?? height * 0.6
    const size = height / getCapHeight(1)

    const words = _text.toUpperCase().split(/\s+/).filter(Boolean)
    const items = []
    let cursor = 0

    for(const word of words)
    {
        const geometry = createGeometry(word, size, depth)
        const box = geometry.boundingBox
        const width = box.max.x - box.min.x

        items.push({ geometry, x: cursor + width * 0.5 })
        cursor += width + gap
    }

    const totalWidth = cursor - gap
    const startX = _options.center.x - totalWidth * 0.5

    return items.map((_item) =>
    {
        _item.geometry.center()
        _item.geometry.computeBoundingBox()

        const halfDepth = (_item.geometry.boundingBox.max.z - _item.geometry.boundingBox.min.z) * 0.5
        const position = new THREE.Vector3(startX + _item.x, _options.center.y, halfDepth + 0.02)

        return createDescription(_item.geometry, position)
    })
}
