import * as THREE from 'three'

/**
 * Procedural landmarks built from simple geometries.
 * They return { base, collision } descriptions compatible with Objects.add():
 * - base: meshes named "shade<Color>" (material resolved by name)
 * - collision: objects named "cube" (box shapes, size from scale)
 * Coordinates are local to the section (Z up), pass the section offset to Objects.add()
 */

function prepare(_geometry)
{
    // Match the scenery models (position + normal only) so geometries can be merged
    _geometry.deleteAttribute('uv')
    return _geometry
}

function addMesh(_base, _geometry, _shade, _position)
{
    const mesh = new THREE.Mesh(prepare(_geometry))
    mesh.name = `shade${_shade}`
    mesh.position.copy(_position)
    _base.add(mesh)

    return mesh
}

function addCube(_collision, _position, _size)
{
    const cube = new THREE.Object3D()
    cube.name = 'cube'
    cube.position.copy(_position)
    cube.scale.copy(_size)
    _collision.add(cube)
}

/**
 * Square frustum (4 sided roof) aligned with the axes, Z up
 */
function createRoofGeometry(_bottomHalfSize, _topHalfSize, _height)
{
    const geometry = new THREE.CylinderGeometry(_topHalfSize * Math.SQRT2, _bottomHalfSize * Math.SQRT2, _height, 4, 1)
    geometry.rotateY(Math.PI * 0.25)
    geometry.rotateX(Math.PI * 0.5)

    return geometry
}

/**
 * Nepali multi-tiered pagoda temple (stepped plinth, brick tiers, wide roofs, golden gajur)
 */
export function createPagoda(_options)
{
    const x = _options.x
    const y = _options.y
    const s = _options.scale ?? 1
    const tiers = _options.tiers ?? 3
    const steps = _options.steps ?? 3

    const base = new THREE.Object3D()
    const collision = new THREE.Object3D()

    let z = 0

    // Plinth
    const plinthBottomSize = (1.2 + steps * 0.35) * s
    const stepHeight = 0.22 * s
    for(let i = 0; i < steps; i++)
    {
        const size = plinthBottomSize - i * 0.35 * s
        addMesh(base, new THREE.BoxGeometry(size, size, stepHeight), 'White', new THREE.Vector3(x, y, z + stepHeight * 0.5))
        z += stepHeight
    }
    addCube(collision, new THREE.Vector3(x, y, z * 0.5), new THREE.Vector3(plinthBottomSize, plinthBottomSize, z))

    // Tiers
    const towerBottom = z
    const firstBodySize = 1.2 * s
    const bodyHeight = 0.6 * s
    const roofHeight = 0.38 * s
    const overhang = 0.45 * s

    for(let i = 0; i < tiers; i++)
    {
        const bodySize = firstBodySize * (1 - i * 0.22)
        const isLast = i === tiers - 1

        // Brick body
        addMesh(base, new THREE.BoxGeometry(bodySize, bodySize, bodyHeight), 'Red', new THREE.Vector3(x, y, z + bodyHeight * 0.5))

        // Wooden band under the roof
        const bandHeight = 0.08 * s
        addMesh(base, new THREE.BoxGeometry(bodySize * 1.08, bodySize * 1.08, bandHeight), 'Brown', new THREE.Vector3(x, y, z + bodyHeight - bandHeight * 0.5))

        z += bodyHeight

        // Roof (the last one is pointier)
        const bottomHalf = bodySize * 0.5 + overhang
        const topHalf = isLast ? 0.06 * s : bodySize * 0.32
        const height = isLast ? roofHeight * 1.6 : roofHeight
        addMesh(base, createRoofGeometry(bottomHalf, topHalf, height), 'Black', new THREE.Vector3(x, y, z + height * 0.5))

        // Next body starts inside the roof
        z += isLast ? height : height * 0.45
    }

    // Gajur (golden pinnacle)
    const finial = [
        { radius: 0.12, height: 0.1 },
        { radius: 0.07, height: 0.18 },
        { radius: 0.1, height: 0.1 },
        { radius: 0.04, height: 0.22 }
    ]
    for(const _part of finial)
    {
        const geometry = new THREE.CylinderGeometry(_part.radius * s * 0.7, _part.radius * s, _part.height * s, 8, 1)
        geometry.rotateX(Math.PI * 0.5)
        addMesh(base, geometry, 'Yellow', new THREE.Vector3(x, y, z + _part.height * s * 0.5))
        z += _part.height * s
    }

    // Tower collision
    addCube(collision, new THREE.Vector3(x, y, (towerBottom + z) * 0.5), new THREE.Vector3(firstBodySize + overhang, firstBodySize + overhang, z - towerBottom))

    return { base, collision }
}

