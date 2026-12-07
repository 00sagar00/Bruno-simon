import { Euler, LinearFilter, Mesh, MeshBasicMaterial, NearestFilter, Object3D, PlaneGeometry, Vector2, Vector3 } from 'three'
import brand from '../../config/brand.js'
import createLabelTexture from '../LabelTexture.js'
import { createPagoda, createEverest } from '../Landmarks.js'

export default class InformationSection
{
    constructor(_options)
    {
        // Options
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.tiles = _options.tiles
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y

        // Set up
        this.container = new Object3D()
        this.container.matrixAutoUpdate = false

        this.setStatic()
        this.setLandmarks()
        this.setLinks()
        this.setTiles()
    }

    setStatic()
    {
        // Remove items baked in the model
        // - Original landmarks: tower + flag and its pole
        // - Bird icon and its pedestal (no link for it)
        // - Tree, rock and pebble next to the main pagoda (room for Mt. Everest)
        // Names are sanitized by the GLTFLoader (dots removed)
        const removedBase = [
            'shadeGray.007', 'shadeWhite.111', 'shadeWhite', 'shadeWhite.112', 'shadeRed.005', 'shadeBlue',
            'shadeOrange.005', 'shadeWhite_033',
            'shadeBrown.056', 'shadeGreen.011', 'shadeWhite_003.004', 'shadeWhite_015.027'
        ]
        const removedCollision = ['Cube.055', 'Cube.057', 'Cube.058', 'Cube.063', 'Cube.067', 'Cube.095', 'Cube.099']
        const removeChildren = (_scene, _names) =>
        {
            const names = _names.map((_name) => _name.replace(/\./g, ''))
            for(const _child of [..._scene.children])
            {
                if(names.includes(_child.name.replace(/\./g, '')))
                {
                    _scene.remove(_child)
                }
            }
        }
        removeChildren(this.resources.items.informationStaticBase.scene, removedBase)
        removeChildren(this.resources.items.informationStaticCollision.scene, removedCollision)

        // Erase the baked floor shadows of the removed items
        // (floor is 25 x 25 units mapped on the texture)
        const shadowTexture = this.resources.items.informationStaticFloorShadowTexture
        const shadowImage = shadowTexture.image
        const shadowCanvas = document.createElement('canvas')
        shadowCanvas.width = shadowImage.width
        shadowCanvas.height = shadowImage.height
        const shadowContext = shadowCanvas.getContext('2d')
        shadowContext.drawImage(shadowImage, 0, 0)
        const pixelsPerUnit = shadowCanvas.width / 25

        // Feathered erase (item + its soft shadow) so no hard edge cuts the neighbour shadows
        const eraseShadow = (_x, _y, _radius) =>
        {
            const centerX = (_x / 25 + 0.5) * shadowCanvas.width
            const centerY = (0.5 - _y / 25) * shadowCanvas.height
            const radius = _radius * pixelsPerUnit
            const gradient = shadowContext.createRadialGradient(centerX, centerY, radius * 0.45, centerX, centerY, radius)
            gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
            shadowContext.fillStyle = gradient
            shadowContext.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2)
        }
        eraseShadow(1.88, 0.67, 1.7) // Bird pedestal
        eraseShadow(- 9.2, 1.6, 2.6) // Tree (its soft shadow goes toward the back)
        eraseShadow(- 8.16, 0.2, 1.3) // Rock
        eraseShadow(- 8.38, - 0.91, 0.6) // Pebble
        shadowTexture.image = shadowCanvas
        shadowTexture.needsUpdate = true

        this.objects.add({
            base: this.resources.items.informationStaticBase.scene,
            collision: this.resources.items.informationStaticCollision.scene,
            floorShadowTexture: this.resources.items.informationStaticFloorShadowTexture,
            offset: new Vector3(this.x, this.y, 0),
            mass: 0
        })
    }

    setLandmarks()
    {
        // Nepali pagoda temple and Mt. Everest beside it
        const landmarks = [
            createPagoda({ x: - 6.17, y: 6.37, scale: 1, tiers: 3, steps: 3 }),
            // Right next to the pagoda, its face turned toward the tiles path (+X)
            createEverest({ x: - 9.4, y: 6.4, scale: 1, facing: Math.PI * 0.5 })
        ]

        for(const _landmark of landmarks)
        {
            this.objects.add({
                base: _landmark.base,
                collision: _landmark.collision,
                offset: new Vector3(this.x, this.y, 0),
                mass: 0
            })
        }
    }

    setLinks()
    {
        // Set up
        this.links = {}
        this.links.x = 1.95
        this.links.y = - 1.5
        this.links.halfExtents = {}
        this.links.halfExtents.x = 1
        this.links.halfExtents.y = 1
        this.links.distanceBetween = 2.4
        this.links.labelWidth = this.links.halfExtents.x * 2 + 1
        this.links.labelGeometry = new PlaneGeometry(this.links.labelWidth, this.links.labelWidth * 0.25, 1, 1)
        this.links.labelOffset = - 1.6
        this.links.items = []

        this.links.container = new Object3D()
        this.links.container.matrixAutoUpdate = false
        this.container.add(this.links.container)

        // Options
        // Each link sits on its slot in front of its 3D icon (slot 0 is now empty)
        this.links.options = [
            {
                slot: 1,
                href: brand.social.github,
                labelTexture: this.resources.items.informationContactGithubLabelTexture
            },
            {
                slot: 2,
                href: brand.social.linkedin,
                labelTexture: this.resources.items.informationContactLinkedinLabelTexture
            },
            {
                slot: 3,
                href: brand.social.email,
                labelTexture: createLabelTexture('Mail', brand.social.email.replace('mailto:', ''))
            }
        ].filter((_option) => Boolean(_option.href))

        // Create each link
        let i = 0
        for(const _option of this.links.options)
        {
            // Set up
            const item = {}
            item.x = this.x + this.links.x + this.links.distanceBetween * _option.slot
            item.y = this.y + this.links.y
            item.href = _option.href

            // Create area
            item.area = this.areas.add({
                position: new Vector2(item.x, item.y),
                halfExtents: new Vector2(this.links.halfExtents.x, this.links.halfExtents.y)
            })
            item.area.on('interact', () =>
            {
                window.open(_option.href, '_blank')
            })

            // Texture
            item.texture = _option.labelTexture
            if(!item.texture.isCanvasTexture)
            {
                item.texture.magFilter = NearestFilter
                item.texture.minFilter = LinearFilter
            }

            // Create label
            item.labelMesh = new Mesh(this.links.labelGeometry, new MeshBasicMaterial({ wireframe: false, color: 0xffffff, alphaMap: _option.labelTexture, depthTest: true, depthWrite: false, transparent: true }))
            item.labelMesh.position.x = item.x + this.links.labelWidth * 0.5 - this.links.halfExtents.x
            item.labelMesh.position.y = item.y + this.links.labelOffset
            item.labelMesh.matrixAutoUpdate = false
            item.labelMesh.updateMatrix()
            this.links.container.add(item.labelMesh)

            // Save
            this.links.items.push(item)

            i++
        }
    }

    setTiles()
    {
        this.tiles.add({
            start: new Vector2(this.x - 1.2, this.y + 13),
            delta: new Vector2(0, - 14) // Ends at the contact links (activities panel removed)
        })
    }
}