/**
 * Seeded random so the mountain shape is the same on every visit
 */
function createRandom(_seed)
{
    let seed = _seed
    return () =>
    {
        seed |= 0
        seed = seed + 0x6D2B79F5 | 0
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
        return ((t ^ t >>> 14) >>> 0) / 4294967296
    }
}

/**
 * Low poly jagged peak split into rock (bottom) and snow (top) geometries
 */
function createPeakGeometries(_radius, _height, _snowLine, _random)
{
    const geometry = new THREE.ConeGeometry(_radius, _height, 9, 5, true)
    geometry.rotateX(Math.PI * 0.5)
    geometry.translate(0, 0, _height * 0.5)

    // Jitter vertices (same offset for vertices sharing a position to keep the surface closed)
    const position = geometry.attributes.position
    const offsets = new Map()
    for(let i = 0; i < position.count; i++)
    {
        const x = position.getX(i)
        const y = position.getY(i)
        const z = position.getZ(i)
        const key = `${x.toFixed(3)}_${y.toFixed(3)}_${z.toFixed(3)}`

        if(!offsets.has(key))
        {
            const isBase = z < 0.001
            const isApex = z > _height - 0.001
            const spread = isApex ? 0.08 : 0.22
            offsets.set(key, [
                (_random() - 0.5) * _radius * spread,
                (_random() - 0.5) * _radius * spread,
                isBase ? 0 : (_random() - 0.5) * _height * (isApex ? 0.05 : 0.12)
            ])
        }

        const offset = offsets.get(key)
        position.setXYZ(i, x + offset[0], y + offset[1], z + offset[2])
    }

    // Flat shading look: split faces, then sort them by altitude
    const flat = geometry.toNonIndexed()
    const flatPosition = flat.attributes.position
    const rock = []
    const snow = []
    for(let i = 0; i < flatPosition.count; i += 3)
    {
        const triangle = []
        let centerZ = 0
        for(let j = 0; j < 3; j++)
        {
            triangle.push(flatPosition.getX(i + j), flatPosition.getY(i + j), flatPosition.getZ(i + j))
            centerZ += flatPosition.getZ(i + j) / 3
        }
        const jaggedSnowLine = _height * (_snowLine + (_random() - 0.5) * 0.12)
        ;(centerZ > jaggedSnowLine ? snow : rock).push(...triangle)
    }

    const toGeometry = (_vertices) =>
    {
        const result = new THREE.BufferGeometry()
        result.setAttribute('position', new THREE.Float32BufferAttribute(_vertices, 3))
        result.computeVertexNormals()
        return result
    }

    return { rock: toGeometry(rock), snow: toGeometry(snow) }
}

/**
 * Mt. Everest with two smaller neighbour peaks (Lhotse and Nuptse like)
 */
export function createEverest(_options)
{
    const x = _options.x
    const y = _options.y
    const s = _options.scale ?? 1
    const random = createRandom(_options.seed ?? 8848)

    const base = new THREE.Object3D()
    const collision = new THREE.Object3D()

    const peaks = [
        { x: 0, y: 0, radius: 2, height: 3.8, snowLine: 0.55 },
        { x: 1.7, y: - 0.6, radius: 1.3, height: 2.3, snowLine: 0.6 },
        { x: - 1.6, y: - 0.4, radius: 1.2, height: 1.9, snowLine: 0.62 }
    ]

    // Orientation: by default the range faces -Y (neighbour peaks slightly in front, on each side)
    // "facing" rotates the whole range around Z (radians)
    const facing = _options.facing ?? 0
    const cos = Math.cos(facing)
    const sin = Math.sin(facing)

    for(const _peak of peaks)
    {
        const geometries = createPeakGeometries(_peak.radius * s, _peak.height * s, _peak.snowLine, random)
        const offsetX = _peak.x * cos - _peak.y * sin
        const offsetY = _peak.x * sin + _peak.y * cos
        const position = new THREE.Vector3(x + offsetX * s, y + offsetY * s, 0)

        addMesh(base, geometries.rock, 'Black', position)
        addMesh(base, geometries.snow, 'White', position)

        // Collision: a box covering the lower, wider part of the peak
        const size = _peak.radius * s * 1.3
        addCube(collision, new THREE.Vector3(position.x, position.y, _peak.height * s * 0.3), new THREE.Vector3(size, size, _peak.height * s * 0.6))
    }

    return { base, collision }
}
